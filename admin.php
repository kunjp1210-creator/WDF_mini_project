<?php
declare(strict_types=1);
session_start();
if (!isset($_SESSION['user']) || ($_SESSION['user']['role'] ?? 'user') !== 'admin') {
  header('Location: login.html');
  exit;
}
require __DIR__ . '/config.php';
$pdo = get_pdo();

// CSRF token
if (empty($_SESSION['csrf'])) {
  $_SESSION['csrf'] = bin2hex(random_bytes(16));
}
$csrf = $_SESSION['csrf'];

// Fetch users
$stmt = $pdo->query('SELECT id, name, email, role, status, created_at FROM users ORDER BY id DESC');
$users = $stmt->fetchAll();
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Admin Dashboard - Users</title>
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="stylesheet" href="style.css" />
</head>
<body>
<header class="navbar">
  <div class="nav-container">
    <div class="nav-logo"><a href="index.php">Cricket Network</a></div>
    <nav class="nav-menu">
      <a class="nav-link" href="index.php">Home</a>
      <a class="nav-link nav-link--active" aria-current="page" href="admin.php">Admin</a>
      <a class="nav-link" href="dashboard.php">Dashboard</a>
      <a class="nav-link" href="view_events.php">Events</a>
    </nav>
    <div class="nav-actions">
      <a class="btn" href="logout.php">Logout</a>
      <button id="theme-btn" aria-label="Toggle theme">🌓</button>
      <button id="mobile-menu-btn" aria-label="Toggle menu" aria-expanded="false">☰</button>
    </div>
  </div>
</header>

<main class="container">
  <h1>User Management</h1>
  <p>Manage registered users. You can update roles, toggle status, or delete users.</p>

  <div class="table-responsive" style="overflow:auto">
    <table class="table">
      <thead>
        <tr>
          <th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <?php foreach ($users as $u): ?>
          <tr>
            <td><?php echo (int)$u['id']; ?></td>
            <td><?php echo htmlspecialchars($u['name']); ?></td>
            <td><?php echo htmlspecialchars($u['email']); ?></td>
            <td>
              <form method="POST" action="admin_actions.php" style="display:flex;gap:.5rem;align-items:center">
                <input type="hidden" name="csrf" value="<?php echo htmlspecialchars($csrf); ?>" />
                <input type="hidden" name="id" value="<?php echo (int)$u['id']; ?>" />
                <input type="hidden" name="action" value="update_role" />
                <select name="role">
                  <option value="user" <?php echo $u['role']==='user'?'selected':''; ?>>user</option>
                  <option value="admin" <?php echo $u['role']==='admin'?'selected':''; ?>>admin</option>
                </select>
                <button class="btn" type="submit">Save</button>
              </form>
            </td>
            <td>
              <form method="POST" action="admin_actions.php" style="display:flex;gap:.5rem;align-items:center">
                <input type="hidden" name="csrf" value="<?php echo htmlspecialchars($csrf); ?>" />
                <input type="hidden" name="id" value="<?php echo (int)$u['id']; ?>" />
                <input type="hidden" name="action" value="update_status" />
                <select name="status">
                  <option value="active" <?php echo $u['status']==='active'?'selected':''; ?>>active</option>
                  <option value="inactive" <?php echo $u['status']==='inactive'?'selected':''; ?>>inactive</option>
                </select>
                <button class="btn" type="submit">Save</button>
              </form>
            </td>
            <td><?php echo htmlspecialchars($u['created_at']); ?></td>
            <td>
              <form method="POST" action="admin_actions.php" onsubmit="return confirm('Delete this user? This cannot be undone.')">
                <input type="hidden" name="csrf" value="<?php echo htmlspecialchars($csrf); ?>" />
                <input type="hidden" name="id" value="<?php echo (int)$u['id']; ?>" />
                <input type="hidden" name="action" value="delete_user" />
                <button class="btn btn-danger" type="submit">Delete</button>
              </form>
            </td>
          </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</main>

<script src="script.js"></script>
<script>console.log("YES – Admin dashboard online (Practical 14)");</script>
</body>
</html>
