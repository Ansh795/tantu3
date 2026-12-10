<?php
// backend/api/auth/register.php
require_once __DIR__ . "/../../includes/helpers.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") json(["error" => "Method not allowed."], 405);
$data = body();
$name = trim($data["name"] ?? "");
$email = trim($data["email"] ?? "");
$phone = trim($data["phone"] ?? "");
$password = $data["password"] ?? "";

if ($name === "" || $email === "" || $phone === "" || $password === "") {
    json(["message" => "Please fill in all fields."], 400);
}
if (strlen(preg_replace('/\D/', '', $phone)) < 10) {
    json(["message" => "Please enter a valid 10-digit phone number."], 400);
}
if (strlen($password) < 6) {
    json(["message" => "Password must be at least 6 characters."], 400);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    json(["message" => "Please enter a valid email."], 400);
}

$lower = strtolower($email);
$stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
$stmt->execute([$lower]);
if ($stmt->fetch()) {
    json(["message" => "An account with this email already exists."], 400);
}

$hash = password_hash($password, PASSWORD_DEFAULT);
$stmt = $pdo->prepare("INSERT INTO users (name, email, phone, password, role) VALUES (?, ?, ?, ?, 'customer')");
$stmt->execute([$name, $lower, $phone, $hash]);
$userId = $pdo->lastInsertId();

$token = create_user_token($userId);
json([
    "message" => "Account created.",
    "token" => $token,
    "user" => ["id" => (int) $userId, "name" => $name, "email" => $lower, "phone" => $phone, "role" => "customer"],
], 201);
?>