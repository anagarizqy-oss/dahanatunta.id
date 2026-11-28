<?php
// Evaluasi Kualitas Data & Logika Deteksi Model A (Smouldering) & Model B (Transisi Flaming)
function evaluate_telemetry($t30, $t10, $tint, $moisture, $is_late) {
    $quality_flag = $is_late ? "LATE_ARRIVAL" : "VALID";
    if ($t30 < -10 || $t30 > 500) {
        $quality_flag = "OUT_OF_RANGE";
    }

    $node_status = "NORMAL";
    $model_b_prob = null;
    $priority = "RENDAH";

    if ($t30 >= 50.0 && $t10 >= 38.0) {
        $node_status = "WASPADA_MODEL_A";
        $priority = "SEDANG";
    }

    if ($tint >= 42.0 && $moisture <= 22.0) {
        $node_status = "PRIORITAS_MODEL_B";
        $model_b_prob = 0.74;
        $priority = "TINGGI";
    }

    return [
        "quality_flag" => $quality_flag,
        "node_status" => $node_status,
        "model_b_prob" => $model_b_prob,
        "priority_level" => $priority
    ];
}
?>
