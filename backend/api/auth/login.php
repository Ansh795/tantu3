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
$stmt = $pdo->prepare("SELECT id, name, email, password FROM users WHERE email = ?");
$stmt->execute([$lower]);
$user = $stmt->fetch();
if (!$user || !password_verify($password, $user["password"])) {
    json(["message" => "Invalid email or password."], 401);
}

$token = base64_encode(json_encode(["id" => $user["id"], "email" => $user["email"], "name" => $user["name"]]));
json(["message" => "Login successful.", "token" => $token, "user" => ["name" => $user["name"], "email" => $user["email"]]]);
?>