<?php
// backend/api/orders.php
// POST {name, email, phone, address, total, items:[{product_id,size,color,quantity,price}]}
require_once __DIR__ . "/../includes/helpers.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    json(["error" => "Method not allowed."], 405);
}
$data = body();
$name = trim($data["name"] ?? "");
$email = trim($data["email"] ?? "");
$phone = trim($data["phone"] ?? "");
$address = trim($data["address"] ?? "");
$total = (float) ($data["total"] ?? 0);
$items = $data["items"] ?? [];

if ($name === "" || $email === "" || empty($items)) {
    json(["message" => "Missing required order details."], 400);
}

try {
    $pdo->beginTransaction();
    $stmt = $pdo->prepare("INSERT INTO orders (name, email, phone, address, total) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$name, $email, $phone, $address, $total]);
    $orderId = $pdo->lastInsertId();
    $itemStmt = $pdo->prepare("INSERT INTO order_items (order_id, product_id, size, color, quantity, price) VALUES (?, ?, ?, ?, ?, ?)");
    foreach ($items as $it) {
        $itemStmt->execute([
            $orderId,
            (int) $it["product_id"],
            $it["size"] ?? null,
            $it["color"] ?? null,
            (int) $it["quantity"],
            (float) $it["price"],
        ]);
    }
    $pdo->commit();
    json(["message" => "Order placed successfully.", "order_id" => $orderId], 201);
} catch (Exception $e) {
    $pdo->rollBack();
    json(["message" => "Failed to place order.", "error" => $e->getMessage()], 500);
}
?>