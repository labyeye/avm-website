<?php
require_once __DIR__ . '/../../config/session.php';
require_once __DIR__ . '/../../config/enquiry.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Method not allowed', 405);

$in = json_input();
$f = [];
foreach (['student_name', 'parent_name', 'email', 'phone', 'dob', 'class_applied'] as $k) {
    $f[$k] = trim((string)($in[$k] ?? ''));
    if ($f[$k] === '') fail(ucfirst(str_replace('_', ' ', $k)) . ' is required', 422);
}

if (!filter_var($f['email'], FILTER_VALIDATE_EMAIL)) fail('Invalid email address', 422);
if (!preg_match('/^\+91 [6-9]\d{9}$|^\+(?!91 )\d{1,3} \d{7,12}$/', $f['phone'])) fail('Invalid mobile number', 422);
$d = DateTime::createFromFormat('Y-m-d', $f['dob']);
if (!$d || $d->format('Y-m-d') !== $f['dob'] || $d > new DateTime()) fail('Invalid date of birth', 422);
$classes = array_merge(['Nursery', 'KG'], array_map(fn($n) => "Class $n", range(1, 12)));
if (!in_array($f['class_applied'], $classes, true)) fail('Invalid class', 422);
if (mb_strlen($f['student_name']) > 150 || mb_strlen($f['parent_name']) > 150) fail('Name too long', 422);
if (($in['consent'] ?? false) !== true) fail('Please accept the consent checkbox', 422);

// Each captcha works once, right or wrong.
$id = (string)($in['captcha_id'] ?? '');
$expected = $_SESSION['captcha'][$id] ?? '';
unset($_SESSION['captcha'][$id]);
if ($expected === '' || !hash_equals($expected, strtolower(trim((string)($in['captcha'] ?? ''))))) fail('Wrong captcha, please try the new one', 422);

try {
    $pdo = db();
    $cols = implode(', ', array_keys($f));
    $marks = implode(', ', array_fill(0, count($f), '?'));
    $pdo->prepare("INSERT INTO admissions ($cols) VALUES ($marks)")->execute(array_values($f));
    $newId = (int)$pdo->lastInsertId();
    // WhatsApp auto-reply: answer the parent first where the server allows it, so a slow WhatsApp API never delays the form.
    if (function_exists('fastcgi_finish_request')) {
        http_response_code(201);
        echo json_encode(['success' => true, 'data' => ['id' => $newId]]);
        session_write_close();
        fastcgi_finish_request();
    }
    try { enquiry_autoreply($pdo, $newId); } catch (Throwable $e) { error_log('[AVM] Enquiry auto-reply failed: ' . $e->getMessage()); }
    if (function_exists('fastcgi_finish_request')) exit();
    respond(['id' => $newId], 201);
} catch (PDOException $e) {
    db_fail($e);
}
