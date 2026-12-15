<?php
// Online registration helpers: Razorpay, acknowledgement, WhatsApp. Secrets live only in backend/.env:
//   RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET
//   WHATSAPP_TOKEN, WHATSAPP_PHONE_ID, WHATSAPP_TEMPLATE, WHATSAPP_ENQUIRY_TEMPLATE (+ optional WHATSAPP_LANG), APP_URL
// (RAZORPAY_API_BASE / WHATSAPP_API_BASE exist so tests can point at a fake server.)

function reg_setting(PDO $pdo, string $key, string $default = ''): string
{
    $s = $pdo->prepare('SELECT `value` FROM site_settings WHERE `key` = ?');
    $s->execute([$key]);
    $v = $s->fetchColumn();
    return $v === false ? $default : (string)$v;
}

function reg_http(string $method, string $url, array $headers, ?array $json = null, ?string $basic = null): array
{
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_CUSTOMREQUEST => $method, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 20,
        CURLOPT_HTTPHEADER => array_merge(['Content-Type: application/json'], $headers),
    ]);
    if ($basic !== null) curl_setopt($ch, CURLOPT_USERPWD, $basic);
    if ($json !== null) curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($json, JSON_UNESCAPED_UNICODE));
    $body = curl_exec($ch);
    $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $err = curl_error($ch);
    unset($ch); // curl_close() is deprecated since PHP 8.5 and has done nothing since 8.0
    return [$code, json_decode((string)$body, true) ?: [], $err];
}

function razorpay_ready(): bool
{
    return env_value('RAZORPAY_KEY_ID') !== '' && env_value('RAZORPAY_KEY_SECRET') !== '';
}

// Creates an order for `$rupees`; the amount always comes from the server, never from the browser.
function razorpay_create_order(float $rupees, string $receipt): ?string
{
    [$code, $res] = reg_http('POST', env_value('RAZORPAY_API_BASE', 'https://api.razorpay.com') . '/v1/orders', [],
        ['amount' => (int)round($rupees * 100), 'currency' => 'INR', 'receipt' => $receipt],
        env_value('RAZORPAY_KEY_ID') . ':' . env_value('RAZORPAY_KEY_SECRET'));
    if ($code !== 200 || empty($res['id'])) { error_log('[AVM] Razorpay order failed: ' . $code . ' ' . json_encode($res)); return null; }
    return $res['id'];
}

function razorpay_signature_ok(string $orderId, string $paymentId, string $signature): bool
{
    $expected = hash_hmac('sha256', $orderId . '|' . $paymentId, env_value('RAZORPAY_KEY_SECRET'));
    return $signature !== '' && hash_equals($expected, $signature);
}

function reg_ack_link(array $row): string
{
    $base = rtrim(env_value('APP_URL', env_value('CORS_ORIGIN', 'http://localhost:5173')), '/');
    return $base . '/registration/acknowledgement/' . $row['ack_token'];
}

// Sends an approved WhatsApp Business Cloud API template. Returns [status, error]: status is sent | failed | not_configured.
function wa_send_template(string $phone, string $template, array $params): array
{
    $token = env_value('WHATSAPP_TOKEN'); $phoneId = env_value('WHATSAPP_PHONE_ID');
    if ($token === '' || $phoneId === '' || $template === '') return ['not_configured', ''];
    $digits = preg_replace('/\D/', '', $phone);
    $to = strlen($digits) === 10 ? '91' . $digits : $digits;
    // Meta rejects template values containing new lines, tabs or more than four spaces in a row.
    $text = fn($v) => ['type' => 'text', 'text' => trim(preg_replace('/\s+/u', ' ', (string)$v))];
    [$code, $res, $err] = reg_http('POST', env_value('WHATSAPP_API_BASE', 'https://graph.facebook.com') . "/v20.0/$phoneId/messages", ["Authorization: Bearer $token"], [
        'messaging_product' => 'whatsapp', 'to' => $to, 'type' => 'template',
        'template' => ['name' => $template, 'language' => ['code' => env_value('WHATSAPP_LANG', 'en')],
            'components' => [['type' => 'body', 'parameters' => array_map($text, $params)]]],
    ]);
    $ok = $code >= 200 && $code < 300 && !empty($res['messages']);
    if (!$ok) error_log('[AVM] WhatsApp failed: ' . $code . ' ' . json_encode($res));
    return [$ok ? 'sent' : 'failed', $ok ? '' : mb_substr($res['error']['message'] ?? ($err ?: "HTTP $code"), 0, 300)];
}

// Registration acknowledgement, using an approved template whose body has 3 variables:
// {{1}} student name, {{2}} registration number, {{3}} acknowledgement link.
function reg_whatsapp_send(PDO $pdo, array $row): string
{
    $digits = preg_replace('/\D/', '', (string)$row['mobile']);
    [$status, $error] = wa_send_template(substr($digits, -10), env_value('WHATSAPP_TEMPLATE'),
        [$row['student_name'], $row['registration_no'], reg_ack_link($row)]);
    $pdo->prepare('UPDATE registrations SET whatsapp_status = ?, whatsapp_error = ? WHERE id = ?')->execute([$status, $error, $row['id']]);
    return $status;
}

// Marks a registration as paid exactly once (browser callback and webhook can both arrive), then sends the WhatsApp message.
function reg_mark_paid(PDO $pdo, int $id, string $paymentId): array
{
    $pdo->prepare("UPDATE registrations SET payment_status = 'paid', razorpay_payment_id = ?, paid_at = NOW() WHERE id = ? AND payment_status <> 'paid'")
        ->execute([$paymentId, $id]);
    $fresh = $pdo->prepare('SELECT * FROM registrations WHERE id = ?');
    $fresh->execute([$id]);
    $row = $fresh->fetch();
    if ($row['whatsapp_status'] === '') reg_whatsapp_send($pdo, $row);
    $fresh->execute([$id]);
    return $fresh->fetch();
}
