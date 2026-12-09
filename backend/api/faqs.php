<?php
// backend/api/faqs.php
require_once __DIR__ . "/../includes/helpers.php";
$stmt = $pdo->query("SELECT question, answer FROM faqs ORDER BY sort_order, id");
json($stmt->fetchAll());
?>