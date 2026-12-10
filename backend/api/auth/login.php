<?php
// backend/api/auth/login.php
require_once __DIR__ . "/../../includes/helpers.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") json(["error" => "Method not allowed."], 405);
$data = body();
$email = trim($data["email"] ?? "");
$password = $data["password"] ?? "";

if ($email === "" || $password === "") {
    json(["message" => "Please enter email and password."], 400);
}

$lower = strtolower($email);
$stmt = $pdo->prepare("SELECT id, name, email, phone, password, role FROM users WHERE email = ?");
$stmt->execute([$lower]);
$user = $stmt->fetch();
if (!$user || !password_verify($password, $user["password"])) {
    json(["message" => "Invalid email or password."], 401);
}

$token = create_user_token($user["id"]);
json([
    "message" => "Login successful.",
    "token" => $token,
    "user" => ["id" => (int) $user["id"], "name" => $user["name"], "email" => $user["email"], "phone" => $user["phone"], "role" => $user["role"]],
]);
?>