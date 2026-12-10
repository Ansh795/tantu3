<?php
// backend/config/db.php
// Database connection using PDO (XAMPP MySQL).
// Change these if your XAMPP setup differs.
$DB_HOST = "127.0.0.1";
$DB_NAME = "tantu_tailoring";
$DB_USER = "root";
$DB_PASS = "";

try {
    $pdo = new PDO(
        "mysql:host=$DB_HOST;dbname=$DB_NAME;charset=utf8mb4",
        $DB_USER,
        $DB_PASS,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]
    );
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Database unavailable. Start MySQL in XAMPP and check backend/config/db.php."]);
    exit;
}
?>