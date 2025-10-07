<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/config.php';

function json_error(string $message, int $code = 400): void {
  http_response_code($code);
  echo json_encode(['status' => 'error', 'message' => $message]);
  exit;
}

function get_json_body(): array {
  $raw = file_get_contents('php://input') ?: '';
  $data = json_decode($raw, true);
  return is_array($data) ? $data : [];
}

try {
  $pdo = get_pdo();

  $ctype = $_SERVER['CONTENT_TYPE'] ?? '';
  if (stripos($ctype, 'application/json') !== false) {
    $input = get_json_body();
    $id = isset($input['id']) ? (int)$input['id'] : 0;
    $score = isset($input['score']) ? (int)$input['score'] : -1;
  } else {
    $id = isset($_POST['id']) ? (int)$_POST['id'] : 0;
    $score = isset($_POST['score']) ? (int)$_POST['score'] : -1;
  }

  if ($id <= 0) json_error('Invalid player ID.');
  if ($score < 0) json_error('Invalid score.');

  $stmt = $pdo->prepare('UPDATE players SET score = :score WHERE id = :id');
  $stmt->bindValue(':score', $score, PDO::PARAM_INT);
  $stmt->bindValue(':id', $id, PDO::PARAM_INT);
  $stmt->execute();

  if ($stmt->rowCount() === 0) {
    echo json_encode(['status' => 'error', 'message' => 'Player not found or score unchanged.']);
    exit;
  }

  echo json_encode(['status' => 'success']);
} catch (Throwable $e) {
  http_response_code(500);
  echo json_encode(['status' => 'error', 'message' => 'Failed to update score. Please try again later.']);
}
