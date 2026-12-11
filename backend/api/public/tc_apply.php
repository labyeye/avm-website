<?php
require_once __DIR__ . '/../../config/session.php';
require_once __DIR__ . '/../../config/tc.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Method not allowed', 405);

$in = json_input();
$limits = ['student_name' => 150, 'parent_name' => 150, 'admission_no' => 50, 'class_name' => 30, 'dob' => 10, 'phone' => 10, 'email' => 150, 'reason' => 500];
$f = [];
foreach ($limits as $k => $max) {
    $f[$k] = trim((string)($in[$k] ?? ''));
    if ($f[$k] === '' && $k !== 'email') fail(ucfirst(str_replace('_', ' ', $k)) . ' is required', 422);
    if (mb_strlen($f[$k]) > $max) fail(ucfirst(str_replace('_', ' ', $k)) . ' is too long', 422);
}
if (!tc_valid_date($f['dob']) || $f['dob'] > date('Y-m-d')) fail('Invalid date of birth', 422);
if (!preg_match('/^[6-9]\d{9}$/', $f['phone'])) fail('Enter a 10 digit mobile number', 422);
if ($f['email'] !== '' && !filter_var($f['email'], FILTER_VALIDATE_EMAIL)) fail('Invalid email address', 422);
tc_check_captcha($in);

try {
    $pdo = db();
    $open = $pdo->prepare("SELECT 1 FROM tc_requests WHERE admission_no = ? AND dob = ? AND status IN ('pending','processing','approved')");
    $open->execute([$f['admission_no'], $f['dob']]);
    if ($open->fetch()) fail('An application for this student is already in progress. Please contact the school office.', 409);

    $f = ['application_no' => tc_new_application_no()] + $f;
    $cols = implode(', ', array_keys($f));
    $marks = implode(', ', array_fill(0, count($f), '?'));
    $pdo->prepare("INSERT INTO tc_requests ($cols) VALUES ($marks)")->execute(array_values($f));
    respond(['application_no' => $f['application_no']], 201);
} catch (PDOException $e) {
    db_fail($e);
}
