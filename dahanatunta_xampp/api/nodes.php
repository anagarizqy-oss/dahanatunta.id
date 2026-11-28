<?php
require_once __DIR__ . '/config/database.php';

$method = $_SERVER['REQUEST_METHOD'];$input = json_decode(file_get_contents("php://input"), true);

if ($method === 'POST') {
    $action =$input['action'] ?? 'create';

    if ($action === 'create') {
        $stmt =$pdo->prepare("INSERT INTO sensor_nodes (node_id, sector_name, node_role, latitude, longitude, litter_type, litter_thickness_cm, battery_pct, lora_rssi, status, last_seen) VALUES (?, ?, ?, ?, ?, ?, ?, 100, -75, 'NORMAL', 'Baru saja')");
        $stmt->execute([
            strtoupper(trim($input['node_id'])),
            $input['sector_name'],$input['node_role'] ?? 'PRIORITAS',
            (float)$input['latitude'],
            (float)$input['longitude'],$input['litter_type'],
            (float)$input['litter_thickness_cm']
        ]);

        $pdo->prepare("INSERT INTO sensor_readings (node_id, recorded_at, temp_30cm, temp_10cm, temp_interface, soil_moisture_pct, co_ppm) VALUES (?, '00 mnt', 29.0, 28.8, 28.5, 45.0, 4.0)")
            ->execute([strtoupper(trim($input['node_id']))]);

        echo json_encode(["status" => "created"]);
    } elseif ($action === 'delete') {
        $stmt =$pdo->prepare("DELETE FROM sensor_nodes WHERE node_id = ?");
        $stmt->execute([$input['node_id']]);
        echo json_encode(["status" => "deleted"]);
    } elseif ($action === 'reset_demo') {$pdo->exec("UPDATE sensor_nodes SET status = 'WASPADA_MODEL_A' WHERE node_id = 'DT-02'");
        $pdo->exec("DELETE FROM sensor_readings WHERE node_id = 'DT-02' AND reading_id > 8");
        $pdo->exec("UPDATE verification_tickets SET priority_level = 'SEDANG', model_b_prob = NULL, ticket_status = 'MENUNGGU_KONFIRMASI' WHERE node_id = 'DT-02'");
        echo json_encode(["status" => "reset_ok"]);
    }
}
?>