<?php
// backend/includes/helpers.php
// Allow the React dev server (port 3000) to call these APIs.
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=utf-8");
if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}
require_once __DIR__ . "/../config/db.php";

function json($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_SLASHES);
    exit;
}

function body() {
    $raw = file_get_contents("php://input");
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

function decode_product_specifications(&$product) {
    $raw = $product["specifications"] ?? null;
    if ($raw === null || $raw === "") {
        $product["specifications"] = new stdClass();
        return;
    }

    $specifications = json_decode($raw);
    if (!is_object($specifications)) {
        error_log("Invalid product specifications JSON for product " . ($product["id"] ?? "unknown"));
        $specifications = new stdClass();
    }
    $product["specifications"] = $specifications;
}

function create_user_token($userId) {
    global $pdo;
    $token = rtrim(strtr(base64_encode(random_bytes(32)), '+/', '-_'), '=');
    $stmt = $pdo->prepare(
        "INSERT INTO user_sessions (user_id, token_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 30 DAY))"
    );
    $stmt->execute([(int) $userId, hash("sha256", $token)]);
    return $token;
}

function require_admin() {
    global $pdo;
    $header = $_SERVER["HTTP_AUTHORIZATION"] ?? $_SERVER["REDIRECT_HTTP_AUTHORIZATION"] ?? "";
    if ($header === "" && function_exists("getallheaders")) {
        foreach (getallheaders() as $name => $value) {
            if (strcasecmp($name, "Authorization") === 0) {
                $header = $value;
                break;
            }
        }
    }
    if (!preg_match('/^Bearer\s+([A-Za-z0-9_-]+)$/', $header, $matches)) {
        json(["message" => "Administrator login required."], 401);
    }

    $stmt = $pdo->prepare(
        "SELECT u.id, u.name, u.email, u.role
         FROM user_sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = ? AND s.expires_at > NOW()
         LIMIT 1"
    );
    $stmt->execute([hash("sha256", $matches[1])]);
    $user = $stmt->fetch();
    if (!$user || $user["role"] !== "admin") {
        json(["message" => "Administrator access required."], 403);
    }
    return $user;
}
?>