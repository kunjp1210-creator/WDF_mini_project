<?php
declare(strict_types=1);
session_start();

if (!isset($_SESSION['user']) || ($_SESSION['user']['role'] ?? 'user') !== 'admin') {
  header('Location: login.html');
  exit;
}

require __DIR__ . '/config.php';
$pdo = get_pdo();

function audit_admin($message) {
  $logFile = 'security_log.txt';
  $timestamp = date('Y-m-d H:i:s');
  $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
  $ua = substr($_SERVER['HTTP_USER_AGENT'] ?? 'unknown', 0, 120);
  file_put_contents($logFile, "[$timestamp] [ADMIN] $message IP:$ip UA:$ua" . PHP_EOL, FILE_APPEND | LOCK_EX);
}

$csrf = $_POST['csrf'] ?? '';
if (!hash_equals($_SESSION['csrf'] ?? '', $csrf)) {
  audit_admin('CSRF token invalid');
  header('Location: admin.php');
  exit;
}

$action = $_POST['action'] ?? '';
$id = isset($_POST['id']) ? (int)$_POST['id'] : 0;

if ($id <= 0) {
  header('Location: admin.php');
  exit;
}

try {
  if ($action === 'update_role') {
    $role = $_POST['role'] ?? 'user';
    if (!in_array($role, ['user','admin'], true)) $role = 'user';
    // Prevent demoting/deleting the only admin
    if ($role === 'user') {
      $admins = (int)$pdo->query("SELECT COUNT(*) FROM users WHERE role='admin'")->fetchColumn();
      $isTargetAdmin = (int)$pdo->prepare("SELECT COUNT(*) FROM users WHERE id=? AND role='admin'")
        ->execute([$id]) || false;
      // We'll allow demotion unless it would leave zero admin
      $isTargetAdmin = (bool)$pdo->query("SELECT COUNT(*) FROM users WHERE id={$id} AND role='admin'")->fetchColumn();
      if ($isTargetAdmin && $admins <= 1) {
        audit_admin("Blocked demotion of last admin id=$id");
        header('Location: admin.php');
        exit;
      }
    }
    $stmt = $pdo->prepare('UPDATE users SET role=? WHERE id=?');
    $stmt->execute([$role, $id]);
    audit_admin("Updated role id=$id to $role");
  } elseif ($action === 'update_status') {
    $status = $_POST['status'] ?? 'active';
    if (!in_array($status, ['active','inactive'], true)) $status = 'active';
    $stmt = $pdo->prepare('UPDATE users SET status=? WHERE id=?');
    $stmt->execute([$status, $id]);
    audit_admin("Updated status id=$id to $status");
  } elseif ($action === 'delete_user') {
    // Prevent deleting self or deleting the last admin
    if ($id === (int)($_SESSION['user']['id'] ?? 0)) {
      audit_admin("Blocked self-delete id=$id");
      header('Location: admin.php');
      exit;
    }
    $isTargetAdmin = (bool)$pdo->query("SELECT COUNT(*) FROM users WHERE id={$id} AND role='admin'")->fetchColumn();
    if ($isTargetAdmin) {
      $admins = (int)$pdo->query("SELECT COUNT(*) FROM users WHERE role='admin'")->fetchColumn();
      if ($admins <= 1) {
        audit_admin("Blocked deletion of last admin id=$id");
        header('Location: admin.php');
        exit;
      }
    }
    $stmt = $pdo->prepare('DELETE FROM users WHERE id=?');
    $stmt->execute([$id]);
    audit_admin("Deleted user id=$id");
  }
} catch (Throwable $e) {
  audit_admin("Action failed: " . $e->getMessage());
}

header('Location: admin.php');
exit;
