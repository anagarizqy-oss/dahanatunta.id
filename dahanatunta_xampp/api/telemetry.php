<?php
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/services/ml_evaluator.php';

$input = json_decode(file_get_contents("php://input"), true);
if (!$input || !isset($input['node_id'])) {
    http_response_code(400);
    echo json_encode(["error" => "Payload JSON tidak valid"]);
    exit;
}

$node_id = $input['node_id'];
$t30 = (float)$input['temp_30cm'];
$t10 = (float)$input['temp_10cm'];
$tint = (float)$input['temp_interface'];
$moisture = (float)$input['soil_moisture_pct'];
$co = (float)$input['co_ppm'];
$is_late = !empty($input['is_late_packet']) ? 1 : 0;
$recorded_at = date("H:i");

$eval = evaluate_telemetry($t30, $t10, $tint, $moisture, $is_late);

$ins = $pdo->prepare("INSERT INTO sensor_readings (node_id, recorded_at, temp_30cm, temp_10cm, temp_interface, soil_moisture_pct, co_ppm, is_late_packet, quality_flag) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
$ins->execute([$node_id, $recorded_at, $t30, $t10, $tint, $moisture, $co, $is_late, $eval['quality_flag']]);

$updNode = $pdo->prepare("UPDATE sensor_nodes SET status = ?, last_seen = 'Baru saja' WHERE node_id = ?");
$updNode->execute([$eval['node_status'], $node_id]);

if ($eval['node_status'] === 'PRIORITAS_MODEL_B') {
    $updTicket = $pdo->prepare("UPDATE verification_tickets SET priority_level = ?, model_b_prob = ?, trigger_reason = ? WHERE node_id = ?");
    $updTicket->execute([
        $eval['priority_level'],
        $eval['model_b_prob'],
        "PEMBARUAN MODEL B: Suhu antarmuka menembus {$tint}°C dengan kadar air {$moisture}%. Peluang penyalaan serasah 74% dalam 60 menit!",
        $node_id
    ]);
}

echo json_encode([
    "status" => "ok",
    "evaluation" => $eval
]);
?>
