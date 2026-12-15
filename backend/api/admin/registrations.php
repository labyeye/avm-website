<?php
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../config/registration.php';

$method = $_SERVER['REQUEST_METHOD'];
$id = (int)($_GET['id'] ?? 0);

try {
    $pdo = db();
    if ($method === 'GET') respond($pdo->query('SELECT * FROM registrations ORDER BY submitted_at DESC, id DESC')->fetchAll());

    $find = function () use ($pdo, $id) {
        $s = $pdo->prepare('SELECT * FROM registrations WHERE id = ?');
        $s->execute([$id]);
        return $id ? $s->fetch() : false;
    };
    if ($method === 'POST' && ($_GET['action'] ?? '') === 'resend_whatsapp') {      // resend the acknowledgement message
        $row = $find();
        if (!$row) fail('Not found', 404);
        if (!in_array($row['payment_status'], ['paid', 'not_required'], true)) fail('Only paid registrations get an acknowledgement', 422);
        reg_whatsapp_send($pdo, $row);
        $id2 = $find();
        respond(['whatsapp_status' => $id2['whatsapp_status'], 'whatsapp_error' => $id2['whatsapp_error']]);
    }
    if ($method === 'DELETE') {
        if (!$find()) fail('Not found', 404);
        $pdo->prepare('DELETE FROM registrations WHERE id = ?')->execute([$id]);
        respond(null);
    }
    fail('Method not allowed', 405);
} catch (PDOException $e) {
    db_fail($e);
}
