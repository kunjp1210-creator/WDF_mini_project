<?php
declare(strict_types=1);
session_start();
header('Content-Type: application/json');

$min = 1;
$max = 9;
$a = random_int($min, $max);
$b = random_int($min, $max);
$op = '+';
$answer = $a + $b;

$_SESSION['captcha_answer'] = $answer;
$_SESSION['captcha_time'] = time();

echo json_encode([
  'question' => "What is {$a} + {$b}?",
  'ts' => $_SESSION['captcha_time']
]);
