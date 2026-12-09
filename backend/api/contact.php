<?php
// backend/api/contact.php
require_once __DIR__ . "/../includes/helpers.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    json(["error" => "Method not allowed."], 405);
}

$data = body();
$name = trim($data["name"] ?? "");
$email = trim($data["email"] ?? "");
$phone = trim($data["phone"] ?? "");
$service = trim($data["service"] ?? "");
$message = trim($data["message"] ?? "");

if ($name === "" || $email === "" || $phone === "" || $service === "" || $message === "") {
    json(["message" => "Please fill in all required fields."], 400);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    json(["message" => "Please enter a valid email address."], 400);
}

$stmt = $pdo->prepare("INSERT INTO contact_messages (name, email, phone, service, message) VALUES (?, ?, ?, ?, ?)");
$stmt->execute([$name, $email, $phone, $service, $message]);
json(["message" => "Thank you! Your enquiry has been saved successfully.", "id" => $pdo->lastInsertId()], 201);
?>