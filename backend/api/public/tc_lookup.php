<?php
// mode=status: application number + date of birth -> progress.  mode=verify: TC number + date of birth -> is the certificate genuine.
require_once __DIR__ . '/../../config/session.php';
require_once __DIR__ . '/../../config/tc.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Method not allowed', 405);

$in = json_input();
$verify = ($in['mode'] ?? '') === 'verify';
$number = trim((string)($in['number'] ?? ''));
$dob = trim((string)($in['dob'] ?? ''));
if ($number === '' || !tc_valid_date($dob)) fail('Enter the number and date of birth', 422);
tc_check_captcha($in);

try {
    $sql = $verify
        ? "SELECT tc_number, student_name, parent_name, class_name, admission_no, issue_date FROM tc_requests WHERE tc_number = ? AND dob = ? AND status = 'issued'"
        : 'SELECT application_no, student_name, class_name, status, remarks, tc_number, issue_date, file_url, submitted_at, updated_at FROM tc_requests WHERE application_no = ? AND dob = ?';
    $s = db()->prepare($sql);
    $s->execute([$number, $dob]);
    $row = $s->fetch();
    if (!$row) fail($verify ? 'No certificate found with these details' : 'No application found with these details', 404);
    // The certificate copy is only shared once it has been issued.
    if (!$verify && $row['status'] !== 'issued') { $row['file_url'] = ''; $row['tc_number'] = null; $row['issue_date'] = null; }
    respond($row);
} catch (PDOException $e) {
    db_fail($e);
}
