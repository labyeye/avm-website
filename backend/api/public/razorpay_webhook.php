<?php
// Razorpay -> server. Covers a parent who paid but closed the browser before coming back.
// In the Razorpay dashboard: Webhooks -> URL .../backend/api/public/razorpay_webhook.php, event "payment.captured", secret = RAZORPAY_WEBHOOK_SECRET.
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../config/registration.php';

$raw = file_get_contents('php://input') ?: '';
$secret = env_value('RAZORPAY_WEBHOOK_SECRET');
$sig = $_SERVER['HTTP_X_RAZORPAY_SIGNATURE'] ?? '';
if ($secret === '' || !hash_equals(hash_hmac('sha256', $raw, $secret), $sig)) fail('Invalid signature', 400);

$event = json_decode($raw, true) ?: [];
$pay = $event['payload']['payment']['entity'] ?? [];
if (($event['event'] ?? '') !== 'payment.captured' || empty($pay['order_id']) || empty($pay['id'])) respond(['ignored' => true]);

try {
    $pdo = db();
    $s = $pdo->prepare('SELECT id, amount FROM registrations WHERE razorpay_order_id = ?');
    $s->execute([$pay['order_id']]);
    $row = $s->fetch();
    if ($row && (int)round($row['amount'] * 100) === (int)($pay['amount'] ?? 0)) reg_mark_paid($pdo, (int)$row['id'], $pay['id']);
    respond(['ok' => true]);
} catch (PDOException $e) {
    db_fail($e);
}
