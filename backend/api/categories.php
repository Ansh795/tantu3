<?php
// backend/api/categories.php
require_once __DIR__ . "/../includes/helpers.php";

$stmt = $pdo->query("SELECT id, name, slug FROM categories ORDER BY id");
json($stmt->fetchAll());
?>