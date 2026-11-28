import { getStatusMeta } from '../functions/helpers.js';

export function renderNodeCards(nodes, selectedNodeId, onSelectCallback) {
  const container = document.getElementById('node-cards-list');
  container.innerHTML = '';

  nodes.forEach(node => {
    const meta = getStatusMeta(node.status);
    const card = document.createElement('div');
    card.className = `node-item-card ${node.node_id === selectedNodeId ? 'selected' : ''}`;
    card.innerHTML = `
      <div class="node-card-top">
        <span class="node-id-title">${node.node_id}</span>
        <span class="status-pill ${meta.pillClass}">${meta.label}</span>
      </div>
      <div class="node-sector-sub">${node.sector_name}</div>
      <div class="node-mini-meta">
        <span>Baterai ${node.battery_pct}%</span>
        <span>${node.last_seen}</span>
      </div>
    `;
    card.addEventListener('click', () => onSelectCallback(node.node_id));
    container.appendChild(card);
  });
}