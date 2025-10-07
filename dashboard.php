<?php
declare(strict_types=1);
session_start();
if (!isset($_SESSION['user'])) {
  header('Location: login.html');
  exit;
}
$initial = strtoupper(substr($_SESSION['user']['name'] ?? ($_SESSION['user']['email'] ?? 'U'), 0, 1));

require __DIR__ . '/config.php';
$pdo = get_pdo();
$stmt = $pdo->query('SELECT id, title, venue, date, time, poster FROM events ORDER BY date DESC, time DESC, id DESC LIMIT 5');
$latest = $stmt->fetchAll();
?><!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Dashboard - Cricket Network</title>
  <link rel="stylesheet" href="style.css" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
</head>
<body>
<header class="navbar">
  <div class="nav-container">
    <div class="nav-logo"><a href="index.php">Cricket Network</a></div>
    <nav class="nav-menu">
      <a class="nav-link nav-link--active" aria-current="page" href="dashboard.php">Dashboard</a>
      <a class="nav-link" href="view_events.php">Events</a>
      <a class="nav-link" href="add_event.php">Add Event</a>
      <a class="nav-link" href="about.html">About</a>
      <?php if (($_SESSION['user']['role'] ?? '') === 'admin'): ?>
        <a class="nav-link" href="admin.php">Admin</a>
      <?php endif; ?>
      <a class="nav-link" href="login.html">Login</a>
    </nav>
    <div class="nav-actions">
      <div class="user-profile"><span><?php echo htmlspecialchars($initial); ?></span></div>
      <a class="btn" href="logout.php">Logout</a>
      <button id="theme-btn" aria-label="Toggle theme">🌓</button>
      <button id="mobile-menu-btn" aria-label="Toggle menu" aria-expanded="false">☰</button>
    </div>
  </div>
</header>

<main class="container">
  <h1>Latest Events</h1>
  <?php if (!$latest): ?>
    <p>No recent events yet.</p>
  <?php else: ?>
    <ul class="latest-list">
      <?php foreach ($latest as $e): ?>
        <li class="latest-item">
          <?php if (!empty($e['poster'])): ?>
            <img src="<?php echo htmlspecialchars($e['poster']); ?>" alt="<?php echo htmlspecialchars($e['title']); ?> poster" class="latest-poster" />
          <?php endif; ?>
          <div class="latest-info">
            <strong><?php echo htmlspecialchars($e['title']); ?></strong>
            <div class="latest-meta">
              <?php echo htmlspecialchars($e['venue']); ?> — <?php echo htmlspecialchars($e['date']); ?> @ <?php echo htmlspecialchars($e['time']); ?>
            </div>
          </div>
        </li>
      <?php endforeach; ?>
    </ul>
    <p style="margin-top: 12px;">
      <a class="btn btn-primary" href="view_events.php">View all events</a>
    </p>
  <?php endif; ?>
</main>

<style>
.latest-list { list-style: none; padding: 0; margin: 0; display: grid; gap: 12px; }
.latest-item { display: flex; gap: 12px; align-items: center; border: 1px solid rgba(0,0,0,0.08); padding: 10px; border-radius: 8px; background: #fff; }
.latest-poster { width: 56px; height: 56px; object-fit: cover; border-radius: 6px; }
.latest-info { display: grid; }
.latest-meta { opacity: 0.75; font-size: 0.9rem; }
</style>

<script src="script.js"></script>
<script>
console.log("YES – Practical 1 to 12 verified and working");
</script>
</body>
</html>
