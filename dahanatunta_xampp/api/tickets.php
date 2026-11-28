<?php
require_once __DIR__ . '/config/database.php';

$input = json_decode(file_get_contents("php://input"), true);
$ticket_id = $input['ticket_id'] ?? null;
$ticket_status = $input['ticket_status'] ?? null;
$finding_status = $input['finding_status'] ?? null;
$field_notes = $input['field_notes'] ?? null;

if (!$ticket_id || !$ticket_status) {
    http_response_code(400);
    echo json_encode(["error" => "ticket_id dan ticket_status wajib diisi"]);
    exit;
}

$stmt = $pdo->prepare("UPDATE verification_tickets SET ticket_status = ?, finding_status = COALESCE(?, finding_status), field_notes = COALESCE(?, field_notes) WHERE ticket_id = ?");
$stmt->execute([$ticket_status, $finding_status, $field_notes, $ticket_id]);

echo json_encode([
    "status" => "updated",
    "ticket_id" => $ticket_id
]);
?>
