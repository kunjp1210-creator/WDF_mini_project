<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/config.php';

function json_error(string $message, int $code = 500): void {
  http_response_code($code);
  echo json_encode(['status' => 'error', 'message' => $message]);
  exit;
}

try {
  $pdo = get_pdo();
  // Expect table `players` with: id, name, role, team, score, image (optional)
  $stmt = $pdo->query("SELECT id, name, role, team, score, image FROM players ORDER BY id ASC LIMIT 200");
  $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

  $players = array_map(function($r) {
    return [
      'id' => isset($r['id']) ? (int)$r['id'] : 0,
      'name' => (string)($r['name'] ?? ''),
      'role' => (string)($r['role'] ?? ''),
      'team' => (string)($r['team'] ?? ''),
      'score' => isset($r['score']) ? (int)$r['score'] : 0,
      'image' => (string)($r['image'] ?? ''),
    ];
  }, $rows);

  echo json_encode(['status' => 'success', 'data' => $players]);
} catch (Throwable $e) {
  json_error('Failed to fetch players. Please try again later.');
}
