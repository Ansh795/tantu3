<?php
// backend/api/products.php
// Supports: ?id=5  (single product), ?category=3  (by category), ?search=text
require_once __DIR__ . "/../includes/helpers.php";

// Helper to attach images to a product row
function attachImages($pdo, &$product) {
    decode_product_specifications($product);
    $stmt = $pdo->prepare(
        "SELECT image_path, variant_color, is_primary, view
         FROM product_images WHERE product_id = ? ORDER BY is_primary DESC, id ASC"
    );
    $stmt->execute([$product["id"]]);
    $imgs = $stmt->fetchAll();
    $product["images"] = array_column($imgs, "image_path");
    $product["image_entries"] = [];
    foreach ($imgs as $image) {
        $product["image_entries"][] = [
            "image_path" => $image["image_path"],
            "is_primary" => !empty($image["is_primary"]) ? 1 : 0,
            "variant_color" => !empty($image["variant_color"]) ? $image["variant_color"] : null,
            "view" => !empty($image["view"]) ? $image["view"] : null,
        ];
        if (!empty($image["variant_color"])) {
            $product["color_images"][$image["variant_color"]] = $image["image_path"];
        }
    }
    if (empty($product["images"]) && !empty($product["image_path"])) {
        // fallback: not stored; keep primary from products table if present
    }
    $product["image"] = $product["images"][0] ?? null;
}

if (isset($_GET["id"])) {
    $id = (int) $_GET["id"];
    $stmt = $pdo->prepare("SELECT p.*, c.name AS category_name, c.slug AS category_slug FROM products p JOIN categories c ON p.category_id = c.id WHERE p.id = ? AND IFNULL(p.stock, 0) > 0");
    $stmt->execute([$id]);
    $product = $stmt->fetch();
    if (!$product) {
        json(["error" => "Product not found."], 404);
    }
    $product["category"] = $product["category_name"];
    attachImages($pdo, $product);
    json($product);
}

// Build query. Customers see only active pieces that are in stock.
$where = ["p.is_active = 1", "IFNULL(p.stock, 0) > 0"];
$params = [];
if (isset($_GET["category"])) {
    $where[] = "p.category_id = ?";
    $params[] = (int) $_GET["category"];
}
if (isset($_GET["search"]) && trim($_GET["search"]) !== "") {
    $where[] = "(p.name LIKE ? OR p.description LIKE ?)";
    $s = "%" . trim($_GET["search"]) . "%";
    $params[] = $s;
    $params[] = $s;
}
$sql = "SELECT p.*, c.name AS category_name, c.slug AS category_slug FROM products p JOIN categories c ON p.category_id = c.id";
if ($where) $sql .= " WHERE " . implode(" AND ", $where);
$sql .= " ORDER BY p.id";

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$products = $stmt->fetchAll();
foreach ($products as &$p) {
    $p["category"] = $p["category_name"];
    attachImages($pdo, $p);
}
json($products);
?>