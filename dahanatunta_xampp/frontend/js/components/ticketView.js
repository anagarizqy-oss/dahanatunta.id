export function renderTicketsList(tickets, onAcknowledgeCallback) {
  const list = document.getElementById('ticket-list');
  const selectTicket = document.getElementById('patrol-ticket-select');
  list.innerHTML = '';
  selectTicket.innerHTML = '';

  const pendingCount = tickets.filter(t => t.ticket_status === 'MENUNGGU_KONFIRMASI').length;
  const badge = document.getElementById('nav-ticket-badge');
  badge.textContent = pendingCount;
  badge.classList.toggle('hidden', pendingCount === 0);

  tickets.forEach(t => {
    const isHigh = t.priority_level === 'TINGGI';
    const probText = t.model_b_prob !== null && t.model_b_prob !== undefined
      ? `Peluang Flaming < 60 mnt: <strong>${Math.round(t.model_b_prob * 100)}%</strong>`
      : `Estimasi Model B: <em>Belum tersedia</em>`;

    const card = document.createElement('div');
    card.className = 'ticket-box';
    card.innerHTML = `
      <div class="ticket-head">
        <strong>${t.ticket_id} • Titik ${t.node_id}</strong>
        <span class="status-pill ${isHigh ? 'pill-danger' : 'pill-warn'}">PRIORITAS ${t.priority_level}</span>
      </div>
      <div class="ticket-desc">
        <div style="margin-bottom:4px; color:#f8fafc">Model A (Bara): <strong>${Math.round(t.model_a_score * 100)}%</strong> • ${probText}</div>
        ${t.trigger_reason}
      </div>
      <div class="ticket-bar">
        <span class="muted-small">Status: <strong>${t.ticket_status.replaceAll('_', ' ')}</strong></span>
        <button class="btn-primary" ${t.ticket_status !== 'MENUNGGU_KONFIRMASI' ? 'disabled' : ''}>
          ${t.ticket_status === 'MENUNGGU_KONFIRMASI' ? 'Tugaskan Regu' : 'Regu Terkirim'}
        </button>
      </div>
    `;
    const btn = card.querySelector('button');
    if (t.ticket_status === 'MENUNGGU_KONFIRMASI') {
      btn.addEventListener('click', () => onAcknowledgeCallback(t.ticket_id));
    }
    list.appendChild(card);

    const opt = document.createElement('option');
    opt.value = t.ticket_id;
    opt.textContent = `${t.ticket_id} (${t.node_id} — ${t.assigned_squad})`;
    selectTicket.appendChild(opt);
  });
}

export function renderDiagnosticsTable(nodes) {
  const tbody = document.getElementById('diag-tbody');
  tbody.innerHTML = '';
  nodes.forEach(n => {
    const isFault = n.status === 'GANGGUAN';
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${n.node_id}</strong></td>
      <td>${n.sector_name}</td>
      <td>${n.node_role}</td>
      <td>${n.battery_pct}%</td>
      <td>${n.lora_rssi} dBm</td>
      <td>${n.last_seen}</td>
      <td><span class="status-pill ${isFault ? 'pill-danger' : 'pill-ok'}">${isFault ? 'Anomali / Stuck' : 'Valid & Sinkron'}</span></td>
    `;
    tbody.appendChild(tr);
  });
}