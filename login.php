<?php
declare(strict_types=1);
session_start();

require __DIR__ . '/config.php';

function sanitize(string $value): string {
  return trim(filter_var($value, FILTER_SANITIZE_EMAIL));
}

function audit_login($email, $result, $reason = '') {
  $logFile = 'security_log.txt';
  $timestamp = date('Y-m-d H:i:s');
  $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
  $ua = substr($_SERVER['HTTP_USER_AGENT'] ?? 'unknown', 0, 120);
  $line = "[$timestamp] LOGIN [$result] email=" . ($email ?: 'empty') . " IP=$ip UA=$ua";
  if ($reason) $line .= " REASON=$reason";
  file_put_contents($logFile, $line . PHP_EOL, FILE_APPEND | LOCK_EX);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  header('Location: login.html');
  exit;
}

$email = isset($_POST['email']) ? sanitize($_POST['email']) : '';
$password = $_POST['password'] ?? '';
$remember = isset($_POST['remember']) ? true : false;

if ($email === '' || $password === '') {
  audit_login($email, 'FAIL', 'missing_fields');
  header('Location: login.html?error=1');
  exit;
}

try {
  $pdo = get_pdo();
  $stmt = $pdo->prepare('SELECT id, name, email, password, role, status FROM users WHERE email = ? LIMIT 1');
  $stmt->execute([$email]);
  $user = $stmt->fetch();

  if (!$user) {
    audit_login($email, 'FAIL', 'not_found');
    header('Location: login.html?error=1');
    exit;
  }
  if ($user['status'] !== 'active') {
    audit_login($email, 'FAIL', 'inactive');
    header('Location: login.html?error=1');
    exit;
  }
  if (!password_verify($password, $user['password'])) {
    audit_login($email, 'FAIL', 'bad_password');
    header('Location: login.html?error=1');
    exit;
  }

  session_regenerate_id(true);
  $_SESSION['user'] = [
    'id' => (int)$user['id'],
    'email' => $user['email'],
    'name' => $user['name'],
    'role' => $user['role'],
    'initial' => strtoupper(substr($user['name'] ?: $user['email'], 0, 1)),
    'loginTime' => gmdate('c'),
  ];

  $initial = $_SESSION['user']['initial'];
  $secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
  setcookie('ui', $initial, [
    'expires' => time() + ($remember ? 60 * 60 * 24 * 30 : 60 * 60 * 24 * 7), // 30d if remember
    'path' => '/',
    'domain' => '',
    'secure' => $secure,
    'httponly' => true,
    'samesite' => 'Lax'
  ]);

  audit_login($email, 'SUCCESS');
  header('Location: index.php');
  exit;
} catch (Throwable $e) {
  audit_login($email, 'FAIL', 'server_error');
  header('Location: login.html?error=1');
  exit;
}
