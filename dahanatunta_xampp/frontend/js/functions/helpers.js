export function getStatusMeta(status) {
  const map = {
    PRIORITAS_MODEL_B: { label: 'Prioritas Flaming', pillClass: 'pill-danger' },
    WASPADA_MODEL_A:   { label: 'Indikasi Bara', pillClass: 'pill-warn' },
    GANGGUAN:          { label: 'Gangguan Sensor', pillClass: 'pill-muted' },
    NORMAL:            { label: 'Normal / Aman', pillClass: 'pill-ok' }
  };
  return map[status] || map.NORMAL;
}

export function calculateKpiCounts(nodes) {
  return {
    activeCount: nodes.filter(n => n.status !== 'GANGGUAN').length,
    totalCount: nodes.length,
    modelACount: nodes.filter(n => n.status === 'WASPADA_MODEL_A' || n.status === 'PRIORITAS_MODEL_B').length,
    modelBCount: nodes.filter(n => n.status === 'PRIORITAS_MODEL_B').length
  };
}

export function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 3200);
}