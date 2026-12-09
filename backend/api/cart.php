<?php
// backend/api/cart.php
// GET  ?session_id=xxx  -> list cart items
// POST {session_id, product_id, size, color, quantity} -> add item
require_once __DIR__ . "/../includes/helpers.php";

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    $sid = $_GET["session_id"] ?? "";
    if ($sid === "") json(["error" => "session_id required"], 400);
    $stmt = $pdo->prepare("SELECT c.id, c.product_id, c.size, c.color, c.quantity, p.name, p.price, p.image_path AS image FROM cart c JOIN products p ON c.product_id = p.id WHERE c.session_id = ?");
    // image from product_images primary
    $stmt->execute([$sid]);
    $rows = $stmt->fetchAll();
    // attach primary image
    foreach ($rows as &$r) {
        $is = $pdo->prepare("SELECT image_path FROM product_images WHERE product_id = ? AND is_primary = 1 LIMIT 1");
        $is->execute([$r["product_id"]]);
        $img = $is->fetch();
        if ($img) $r["image"] = $img["image_path"];
    }
    json($rows);
}

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $data = body();
    $sid = $data["session_id"] ?? "";
    $pid = (int) ($data["product_id"] ?? 0);
    $size = $data["size"] ?? null;
    $color = $data["color"] ?? null;
    $qty = (int) ($data["quantity"] ?? 1);
    if ($sid === "" || $pid <= 0) json(["error" => "session_id and product_id required"], 400);
    if ($qty < 1) $qty = 1;
    $stmt = $pdo->prepare("INSERT INTO cart (session_id, product_id, size, color, quantity) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$sid, $pid, $size, $color, $qty]);
    json(["message" => "Added to cart.", "id" => $pdo->lastInsertId()], 201);
}

json(["error" => "Method not allowed."], 405);
?>