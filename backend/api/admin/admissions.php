<?php
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../config/enquiry.php';

$method = $_SERVER['REQUEST_METHOD'];

try {
    $pdo = db();
    if ($method === 'GET') {
        respond($pdo->query('SELECT * FROM admissions ORDER BY submitted_at DESC, id DESC')->fetchAll());
    }
    // Whether the WhatsApp side is set up in backend/.env (the settings tab shows a warning when it is not).
    if ($method === 'GET' && ($_GET['action'] ?? '') === 'reply_status') {
        respond(['configured' => env_value('WHATSAPP_TOKEN') !== '' && env_value('WHATSAPP_PHONE_ID') !== '' && env_value('WHATSAPP_ENQUIRY_TEMPLATE') !== '']);
    }
    if ($method === 'POST' && ($_GET['action'] ?? '') === 'resend_whatsapp') {
        $id = (int)($_GET['id'] ?? 0);
        $res = $id ? enquiry_autoreply($pdo, $id, true) : null;
        if (!$res) fail('Not found', 404);
        respond($res);
    }
    if ($method === 'DELETE') {
        $id = (int)($_GET['id'] ?? 0);
        if (!$id) fail('id is required', 422);
        $s = $pdo->prepare('DELETE FROM admissions WHERE id = ?');
        $s->execute([$id]);
        if (!$s->rowCount()) fail('Not found', 404);
        respond(null);
    }
    fail('Method not allowed', 405);
} catch (PDOException $e) {
    db_fail($e);
}
