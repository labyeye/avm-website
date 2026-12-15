<?php
// Called by the browser after Razorpay Checkout succeeds. The signature proves the payment is real.
require_once __DIR__ . '/../../config/db.php';
require_once __DIR__ . '/../../config/registration.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Method not allowed', 405);
$in = json_input();
$orderId = (string)($in['razorpay_order_id'] ?? '');
$paymentId = (string)($in['razorpay_payment_id'] ?? '');
if ($orderId === '' || $paymentId === '' || !razorpay_signature_ok($orderId, $paymentId, (string)($in['razorpay_signature'] ?? ''))) fail('Payment could not be verified', 400);

try {
    $pdo = db();
    $s = $pdo->prepare('SELECT id FROM registrations WHERE razorpay_order_id = ?');
    $s->execute([$orderId]);
    $id = $s->fetchColumn();
    if (!$id) fail('Registration not found', 404);
    $row = reg_mark_paid($pdo, (int)$id, $paymentId);
    respond(['ack_token' => $row['ack_token'], 'registration_no' => $row['registration_no']]);
} catch (PDOException $e) {
    db_fail($e);
}
