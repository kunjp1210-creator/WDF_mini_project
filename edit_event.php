<?php
declare(strict_types=1);
require __DIR__ . '/config.php';

$pdo = get_pdo();

function has_column(PDO $pdo, string $table, string $column): bool {
  $sql = "SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?";
  $stmt = $pdo->prepare($sql);
  $stmt->execute([$table, $column]);
  return (bool)$stmt->fetchColumn();
}

$errors = [];
$success = null;
$id = (int)($_GET['id'] ?? $_POST['id'] ?? 0);
if ($id <= 0) {
  header('Location: view_events.php');
  exit;
}

$hasStatus = has_column($pdo, 'events', 'status');

// Fetch current event
$selectSql = $hasStatus
  ? 'SELECT id, title, venue, date, time, poster, status FROM events WHERE id = ?'
  : 'SELECT id, title, venue, date, time, poster FROM events WHERE id = ?';
$stmt = $pdo->prepare($selectSql);
$stmt->execute([$id]);
$event = $stmt->fetch();
if (!$event) {
  header('Location: view_events.php');
  exit;
}

function sanitize_filename(string $name): string {
  $name = preg_replace('/[^A-Za-z0-9._-]/', '_', $name);
  return trim($name, '_') ?: 'poster';
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  $title = trim($_POST['title'] ?? '');
  $venue = trim($_POST['venue'] ?? '');
  $date  = trim($_POST['date'] ?? '');
  $time  = trim($_POST['time'] ?? '');
  $status = trim($_POST['status'] ?? ($event['status'] ?? 'open'));
  $posterPath = $event['poster'] ?? null;

  if ($title === '') $errors[] = 'Event Title is required.';
  if ($venue === '') $errors[] = 'Venue is required.';
  if ($date === '')  $errors[] = 'Date is required.';
  if ($time === '')  $errors[] = 'Time is required.';

  if (isset($_FILES['poster']) && $_FILES['poster']['error'] !== UPLOAD_ERR_NO_FILE) {
    if ($_FILES['poster']['error'] !== UPLOAD_ERR_OK) {
      $errors[] = 'Error uploading poster.';
    } else {
      $allowedExt = ['jpg','jpeg','png','gif','webp'];
      $allowedMime = ['image/jpeg','image/png','image/gif','image/webp'];
      $ext = strtolower(pathinfo($_FILES['poster']['name'], PATHINFO_EXTENSION));
      $finfo = new finfo(FILEINFO_MIME_TYPE);
      $mime  = $finfo->file($_FILES['poster']['tmp_name']);
      if (!in_array($ext, $allowedExt, true) || !in_array($mime, $allowedMime, true)) {
        $errors[] = 'Poster must be an image (JPG, PNG, GIF, WEBP).';
      } else {
        $uploadDir = __DIR__ . '/images';
        if (!is_dir($uploadDir)) @mkdir($uploadDir, 0775, true);
        $base = sanitize_filename(pathinfo($_FILES['poster']['name'], PATHINFO_FILENAME));
        $unique = $base . '-' . date('Ymd-His') . '-' . bin2hex(random_bytes(3)) . '.' . $ext;
        $destPath = $uploadDir . '/' . $unique;
        if (!move_uploaded_file($_FILES['poster']['tmp_name'], $destPath)) {
          $errors[] = 'Failed to save uploaded poster.';
        } else {
          $posterPath = 'images/' . $unique;
        }
      }
    }
  }

  if (!$errors) {
    try {
      if ($hasStatus) {
        $upd = $pdo->prepare('UPDATE events SET title=?, venue=?, date=?, time=?, poster=?, status=? WHERE id=?');
        $upd->execute([$title, $venue, $date, $time, $posterPath, $status, $id]);
      } else {
        $upd = $pdo->prepare('UPDATE events SET title=?, venue=?, date=?, time=?, poster=? WHERE id=?');
        $upd->execute([$title, $venue, $date, $time, $posterPath, $id]);
      }
      $success = 'Event updated successfully.';
      // refresh
      $stmt = $pdo->prepare($selectSql);
      $stmt->execute([$id]);
      $event = $stmt->fetch();
    } catch (Throwable $e) {
      $errors[] = 'Database error: ' . $e->getMessage();
    }
  }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Edit Event - Cricket Network</title>
  <link rel="stylesheet" href="style.css" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
</head>
<body>
<header class="navbar">
  <div class="nav-container">
    <div class="nav-logo"><a href="index.php">Cricket Network</a></div>
    <nav class="nav-menu">
      <a class="nav-link" href="index.php">Home</a>
      <a class="nav-link" href="dashboard.php">Dashboard</a>
      <a class="nav-link" href="view_events.php">Events</a>
      <a class="nav-link" href="add_event.php">Add Event</a>
      <a class="nav-link" href="about.html">About</a>
      <a class="nav-link" href="login.html">Login</a>
    </nav>
    <div class="nav-actions">
      <button id="theme-btn" aria-label="Toggle theme">🌓</button>
      <button id="mobile-menu-btn" aria-label="Toggle menu" aria-expanded="false">☰</button>
    </div>
  </div>
</header>

<main class="container">
  <h1>Edit Event</h1>
  <?php if ($success): ?>
    <div class="alert alert-success"><?php echo htmlspecialchars($success); ?></div>
  <?php endif; ?>
  <?php if ($errors): ?>
    <div class="alert alert-error">
      <ul>
        <?php foreach ($errors as $err): ?>
          <li><?php echo htmlspecialchars($err); ?></li>
        <?php endforeach; ?>
      </ul>
    </div>
  <?php endif; ?>

  <form method="post" enctype="multipart/form-data" class="form-card" novalidate>
    <input type="hidden" name="id" value="<?php echo (int)$event['id']; ?>" />
    <div class="form-row">
      <label for="title">Event Title</label>
      <input type="text" id="title" name="title" required value="<?php echo htmlspecialchars($event['title'] ?? ''); ?>" />
    </div>
    <div class="form-row">
      <label for="venue">Venue</label>
      <input type="text" id="venue" name="venue" required value="<?php echo htmlspecialchars($event['venue'] ?? ''); ?>" />
    </div>
    <div class="form-row">
      <label for="date">Date</label>
      <input type="date" id="date" name="date" required value="<?php echo htmlspecialchars($event['date'] ?? ''); ?>" />
    </div>
    <div class="form-row">
      <label for="time">Time</label>
      <input type="time" id="time" name="time" required value="<?php echo htmlspecialchars($event['time'] ?? ''); ?>" />
    </div>
    <?php if ($hasStatus): ?>
    <div class="form-row">
      <label for="status">Status</label>
      <select id="status" name="status">
        <?php $cur = $event['status'] ?? 'open'; ?>
        <option value="open" <?php echo $cur === 'open' ? 'selected' : '' ?>>Open</option>
        <option value="closed" <?php echo $cur === 'closed' ? 'selected' : '' ?>>Closed</option>
      </select>
    </div>
    <?php else: ?>
    <div class="form-row">
      <label for="status">Status</label>
      <select id="status" name="status">
        <?php $cur = 'open'; ?>
        <option value="open" selected>Open</option>
        <option value="closed">Closed</option>
      </select>
      <small>This project supports status when the 'status' column exists.</small>
    </div>
    <?php endif; ?>
    <div class="form-row">
      <label for="poster">Poster (image)</label>
      <input type="file" id="poster" name="poster" accept=".jpg,.jpeg,.png,.gif,.webp" />
      <?php if (!empty($event['poster'])): ?>
        <div style="margin-top:8px;">
          <img src="<?php echo htmlspecialchars($event['poster']); ?>" alt="Current poster" style="width:120px;height:80px;object-fit:cover;border-radius:6px;" />
        </div>
      <?php endif; ?>
    </div>
    <div class="form-actions">
      <button type="submit" class="btn btn-primary">Save Changes</button>
      <a href="view_events.php" class="page-link">Cancel</a>
    </div>
  </form>
</main>

<script src="script.js"></script>
</body>
</html>
