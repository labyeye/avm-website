<?php
// Acknowledgement data for the printable page. The token in the link is the only key, so it is long and random.
require_once __DIR__ . '/../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') fail('Method not allowed', 405);
$token = (string)($_GET['token'] ?? '');
if (!preg_match('/^[a-f0-9]{32}$/', $token)) fail('Not found', 404);

try {
    $s = db()->prepare("SELECT registration_no, session, branch, class_name, student_name, dob, gender, father_name, mother_name, mobile, email, amount, payment_status, razorpay_payment_id, paid_at, submitted_at
        FROM registrations WHERE ack_token = ? AND payment_status IN ('paid','not_required')");
    $s->execute([$token]);
    $row = $s->fetch();
    if (!$row) fail('Acknowledgement not found', 404);
    respond($row);
} catch (PDOException $e) {
    db_fail($e);
}
