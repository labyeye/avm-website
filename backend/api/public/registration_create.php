<?php
// Multipart POST (form fields + optional photo). Saves the registration and, when a fee is set, opens a Razorpay order.
require_once __DIR__ . '/../../config/session.php';
require_once __DIR__ . '/../../config/tc.php';
require_once __DIR__ . '/../../config/registration.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Method not allowed', 405);

$in = $_POST;
$max = ['class_name' => 30, 'student_name' => 150, 'gender' => 20, 'caste' => 30, 'religion' => 30, 'father_name' => 150, 'mother_name' => 150,
    'father_qualification' => 150, 'mother_qualification' => 150, 'father_occupation' => 80, 'mother_occupation' => 80,
    'father_occupation_details' => 300, 'mother_occupation_details' => 300, 'father_income' => 20, 'mother_income' => 20,
    'mobile' => 15, 'contact_number' => 20, 'email' => 150, 'present_address' => 1000, 'permanent_address' => 1000, 'siblings' => 500, 'stays_with' => 50, 'dob' => 10];
$required = ['class_name', 'student_name', 'dob', 'gender', 'caste', 'religion', 'father_name', 'mother_name', 'father_qualification', 'mother_qualification',
    'father_occupation', 'mother_occupation', 'mobile', 'present_address', 'permanent_address', 'stays_with', 'email'];
$f = [];
foreach ($max as $k => $limit) {
    $f[$k] = trim((string)($in[$k] ?? ''));
    if ($f[$k] === '' && in_array($k, $required, true)) fail(ucfirst(str_replace('_', ' ', $k)) . ' is required', 422);
    if (mb_strlen($f[$k]) > $limit) fail(ucfirst(str_replace('_', ' ', $k)) . ' is too long', 422);
}
$classes = array_merge(['Nursery', 'KG'], array_map(fn($n) => "Class $n", range(1, 12)));
if (!in_array($f['class_name'], $classes, true)) fail('Invalid class', 422);
if (!tc_valid_date($f['dob']) || $f['dob'] > date('Y-m-d')) fail('Invalid date of birth', 422);
if (!preg_match('/^[6-9]\d{9}$/', $f['mobile'])) fail('Enter a 10 digit mobile number', 422);
if ($f['contact_number'] !== '' && !preg_match('/^\+?\d{7,15}$/', $f['contact_number'])) fail('Invalid contact number', 422);
if (!filter_var($f['email'], FILTER_VALIDATE_EMAIL)) fail('Invalid email address', 422);
foreach (['father_income', 'mother_income'] as $k) if ($f[$k] !== '' && !preg_match('/^\d{1,12}$/', $f[$k])) fail('Income must be a number', 422);
tc_check_captcha($in);

try {
    $pdo = db();
    $fee = (float)reg_setting($pdo, 'registration_fee', '0');
    if ($fee > 0 && !razorpay_ready()) fail('Online payment is not set up yet. Please contact the school office.', 503);

    // Photo (optional): JPG or PNG up to 5 MB, checked by content rather than by name.
    $f['photo_url'] = '';
    $file = $_FILES['photo'] ?? null;
    if ($file && $file['error'] !== UPLOAD_ERR_NO_FILE) {
        if ($file['error'] !== UPLOAD_ERR_OK) fail('The photo could not be uploaded', 422);
        if ($file['size'] > 5 * 1024 * 1024) fail('Photo must be 5 MB or smaller', 422);
        $mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
        $ext = ['image/jpeg' => 'jpg', 'image/png' => 'png'][$mime] ?? null;
        if (!$ext || !@getimagesize($file['tmp_name'])) fail('Photo must be a JPG or PNG image', 422);
        $dir = __DIR__ . '/../../uploads';
        if (!is_dir($dir) && !mkdir($dir, 0775, true)) fail('Upload folder is not writable', 500);
        $name = 'reg_' . bin2hex(random_bytes(8)) . ".$ext";
        if (!move_uploaded_file($file['tmp_name'], "$dir/$name")) fail('Could not save the photo', 500);
        $f['photo_url'] = "/backend/uploads/$name";
    }

    $session = reg_setting($pdo, 'registration_session', '2026-2027');
    $f += ['session' => $session, 'branch' => 'Adarsh Vidya Mandir', 'amount' => $fee, 'ack_token' => bin2hex(random_bytes(16)),
        'payment_status' => $fee > 0 ? 'pending' : 'not_required'];
    $cols = implode(', ', array_map(fn($c) => "`$c`", array_keys($f)));
    $marks = implode(', ', array_fill(0, count($f), '?'));
    $pdo->prepare("INSERT INTO registrations ($cols) VALUES ($marks)")->execute(array_values($f));
    $id = (int)$pdo->lastInsertId();
    $no = sprintf('AVM-REG-%s-%05d', substr($session, 0, 4), $id);
    $pdo->prepare('UPDATE registrations SET registration_no = ? WHERE id = ?')->execute([$no, $id]);

    if ($fee <= 0) {
        $row = reg_mark_paid($pdo, $id, '');
        respond(['paid' => true, 'ack_token' => $row['ack_token'], 'registration_no' => $no], 201);
    }
    $orderId = razorpay_create_order($fee, $no);
    if (!$orderId) {
        $pdo->prepare("UPDATE registrations SET payment_status = 'failed' WHERE id = ?")->execute([$id]);
        fail('Could not start the payment. Please try again in a moment.', 502);
    }
    $pdo->prepare('UPDATE registrations SET razorpay_order_id = ? WHERE id = ?')->execute([$orderId, $id]);
    respond(['paid' => false, 'registration_no' => $no, 'order_id' => $orderId, 'amount' => (int)round($fee * 100), 'key_id' => env_value('RAZORPAY_KEY_ID')], 201);
} catch (PDOException $e) {
    db_fail($e);
}
