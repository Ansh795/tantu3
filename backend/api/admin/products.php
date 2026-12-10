<?php
require_once __DIR__ . "/../../includes/helpers.php";

require_admin();

function product_image_records($pdo, $productId) {
    $stmt = $pdo->prepare(
        "SELECT image_path, variant_color, is_primary
         FROM product_images WHERE product_id = ? ORDER BY is_primary DESC, id ASC"
    );
    $stmt->execute([$productId]);
    return $stmt->fetchAll();
}

function product_image_paths($pdo, $productId) {
    return array_column(product_image_records($pdo, $productId), "image_path");
}

function remove_product_image_file($imagePath) {
    if (!preg_match('/^\/uploads\/products\/[a-f0-9]{32}\.(jpg|png|webp)$/', $imagePath)) {
        return;
    }
    $filePath = __DIR__ . "/../../" . ltrim($imagePath, "/");
    if (is_file($filePath) && !unlink($filePath)) {
        error_log("Unable to remove product image: " . $filePath);
    }
}

function save_product_uploads() {
    if (!isset($_FILES["images"])) {
        return [];
    }

    $files = $_FILES["images"];
    if (!is_array($files["name"])) {
        json(["message" => "Select product images using the image upload field."], 400);
    }
    $saved = [];
    $uploadDirectory = __DIR__ . "/../../uploads/products";
    if (!is_dir($uploadDirectory) && !mkdir($uploadDirectory, 0755, true)) {
        json(["message" => "Could not create the product image folder."], 500);
    }

    $mimeExtensions = [
        "image/jpeg" => "jpg",
        "image/png" => "png",
        "image/webp" => "webp",
    ];
    $fileInfo = new finfo(FILEINFO_MIME_TYPE);
    $validUploads = [];
    foreach ($files["name"] as $index => $originalName) {
        $error = $files["error"][$index];
        if ($error === UPLOAD_ERR_NO_FILE) {
            continue;
        }
        if ($error !== UPLOAD_ERR_OK || $files["size"][$index] > 5 * 1024 * 1024) {
            json(["message" => "Each image must be a valid upload no larger than 5 MB."], 400);
        }

        $mime = $fileInfo->file($files["tmp_name"][$index]);
        if (!isset($mimeExtensions[$mime])) {
            json(["message" => "Only JPG, PNG, and WebP product images are supported."], 400);
        }

        $validUploads[] = [
            "temporary_path" => $files["tmp_name"][$index],
            "extension" => $mimeExtensions[$mime],
        ];
    }

    foreach ($validUploads as $upload) {
        $filename = bin2hex(random_bytes(16)) . "." . $upload["extension"];
        $destination = $uploadDirectory . "/" . $filename;
        if (!move_uploaded_file($upload["temporary_path"], $destination)) {
            foreach ($saved as $imagePath) {
                remove_product_image_file($imagePath);
            }
            json(["message" => "Could not save an uploaded product image."], 500);
        }
        $saved[] = "/uploads/products/" . $filename;
    }
    return $saved;
}

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    $stmt = $pdo->query(
        "SELECT p.*, c.name AS category, c.slug AS category_slug
         FROM products p JOIN categories c ON c.id = p.category_id
         ORDER BY p.updated_at DESC, p.id DESC"
    );
    $products = $stmt->fetchAll();
    foreach ($products as &$product) {
        decode_product_specifications($product);
        $imageRecords = product_image_records($pdo, $product["id"]);
        $product["images"] = array_column($imageRecords, "image_path");
        $product["image_colors"] = [];
        foreach ($imageRecords as $imageRecord) {
            if (!empty($imageRecord["variant_color"])) {
                $product["image_colors"][$imageRecord["image_path"]] = $imageRecord["variant_color"];
            }
        }
        $product["image"] = $product["images"][0] ?? null;
    }
    json(["products" => $products]);
}

if ($_SERVER["REQUEST_METHOD"] === "DELETE") {
    $data = body();
    $id = (int) ($data["id"] ?? 0);
    if ($id < 1) {
        json(["message" => "A valid product ID is required."], 400);
    }

    $orderStmt = $pdo->prepare("SELECT COUNT(*) FROM order_items WHERE product_id = ?");
    $orderStmt->execute([$id]);
    if ((int) $orderStmt->fetchColumn() > 0) {
        json(["message" => "This product is part of an order and cannot be deleted. Set its availability to Out of Stock instead."], 409);
    }

    $images = product_image_paths($pdo, $id);
    $stmt = $pdo->prepare("DELETE FROM products WHERE id = ?");
    $stmt->execute([$id]);
    if ($stmt->rowCount() === 0) {
        json(["message" => "Product not found."], 404);
    }
    foreach ($images as $imagePath) {
        remove_product_image_file($imagePath);
    }
    json(["message" => "Product deleted."]);
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    json(["message" => "Method not allowed."], 405);
}

