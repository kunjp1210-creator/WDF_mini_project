<?php
declare(strict_types=1);
require __DIR__ . '/config.php';
$pdo = get_pdo();
$ok = (bool)$pdo->query('SELECT 1')->fetchColumn();
?><!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>DB Test - Cricket Network</title>
  <link rel="stylesheet" href="style.css" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
</head>
<body>
<header class="navbar">
  <div class="nav-container">
    <div class="nav-logo"><a href="index.html">Cricket Network</a></div>
    <nav class="nav-menu">
      <a class="nav-link" href="index.html">Home</a>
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
  <h1>Database Test</h1>
  <?php if ($ok): ?>
    <p style="color: green; font-weight: 600;">Connected to MySQL successfully.</p>
  <?php else: ?>
    <p style="color: red; font-weight: 600;">Connection test failed.</p>
  <?php endif; ?>
</main>
<script src="script.js"></script>
</body>
</html>
