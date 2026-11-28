/* Layer Komunikasi Fetch ke Backend PHP XAMPP (../api/*.php) */
import { API_BASE_URL, FALLBACK_DATA } from '../config/constants.js';

export async function fetchDashboardData() {
  try {
    const res = await fetch(`${API_BASE_URL}/dashboard.php`);
    if (!res.ok) throw new Error('MySQL belum di-import');
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    return { ...data, online: true };
  } catch {
    return {
      nodes: structuredClone(FALLBACK_DATA.nodes),
      tickets: structuredClone(FALLBACK_DATA.tickets),
      online: false
    };
  }
}

export async function fetchNodeSeries(nodeId, isOnline) {
  if (isOnline) {
    const res = await fetch(`${API_BASE_URL}/series.php?node_id=${encodeURIComponent(nodeId)}`);
    return await res.json();
  }
  const node = FALLBACK_DATA.nodes.find(n => n.node_id === nodeId);
  return { node, readings: FALLBACK_DATA.series[nodeId] || [] };
}

export async function patchTicketStatus(ticketId, payload, isOnline) {
  if (isOnline) {
    await fetch(`${API_BASE_URL}/tickets.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ticket_id: ticketId, ...payload })
    });
  }
}

export async function postTelemetrySimulation(payload, isOnline) {
  if (isOnline) {
    await fetch(`${API_BASE_URL}/telemetry.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  }
}