$id = (int) ($_POST["id"] ?? 0);
$name = trim($_POST["name"] ?? "");
$description = trim($_POST["description"] ?? "");
$categoryId = (int) ($_POST["category_id"] ?? 0);
$price = $_POST["price"] ?? "";
$fabric = trim($_POST["fabric"] ?? "");
$sizes = trim($_POST["sizes"] ?? "");
$submittedColors = explode(",", trim($_POST["colors"] ?? ""));
$declaredColors = [];
$seenColors = [];
foreach ($submittedColors as $submittedColor) {
    $submittedColor = trim($submittedColor);
    $normalizedColor = strtolower($submittedColor);
    if ($submittedColor !== "" && !isset($seenColors[$normalizedColor])) {
        $declaredColors[] = $submittedColor;
        $seenColors[$normalizedColor] = true;
    }
}
$colors = implode(",", $declaredColors);
$availability = trim($_POST["availability"] ?? "In Stock");
$specificationsJson = $_POST["specifications"] ?? '{"isSuggested":true}';
$specifications = json_decode($specificationsJson, true);
if (json_last_error() !== JSON_ERROR_NONE || !is_object(json_decode($specificationsJson))) {
    json(["message" => "Product specifications must be valid JSON."], 400);
}
$specifications = is_array($specifications) ? $specifications : [];
$specificationFields = [
    "materialDetails",
    "buttonsHardware",
    "necklineClosure",
    "liningConstruction",
    "fitDimensions",
    "craftsmanship",
    "careInstructions",
];
$normalizedSpecifications = [];
foreach ($specificationFields as $field) {
    $value = $specifications[$field] ?? "";
    if (!is_string($value) || strlen($value) > 3000) {
        json(["message" => "Each product specification must be text no longer than 3,000 characters."], 400);
    }
    $normalizedSpecifications[$field] = trim($value);
}
$colourwayDetails = $specifications["colourwayDetails"] ?? [];
if (!is_array($colourwayDetails)) {
    json(["message" => "Colourway details must be a colour-to-description map."], 400);
}
$normalizedColourwayDetails = [];
foreach ($colourwayDetails as $color => $detail) {
    if (!is_string($color) || !in_array($color, $declaredColors, true) || !is_string($detail) || strlen($detail) > 1000) {
        json(["message" => "Each colourway note must match a listed colour and be under 1,000 characters."], 400);
    }
    $normalizedColourwayDetails[$color] = trim($detail);
}
$isSuggested = $specifications["isSuggested"] ?? true;
if (!is_bool($isSuggested)) {
    json(["message" => "The specification confirmation status is invalid."], 400);
}
$normalizedSpecifications["colourwayDetails"] = $normalizedColourwayDetails;
$normalizedSpecifications["isSuggested"] = $isSuggested;
$specificationsJson = json_encode($normalizedSpecifications, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
if ($specificationsJson === false) {
    json(["message" => "Product specifications could not be encoded."], 400);
}

if ($name === "" || $description === "" || $categoryId < 1 || !is_numeric($price) || (float) $price < 0 || $availability === "") {
    json(["message" => "Enter a name, description, category, valid price, and availability."], 400);
}

$categoryStmt = $pdo->prepare("SELECT id FROM categories WHERE id = ?");
$categoryStmt->execute([$categoryId]);
if (!$categoryStmt->fetch()) {
    json(["message" => "Choose a valid product category."], 400);
}

$existingImages = [];
$existingImageColors = [];
if ($id > 0) {
    $existingImageRecords = product_image_records($pdo, $id);
    $existingImages = array_column($existingImageRecords, "image_path");
    foreach ($existingImageRecords as $imageRecord) {
        if (!empty($imageRecord["variant_color"])) {
            $existingImageColors[$imageRecord["image_path"]] = $imageRecord["variant_color"];
        }
    }
    if (!$existingImages) {
        $productStmt = $pdo->prepare("SELECT id FROM products WHERE id = ?");
        $productStmt->execute([$id]);
        if (!$productStmt->fetch()) {
            json(["message" => "Product not found."], 404);
        }
    }
}

$requestedImages = json_decode($_POST["existing_images"] ?? "[]", true);
if (!is_array($requestedImages)) {
    json(["message" => "The selected product images are invalid."], 400);
}
$requestedImageColors = json_decode($_POST["image_colors"] ?? "null", true);
if (!isset($_POST["image_colors"])) {
    $requestedImageColors = $existingImageColors;
}
if (!is_array($requestedImageColors)) {
    json(["message" => "The product colour-photo assignments are invalid."], 400);
}
foreach ($requestedImageColors as $assignedColor) {
    if (!is_string($assignedColor)) {
        json(["message" => "The product colour-photo assignments are invalid."], 400);
    }
}
$retainedImages = $id > 0
    ? array_values(array_intersect($existingImages, $requestedImages))
    : [];
$newImages = save_product_uploads();
$images = array_values(array_merge($retainedImages, $newImages));

if (count($images) > 5) {
    foreach ($newImages as $imagePath) {
        remove_product_image_file($imagePath);
    }
    json(["message" => "A product can have up to five images."], 400);
}
if (!$images) {
    json(["message" => "Add at least one product image."], 400);
}

$colorLookup = [];
foreach ($declaredColors as $declaredColor) {
    $colorLookup[strtolower($declaredColor)] = $declaredColor;
}
$imageColorByPath = [];
$assignedColors = [];
foreach ($retainedImages as $imagePath) {
    $sourceKey = $imagePath;
    $color = trim((string) ($requestedImageColors[$sourceKey] ?? ""));
    if ($color === "") {
        continue;
    }
    $normalizedColor = strtolower($color);
    if (!isset($colorLookup[$normalizedColor])) {
        foreach ($newImages as $savedPath) {
            remove_product_image_file($savedPath);
        }
        json(["message" => "Assign photos only to colours listed for this product."], 400);
    }
    $canonicalColor = $colorLookup[$normalizedColor];
    if (isset($assignedColors[$normalizedColor])) {
        foreach ($newImages as $savedPath) {
            remove_product_image_file($savedPath);
        }
        json(["message" => "Assign no more than one photo to each colour."], 400);
    }
    $imageColorByPath[$imagePath] = $canonicalColor;
    $assignedColors[$normalizedColor] = true;
}
foreach ($newImages as $newIndex => $imagePath) {
    $sourceKey = "new:" . $newIndex;
    $color = trim((string) ($requestedImageColors[$sourceKey] ?? ""));
    if ($color === "") {
        continue;
    }
    $normalizedColor = strtolower($color);
    if (!isset($colorLookup[$normalizedColor])) {
        foreach ($newImages as $savedPath) {
            remove_product_image_file($savedPath);
        }
        json(["message" => "Assign photos only to colours listed for this product."], 400);
    }
    if (isset($assignedColors[$normalizedColor])) {
        foreach ($newImages as $savedPath) {
            remove_product_image_file($savedPath);
        }
        json(["message" => "Assign no more than one photo to each colour."], 400);
    }
    $imageColorByPath[$imagePath] = $colorLookup[$normalizedColor];
    $assignedColors[$normalizedColor] = true;
}

$primaryImage = $_POST["primary_image"] ?? "";
if (strpos($primaryImage, "new:") === 0) {
    $newIndex = (int) substr($primaryImage, 4);
    $primaryImage = $newImages[$newIndex] ?? "";
}
if (!in_array($primaryImage, $images, true)) {
    $primaryImage = $images[0];
}

try {
    $pdo->beginTransaction();
    if ($id > 0) {
        $stmt = $pdo->prepare(
            "UPDATE products SET category_id = ?, name = ?, description = ?, price = ?, fabric = ?, sizes = ?, colors = ?, specifications = ?, availability = ? WHERE id = ?"
        );
        $stmt->execute([$categoryId, $name, $description, $price, $fabric, $sizes, $colors, $specificationsJson, $availability, $id]);
        $pdo->prepare("DELETE FROM product_images WHERE product_id = ?")->execute([$id]);
        $productId = $id;
    } else {
        $stmt = $pdo->prepare(
            "INSERT INTO products (category_id, name, description, price, fabric, sizes, colors, specifications, availability) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
        );
        $stmt->execute([$categoryId, $name, $description, $price, $fabric, $sizes, $colors, $specificationsJson, $availability]);
        $productId = (int) $pdo->lastInsertId();
    }

    $imageStmt = $pdo->prepare(
        "INSERT INTO product_images (product_id, image_path, is_primary, variant_color) VALUES (?, ?, ?, ?)"
    );
    foreach ($images as $imagePath) {
        $imageStmt->execute([
            $productId,
            $imagePath,
            $imagePath === $primaryImage ? 1 : 0,
            $imageColorByPath[$imagePath] ?? null,
        ]);
    }
    $pdo->commit();

    foreach (array_diff($existingImages, $retainedImages) as $imagePath) {
        remove_product_image_file($imagePath);
    }
    json(["message" => $id > 0 ? "Product updated." : "Product created.", "id" => $productId], $id > 0 ? 200 : 201);
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log("Product save failed: " . $e->getMessage());
    foreach ($newImages as $imagePath) {
        remove_product_image_file($imagePath);
    }
    json(["message" => "Could not save the product. Check the database and product fields."], 500);
}
?>
