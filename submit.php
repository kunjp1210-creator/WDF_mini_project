<?php
// Cricket Network Registration Processing - Practical 6
// PHP script to handle form submission with security and validation

// Start session for potential future use
session_start();

// Set content type and error reporting
header('Content-Type: text/html; charset=UTF-8');
error_reporting(E_ALL);
ini_set('display_errors', 0); // Don't display errors to users in production

// Function to sanitize input data
function sanitizeInput($data) {
    $data = trim($data);
    $data = stripslashes($data);
    $data = htmlspecialchars($data, ENT_QUOTES, 'UTF-8');
    return $data;
}

// Function to validate email format
function validateEmail($email) {
    return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

// Function to validate password strength
function validatePassword($password) {
    // Check minimum length
    if (strlen($password) < 8) {
        return false;
    }
    
    // Check for required character types
    $hasLower = preg_match('/[a-z]/', $password);
    $hasUpper = preg_match('/[A-Z]/', $password);
    $hasNumber = preg_match('/\d/', $password);
    $hasSpecial = preg_match('/[!@#$%^&*()_+\-=\[\]{};\':"\\|,.<>\/?]/', $password);
    
    return $hasLower && $hasUpper && $hasNumber;
}

// Function to log errors
function logError($message) {
    $logFile = 'error_log.txt';
    $timestamp = date('Y-m-d H:i:s');
    $logMessage = "[$timestamp] $message" . PHP_EOL;
    file_put_contents($logFile, $logMessage, FILE_APPEND | LOCK_EX);
}

// Function to audit security events
function audit_security($message) {
    $logFile = 'security_log.txt';
    $timestamp = date('Y-m-d H:i:s');
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $ua = substr($_SERVER['HTTP_USER_AGENT'] ?? 'unknown', 0, 120);
    $line = "[$timestamp] [IP:$ip] $message | UA:$ua" . PHP_EOL;
    file_put_contents($logFile, $line, FILE_APPEND | LOCK_EX);
}

// Include database configuration
require __DIR__ . '/config.php';

// Check if form was submitted via POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: error.html?reason=invalid_method');
    exit();
}

try {
    // Initialize variables
    $errors = [];
    $registrationData = [];
    
    // Retrieve and sanitize POST data
    $fullName = isset($_POST['fullName']) ? sanitizeInput($_POST['fullName']) : '';
    $email = isset($_POST['email']) ? sanitizeInput($_POST['email']) : '';
    $password = isset($_POST['password']) ? $_POST['password'] : ''; // Don't sanitize password
    $confirmPassword = isset($_POST['confirmPassword']) ? $_POST['confirmPassword'] : '';
    $favoriteTeam = isset($_POST['favoriteTeam']) ? sanitizeInput($_POST['favoriteTeam']) : '';
    $dateOfBirth = isset($_POST['dateOfBirth']) ? sanitizeInput($_POST['dateOfBirth']) : '';
    $terms = isset($_POST['terms']) ? true : false;
    $newsletter = isset($_POST['newsletter']) ? true : false;
    $captchaInput = trim((string)$_POST['captcha']);
    
    // Server-side validation
    
    // Validate Full Name
    if (empty($fullName)) {
        $errors[] = 'Full name is required';
    } elseif (strlen($fullName) < 2) {
        $errors[] = 'Full name must be at least 2 characters';
    } elseif (strlen($fullName) > 50) {
        $errors[] = 'Full name must be less than 50 characters';
    } elseif (!preg_match('/^[a-zA-Z\s\'-]+$/', $fullName)) {
        $errors[] = 'Full name contains invalid characters';
    }
    
    // Validate Email
    if (empty($email)) {
        $errors[] = 'Email address is required';
    } elseif (!validateEmail($email)) {
        $errors[] = 'Invalid email address format';
    } elseif (strlen($email) > 100) {
        $errors[] = 'Email address is too long';
    }
    
    // Validate Password
    if (empty($password)) {
        $errors[] = 'Password is required';
    } elseif (!validatePassword($password)) {
        $errors[] = 'Password does not meet security requirements';
    } elseif (strlen($password) > 128) {
        $errors[] = 'Password is too long';
    }
    
    // Validate Password Confirmation
    if (empty($confirmPassword)) {
        $errors[] = 'Password confirmation is required';
    } elseif ($password !== $confirmPassword) {
        $errors[] = 'Passwords do not match';
    }
    
    // Validate Date of Birth (if provided)
    if (!empty($dateOfBirth)) {
        $birthDate = DateTime::createFromFormat('Y-m-d', $dateOfBirth);
        if (!$birthDate) {
            $errors[] = 'Invalid date of birth format';
        } else {
            $today = new DateTime();
            $age = $today->diff($birthDate)->y;
            
            if ($birthDate > $today) {
                $errors[] = 'Date of birth cannot be in the future';
            } elseif ($age < 13) {
                $errors[] = 'You must be at least 13 years old to register';
            } elseif ($age > 120) {
                $errors[] = 'Please enter a valid date of birth';
            }
        }
    }
    
    // Validate Terms Agreement
    if (!$terms) {
        $errors[] = 'You must agree to the Terms of Service and Privacy Policy';
    }
    
    // Verify CAPTCHA
    if (!isset($_POST['captcha'])) {
        logError('CAPTCHA missing');
        header('Location: error.html?reason=captcha_missing');
        exit();
    }
    $captchaAnswer = (string)($_SESSION['captcha_answer'] ?? '');
    unset($_SESSION['captcha_answer']);
    unset($_SESSION['captcha_time']);

    if ($captchaInput === '' || $captchaAnswer === '' || !hash_equals($captchaAnswer, $captchaInput)) {
        audit_security('Registration failed CAPTCHA');
        header('Location: error.html?reason=captcha_failed');
        exit();
    }

    // Check for validation errors
    if (!empty($errors)) {
        // Log validation errors
        logError('Validation errors: ' . implode(', ', $errors));
        header('Location: error.html?reason=validation_failed');
        exit();
    }
    
    // Use DB
    $pdo = get_pdo();

    // Email uniqueness check with prepared statement
    $check = $pdo->prepare('SELECT COUNT(*) FROM users WHERE email = ?');
    $check->execute([strtolower($email)]);
    if ((int)$check->fetchColumn() > 0) {
        logError('Registration attempt with existing email (DB): ' . $email);
        header('Location: error.html?reason=email_exists');
        exit();
    }

    // Determine role: first user becomes admin to bootstrap admin access
    $cnt = (int)$pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
    $role = $cnt === 0 ? 'admin' : 'user';
    $status = 'active';

    // Insert user with prepared statement
    $ins = $pdo->prepare('INSERT INTO users (name, email, password, team, dob, role, status) VALUES (?, ?, ?, ?, ?, ?, ?)');
    $ins->execute([
        $fullName,
        strtolower($email),
        password_hash($password, PASSWORD_DEFAULT),
        $favoriteTeam !== '' ? $favoriteTeam : null,
        $dateOfBirth !== '' ? $dateOfBirth : null,
        $role,
        $status
    ]);

    logError('Successful registration (DB) for email: ' . $email);
    if ($role === 'admin') {
        logError('Bootstrap: first user promoted to admin');
    }

    // Redirect to success page
    header('Location: success.html?name=' . urlencode($fullName));
    exit();
    
} catch (Exception $e) {
    // Log the exception
    logError('Exception during registration: ' . $e->getMessage());
    
    // Redirect to error page
    header('Location: error.html?reason=server_error');
    exit();
}
?>
