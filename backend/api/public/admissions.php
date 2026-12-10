<?php
require_once __DIR__ . '/../../config/session.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Method not allowed', 405);

$in = json_input();
$f = [];
foreach (['student_name', 'parent_name', 'email', 'phone', 'dob', 'class_applied', 'relationship', 'state', 'city', 'curriculum'] as $k) {
    $f[$k] = trim((string)($in[$k] ?? ''));
    if ($f[$k] === '') fail(ucfirst(str_replace('_', ' ', $k)) . ' is required', 422);
}

if (!filter_var($f['email'], FILTER_VALIDATE_EMAIL)) fail('Invalid email address', 422);
if (!preg_match('/^\+91 [6-9]\d{9}$|^\+(?!91 )\d{1,3} \d{7,12}$/', $f['phone'])) fail('Invalid mobile number', 422);
$d = DateTime::createFromFormat('Y-m-d', $f['dob']);
if (!$d || $d->format('Y-m-d') !== $f['dob'] || $d > new DateTime()) fail('Invalid date of birth', 422);
$classes = array_merge(['Nursery', 'KG'], array_map(fn($n) => "Class $n", range(1, 12)));
if (!in_array($f['class_applied'], $classes, true)) fail('Invalid class', 422);
if (!in_array($f['relationship'], ['Father', 'Mother', 'Guardian'], true)) fail('Invalid relationship', 422);
if ($f['curriculum'] !== 'CBSE') fail('Invalid curriculum', 422);
if (mb_strlen($f['student_name']) > 150 || mb_strlen($f['parent_name']) > 150) fail('Name too long', 422);
if (mb_strlen($f['state']) > 80 || mb_strlen($f['city']) > 80) fail('State or city too long', 422);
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
    respond(['id' => (int)$pdo->lastInsertId()], 201);
} catch (PDOException $e) {
    db_fail($e);
}
