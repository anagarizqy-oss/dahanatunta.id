<?php
require_once __DIR__ . '/config/database.php';

$nodesStmt = $pdo->query("SELECT * FROM sensor_nodes ORDER BY node_id ASC");
$nodes = $nodesStmt->fetchAll();

$ticketsStmt = $pdo->query("SELECT * FROM verification_tickets ORDER BY priority_level DESC");
$tickets = $ticketsStmt->fetchAll();

foreach ($tickets as &$t) {
    $t['model_a_score'] = (float)$t['model_a_score'];
    $t['model_b_prob'] = $t['model_b_prob'] !== null ? (float)$t['model_b_prob'] : null;
}

echo json_encode([
    "nodes" => $nodes,
    "tickets" => $tickets
]);
?>
