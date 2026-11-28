<?php
require_once __DIR__ . '/config/database.php';

$node_id = $_GET['node_id'] ?? 'DT-01';

$nodeStmt = $pdo->prepare("SELECT * FROM sensor_nodes WHERE node_id = ?");
$nodeStmt->execute([$node_id]);
$node = $nodeStmt->fetch();

if (!$node) {
    http_response_code(404);
    echo json_encode(["error" => "Node tidak ditemukan"]);
    exit;
}

$readStmt = $pdo->prepare("SELECT * FROM sensor_readings WHERE node_id = ? ORDER BY reading_id ASC");
$readStmt->execute([$node_id]);
$readings = $readStmt->fetchAll();

foreach ($readings as &$r) {
    $r['temp_30cm'] = (float)$r['temp_30cm'];
    $r['temp_10cm'] = (float)$r['temp_10cm'];
    $r['temp_interface'] = (float)$r['temp_interface'];
    $r['soil_moisture_pct'] = (float)$r['soil_moisture_pct'];
    $r['co_ppm'] = (float)$r['co_ppm'];
}

echo json_encode([
    "node" => $node,
    "readings" => $readings
]);
?>
