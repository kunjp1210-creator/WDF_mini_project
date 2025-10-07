<?php
declare(strict_types=1);
require __DIR__ . '/config.php';

function has_column(PDO $pdo, string $table, string $column): bool {
  $sql = "SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?";
  $stmt = $pdo->prepare($sql);
  $stmt->execute([$table, $column]);
  return (bool)$stmt->fetchColumn();
}

$pdo = get_pdo();
$perPage = 10;
$page = max(1, (int)($_GET['page'] ?? 1));
$offset = ($page - 1) * $perPage;

$hasStatus = has_column($pdo, 'events', 'status');

$total = (int)$pdo->query('SELECT COUNT(*) FROM events')->fetchColumn();
$pages = max(1, (int)ceil($total / $perPage));

$sql = $hasStatus
  ? 'SELECT id, title, venue, date, time, poster, status FROM events ORDER BY date DESC, time DESC, id DESC LIMIT :limit OFFSET :offset'
  : 'SELECT id, title, venue, date, time, poster FROM events ORDER BY date DESC, time DESC, id DESC LIMIT :limit OFFSET :offset';

$stmt = $pdo->prepare($sql);
$stmt->bindValue(':limit', $perPage, PDO::PARAM_INT);
$stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
$stmt->execute();
$events = $stmt->fetchAll();
?><!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Events - Cricket Network</title>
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
      <a class="nav-link nav-link--active" aria-current="page" href="view_events.php">Events</a>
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
  <h1>All Events</h1>

  <?php if (!$events): ?>
    <p>No events found.</p>
  <?php else: ?>
    <div class="events-grid">
      <?php foreach ($events as $e): ?>
        <article class="event-card">
          <img src="<?php echo htmlspecialchars($e['poster'] ?: 'images/cricket-banner.jpg'); ?>" alt="<?php echo htmlspecialchars($e['title']); ?> poster" class="event-poster" />
          <div class="event-info">
            <h3 class="event-title">
              <?php echo htmlspecialchars($e['title']); ?>
              <?php if ($hasStatus): ?>
                <span class="badge" style="margin-left:8px;<?php echo ($e['status'] ?? 'open') === 'open' ? 'background:#0b6;color:#fff;padding:2px 6px;border-radius:6px;' : 'background:#666;color:#fff;padding:2px 6px;border-radius:6px;'; ?>">
                  <?php echo htmlspecialchars(strtoupper($e['status'] ?? 'open')); ?>
                </span>
              <?php endif; ?>
            </h3>
            <p class="event-meta">
              <strong>Venue:</strong> <?php echo htmlspecialchars($e['venue']); ?><br/>
              <strong>Date:</strong> <?php echo htmlspecialchars($e['date']); ?>,
              <strong>Time:</strong> <?php echo htmlspecialchars($e['time']); ?>
            </p>
            <div class="event-actions" style="display:flex;gap:8px;align-items:center;margin-top:8px;">
              <a class="page-link" href="edit_event.php?id=<?php echo (int)$e['id']; ?>">Edit</a>
              <form method="post" action="delete_event.php" onsubmit="return confirm('Delete this event?');" style="display:inline;">
                <input type="hidden" name="id" value="<?php echo (int)$e['id']; ?>" />
                <button type="submit" class="page-link" style="border-color:#c00;color:#c00;">Delete</button>
              </form>
            </div>
          </div>
        </article>
      <?php endforeach; ?>
    </div>

    <nav class="pagination" aria-label="Pagination">
      <?php if ($page > 1): ?>
        <a class="page-link" href="?page=<?php echo $page - 1; ?>">&laquo; Prev</a>
      <?php endif; ?>
      <span class="page-status">Page <?php echo $page; ?> of <?php echo $pages; ?></span>
      <?php if ($page < $pages): ?>
        <a class="page-link" href="?page=<?php echo $page + 1; ?>">Next &raquo;</a>
      <?php endif; ?>
    </nav>
  <?php endif; ?>
</main>

<style>
.events-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; }
.event-card { border: 1px solid rgba(0,0,0,0.08); border-radius: 8px; overflow: hidden; background: #fff; }
.event-poster { width: 100%; height: 160px; object-fit: cover; display: block; }
.event-info { padding: 12px 14px; }
.pagination { display: flex; align-items: center; gap: 12px; margin-top: 20px; }
.page-link { text-decoration: none; padding: 6px 10px; border: 1px solid #0b6; color: #0b6; border-radius: 6px; }
.page-status { opacity: 0.7; }
.badge { font-size: 0.8em; }
</style>

<script src="script.js"></script>
</body>
</html>
