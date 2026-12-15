<?php
// Admission enquiry WhatsApp auto-reply. Which classes are open and both messages are site settings
// (Admin -> Admission -> Admission Enquiry -> Auto-reply); the template name lives in backend/.env:
//   WHATSAPP_ENQUIRY_TEMPLATE: approved template whose body has ONE variable, {{1}}, filled with the composed message.
require_once __DIR__ . '/registration.php';

const ENQUIRY_CLASSES = ['Nursery', 'KG', 'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6',
    'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12'];

function enquiry_open_classes(PDO $pdo): array
{
    $picked = array_map('trim', explode(',', reg_setting($pdo, 'admission_open_classes')));
    return array_values(array_filter(ENQUIRY_CLASSES, fn($c) => in_array($c, $picked, true)));
}

// "Nursery to Class 5 and Class 9": runs of three or more neighbouring classes become "A to B".
function enquiry_describe_classes(array $open): string
{
    if (!$open) return 'no classes at the moment';
    $parts = []; $run = [];
    $flush = function () use (&$run, &$parts) {
        if (count($run) >= 3) $parts[] = $run[0] . ' to ' . end($run);
        else array_push($parts, ...$run);
        $run = [];
    };
    $prev = -2;
    foreach ($open as $c) {
        $i = array_search($c, ENQUIRY_CLASSES, true);
        if ($i !== $prev + 1) $flush();
        $run[] = $c; $prev = $i;
    }
    $flush();
    if (count($parts) === 1) return $parts[0];
    $last = array_pop($parts);
    return implode(', ', $parts) . ' and ' . $last;
}

// Returns [reply_type, message] for one enquiry row.
function enquiry_compose(PDO $pdo, array $row): array
{
    $open = enquiry_open_classes($pdo);
    $type = in_array($row['class_applied'], $open, true) ? 'open' : 'closed';
    $msg = strtr(reg_setting($pdo, "admission_{$type}_message"), [
        '{student}' => $row['student_name'], '{parent}' => $row['parent_name'], '{class}' => $row['class_applied'],
        '{open_classes}' => enquiry_describe_classes($open), '{session}' => reg_setting($pdo, 'registration_session'),
    ]);
    return [$type, $msg];
}

// Sends the reply when auto-reply is on (or $force, for the admin's "send again"). Records the outcome on the enquiry.
function enquiry_autoreply(PDO $pdo, int $id, bool $force = false): ?array
{
    if (!$force && reg_setting($pdo, 'admission_autoreply_enabled') !== 'true') return null;
    $s = $pdo->prepare('SELECT * FROM admissions WHERE id = ?');
    $s->execute([$id]);
    $row = $s->fetch();
    if (!$row) return null;
    [$type, $msg] = enquiry_compose($pdo, $row);
    if (trim($msg) === '') { $status = 'failed'; $error = 'The ' . $type . ' message is empty in the auto-reply settings'; }
    else [$status, $error] = wa_send_template($row['phone'], env_value('WHATSAPP_ENQUIRY_TEMPLATE'), [$msg]);
    $pdo->prepare('UPDATE admissions SET reply_type = ?, whatsapp_status = ?, whatsapp_error = ? WHERE id = ?')->execute([$type, $status, $error, $id]);
    return ['reply_type' => $type, 'whatsapp_status' => $status, 'whatsapp_error' => $error];
}
