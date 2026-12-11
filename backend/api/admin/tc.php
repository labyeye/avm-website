<?php
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../config/tc.php';

const TC_STATUSES = ['pending', 'processing', 'approved', 'issued', 'rejected'];
const TC_TEXT = ['student_name', 'parent_name', 'admission_no', 'class_name', 'phone', 'email', 'reason', 'status', 'remarks', 'file_url'];

$method = $_SERVER['REQUEST_METHOD'];
$id = (int)($_GET['id'] ?? 0);

try {
    $pdo = db();
    $find = function (int $id) use ($pdo) {
        $s = $pdo->prepare('SELECT * FROM tc_requests WHERE id = ?');
        $s->execute([$id]);
        return $s->fetch();
    };

    if ($method === 'GET') respond($pdo->query('SELECT * FROM tc_requests ORDER BY submitted_at DESC, id DESC')->fetchAll());

    if ($method === 'DELETE') {
        if (!$id || !$find($id)) fail('Not found', 404);
        $pdo->prepare('DELETE FROM tc_requests WHERE id = ?')->execute([$id]);
        respond(null);
    }

    if ($method !== 'POST' && $method !== 'PUT') fail('Method not allowed', 405);
    $old = null;
    if ($method === 'PUT') {
        $old = $id ? $find($id) : false;
        if (!$old) fail('Not found', 404);
    }

    $in = json_input();
    $data = [];
    foreach (TC_TEXT as $k) if (array_key_exists($k, $in)) $data[$k] = trim((string)$in[$k]);
    foreach (['dob', 'issue_date', 'tc_number'] as $k) if (array_key_exists($k, $in)) $data[$k] = trim((string)$in[$k]) ?: null;

    $next = array_merge($old ?: ['status' => 'pending'], $data);
    if (trim((string)($next['student_name'] ?? '')) === '') fail('Student name is required', 422);
    if (!tc_valid_date((string)($next['dob'] ?? ''))) fail('Date of birth is required', 422);
    if (!in_array($next['status'], TC_STATUSES, true)) fail('Invalid status', 422);
    if (!empty($next['issue_date']) && !tc_valid_date($next['issue_date'])) fail('Invalid issue date', 422);
    if ($next['status'] === 'issued' && (empty($next['tc_number']) || empty($next['issue_date']))) fail('TC number and issue date are required to mark it as issued', 422);

    if ($method === 'POST') {
        $data = ['application_no' => tc_new_application_no()] + $data;
        $cols = implode(', ', array_keys($data));
        $marks = implode(', ', array_fill(0, count($data), '?'));
        $pdo->prepare("INSERT INTO tc_requests ($cols) VALUES ($marks)")->execute(array_values($data));
        respond($find((int)$pdo->lastInsertId()), 201);
    }
    if ($data) {
        $set = implode(', ', array_map(fn($c) => "$c = ?", array_keys($data)));
        $pdo->prepare("UPDATE tc_requests SET $set WHERE id = ?")->execute([...array_values($data), $id]);
    }
    respond($find($id));
} catch (PDOException $e) {
    if ($e->getCode() === '23000') fail('This TC number is already used', 409);
    db_fail($e);
}
