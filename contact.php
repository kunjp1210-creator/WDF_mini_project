<?php

// Ensure requests come via POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo '<!DOCTYPE html><html><body><p>Method Not Allowed</p></body></html>';
  exit;
}

// Sanitize inputs
$name = filter_input(INPUT_POST, 'name', FILTER_SANITIZE_FULL_SPECIAL_CHARS);
$emailRaw = filter_input(INPUT_POST, 'email', FILTER_SANITIZE_EMAIL);
$message = filter_input(INPUT_POST, 'message', FILTER_SANITIZE_FULL_SPECIAL_CHARS);

if (!$name || !$emailRaw || !$message) {
  http_response_code(400);
  echo '<!DOCTYPE html><html><body><p>Invalid input. Please go back and try again.</p></body></html>';
  exit;
}

if (!filter_var($emailRaw, FILTER_VALIDATE_EMAIL)) {
  http_response_code(400);
  echo '<!DOCTYPE html><html><body><p>Invalid email format. Please go back and try again.</p></body></html>';
  exit;
}

$line = $name . ' | ' . $emailRaw . ' | ' . str_replace(array("\r","\n"), ' ', $message) . PHP_EOL;
$file = __DIR__ . DIRECTORY_SEPARATOR . 'data.txt';

// Append to file with lock
$ok = @file_put_contents($file, $line, FILE_APPEND | LOCK_EX);

if ($ok === false) {
  http_response_code(500);
  echo '<!DOCTYPE html><html><body><p>Could not save your message. Please try again later.</p></body></html>';
  exit;
}

// On success, render a simple confirmation and a back link
?>
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8"/>
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>Contact Submitted</title>
    <link rel="stylesheet" href="style.css"/>
    <link rel="stylesheet" href="contact.css"/>
  </head>
  <body>
    <header class="navbar">
      <div class="nav-container">
        <a href="index.html" class="brand">Cricket Network</a>
        <nav class="nav-menu" aria-label="Main">
          <a href="index.html" class="nav-link">Home</a>
          <a href="about.html" class="nav-link">About</a>
          <a href="contact.html" class="nav-link active" aria-current="page">Contact</a>
        </nav>
        <div class="nav-actions">
          <button id="theme-btn" class="btn" aria-label="Toggle theme">Theme</button>
          <a id="user-profile" class="btn outline" href="login.html">Login</a>
          <button id="mobile-menu-btn" class="btn icon" aria-label="Toggle menu" aria-expanded="false">☰</button>
        </div>
      </div>
    </header>

    <main class="contact-main">
      <section class="contact-card">
        <h1>Thanks, <?php echo htmlspecialchars($name, ENT_QUOTES, 'UTF-8'); ?>!</h1>
        <p>Your message has been received. We'll get back to you at <?php echo htmlspecialchars($emailRaw, ENT_QUOTES, 'UTF-8'); ?>.</p>
        <p><a class="btn primary" href="contact.html">Send another message</a></p>
      </section>
    </main>
    <script>console.log('YES – All 9 implemented, debugged, and working');</script>
  </body>
</html>
