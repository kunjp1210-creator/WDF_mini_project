<?php
declare(strict_types=1);
require __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  header('Location: view_events.php');
  exit;
}

$id = (int)($_POST['id'] ?? 0);
if ($id <= 0) {
  header('Location: view_events.php?deleted=0');
  exit;
}

try {
  $pdo = get_pdo();
  $stmt = $pdo->prepare('DELETE FROM events WHERE id = ?');
  $stmt->execute([$id]);
  header('Location: view_events.php?deleted=1');
  exit;
} catch (Throwable $e) {
  header('Location: view_events.php?deleted=0');
  exit;
}
