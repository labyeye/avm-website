<?php
// Captcha for the admission form: returns an image; the answer stays in the visitor's session.
require_once __DIR__ . '/../../config/session.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') fail('Method not allowed', 405);
if (!function_exists('imagecreatetruecolor')) fail('Captcha is unavailable (PHP GD extension missing)', 500);

$chars = '23456789abcdefghkmnpqrstuvwxyz'; // no look-alikes (0/o, 1/l/i)
$code = '';
for ($i = 0; $i < 6; $i++) $code .= $chars[random_int(0, strlen($chars) - 1)];

$img = imagecreatetruecolor(80, 24);
imagefill($img, 0, 0, imagecolorallocate($img, 255, 255, 255));
$ink = imagecolorallocate($img, 25, 35, 60);
for ($i = 0; $i < 6; $i++) imagestring($img, 5, 6 + $i * 12, random_int(1, 7), $code[$i], $ink);
for ($i = 0; $i < 4; $i++) {
    $c = imagecolorallocate($img, random_int(90, 200), random_int(90, 200), random_int(90, 200));
    imageline($img, random_int(0, 20), random_int(0, 23), random_int(60, 79), random_int(0, 23), $c);
}
$big = imagescale($img, 240, 72, IMG_NEAREST_NEIGHBOUR);
ob_start();
imagepng($big);
$png = ob_get_clean();

// Several can be open at once (page form + popup), so keep the last few.
$id = bin2hex(random_bytes(8));
$_SESSION['captcha'] = array_slice(($_SESSION['captcha'] ?? []) + [$id => $code], -5, null, true);

header('Cache-Control: no-store');
respond(['id' => $id, 'image' => 'data:image/png;base64,' . base64_encode($png)]);
