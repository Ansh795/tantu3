<?php
// backend/api/testimonials.php
require_once __DIR__ . "/../includes/helpers.php";
$stmt = $pdo->query("SELECT name, occasion, quote, rating FROM testimonials ORDER BY id");
json($stmt->fetchAll());
?>