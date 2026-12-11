<?php
// Shared by the public and admin Transfer Certificate endpoints.
function tc_new_application_no(): string
{
    return 'TCA-' . strtoupper(bin2hex(random_bytes(4)));
}

function tc_valid_date(string $v): bool
{
    $d = DateTime::createFromFormat('Y-m-d', $v);
    return $d && $d->format('Y-m-d') === $v;
}

// Each captcha works once, right or wrong.
function tc_check_captcha(array $in): void
{
    $id = (string)($in['captcha_id'] ?? '');
    $expected = $_SESSION['captcha'][$id] ?? '';
    unset($_SESSION['captcha'][$id]);
    if ($expected === '' || !hash_equals($expected, strtolower(trim((string)($in['captcha'] ?? ''))))) fail('Wrong captcha, please try the new one', 422);
}
