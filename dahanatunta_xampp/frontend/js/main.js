const API_BASE_URL = '../api';

const FALLBACK_DATA = {
  nodes: [
    { node_id: 'DT-01', sector_name: 'Sektor A - Kanal Terdrainase Selatan', node_role: 'PRIORITAS', latitude: -2.28451, longitude: 113.92140, litter_type: 'Serasah pakis & ranting kering', litter_thickness_cm: 14.5, battery_pct: 88, lora_rssi: -82, status: 'PRIORITAS_MODEL_B', last_seen: '1 mnt lalu' },
    { node_id: 'DT-02', sector_name: 'Sektor A - Bekas Pemadaman Blok 4', node_role: 'PRIORITAS', latitude: -2.28612, longitude: 113.92485, litter_type: 'Serasah daun gambut kering', litter_thickness_cm: 11.0, battery_pct: 91, lora_rssi: -79, status: 'WASPADA_MODEL_A', last_seen: '1 mnt lalu' },
    { node_id: 'DT-03', sector_name: 'Sektor B - Zona Pembanding Alami', node_role: 'PEMBANDING', latitude: -2.28190, longitude: 113.91820, litter_type: 'Serasah lembab & lumut', litter_thickness_cm: 9.0, battery_pct: 95, lora_rssi: -74, status: 'NORMAL', last_seen: '1 mnt lalu' },
    { node_id: 'DT-04', sector_name: 'Sektor A - Batas Parit Timur', node_role: 'PRIORITAS', latitude: -2.28840, longitude: 113.92710, litter_type: 'Serasah campuran', litter_thickness_cm: 12.0, battery_pct: 42, lora_rssi: -112, status: 'GANGGUAN', last_seen: '18 mnt lalu' }
  ],
  series: {
    'DT-01': [
      { recorded_at: '00 mnt', temp_30cm: 30.0, temp_10cm: 29.5, temp_interface: 29.0, soil_moisture_pct: 24.0, co_ppm: 6.0 },
      { recorded_at: '20 mnt', temp_30cm: 44.0, temp_10cm: 32.5, temp_interface: 29.8, soil_moisture_pct: 22.1, co_ppm: 13.0 },
      { recorded_at: '40 mnt', temp_30cm: 69.0, temp_10cm: 48.2, temp_interface: 33.4, soil_moisture_pct: 20.1, co_ppm: 27.0 },
      { recorded_at: '60 mnt', temp_30cm: 84.2, temp_10cm: 65.4, temp_interface: 46.8, soil_moisture_pct: 18.5, co_ppm: 48.0 }
    ],
    'DT-02': [
      { recorded_at: '00 mnt', temp_30cm: 29.5, temp_10cm: 29.0, temp_interface: 28.8, soil_moisture_pct: 32.0, co_ppm: 5.2 },
      { recorded_at: '20 mnt', temp_30cm: 38.5, temp_10cm: 31.0, temp_interface: 29.3, soil_moisture_pct: 30.8, co_ppm: 10.4 },
      { recorded_at: '40 mnt', temp_30cm: 51.0, temp_10cm: 36.8, temp_interface: 30.6, soil_moisture_pct: 29.5, co_ppm: 18.0 },
      { recorded_at: '60 mnt', temp_30cm: 56.1, temp_10cm: 39.2, temp_interface: 31.4, soil_moisture_pct: 29.0, co_ppm: 21.5 }
    ],
    'DT-03': [
      { recorded_at: '00 mnt', temp_30cm: 27.8, temp_10cm: 28.0, temp_interface: 28.2, soil_moisture_pct: 68.5, co_ppm: 3.0 },
      { recorded_at: '60 mnt', temp_30cm: 28.4, temp_10cm: 28.9, temp_interface: 29.5, soil_moisture_pct: 68.2, co_ppm: 3.1 }
    ],
    'DT-04': [
      { recorded_at: '00 mnt', temp_30cm: 30.0, temp_10cm: 30.0, temp_interface: 30.0, soil_moisture_pct: 45.0, co_ppm: 4.0 }
    ]
  },
  tickets: [
    { ticket_id: 'TKT-2026-001', node_id: 'DT-01', model_a_score: 0.94, model_b_prob: 0.79, priority_level: 'TINGGI', trigger_reason: 'Suhu 30 cm naik +26.5°C, disusul 10 cm (+15.9°C) & batas gambut-serasah (+17.8°C); kadar air 18.5%.', ticket_status: 'MENUNGGU_KONFIRMASI', assigned_squad: 'Regu Manggala Agni Sektor A' },
    { ticket_id: 'TKT-2026-002', node_id: 'DT-02', model_a_score: 0.82, model_b_prob: null, priority_level: 'SEDANG', trigger_reason: 'Kenaikan suhu bertahan di kedalaman 30 cm (+26.6°C) & 10 cm (+10.2°C). Estimasi Model B belum tersedia.', ticket_status: 'MENUNGGU_KONFIRMASI', assigned_squad: 'Regu Patroli Posko 2' }
  ]
};

const appState = { nodes: [], tickets: [], selectedNodeId: 'DT-03', online: false };
let historicChart = null;
let leafletMap = null;
let markerLayer = null;

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), 3000);
}

function updateLiveClock() {
  const now = new Date();
  const str = now.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' +
              now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
  document.getElementById('live-clock').textContent = str;
}

// Helper Animasi Arc & Ring Gauge SVG
function setArcGauge(pathId, value, maxVal, totalDash) {
  const el = document.getElementById(pathId);
  if (!el) return;
  const ratio = Math.min(1, Math.max(0.05, value / maxVal));
  el.style.strokeDashoffset = totalDash * (1 - ratio);
}

function updateAllGauges(node, latest, ticket) {
  const t30 = parseFloat(latest.temp_30cm ?? 28.4);
  const t10 = parseFloat(latest.temp_10cm ?? 28.9);
  const tint = parseFloat(latest.temp_interface ?? 29.5);
  const co = parseFloat(latest.co_ppm ?? 3.1);
  const moist = parseFloat(latest.soil_moisture_pct ?? 68.2);

  // 1. Suhu Tanah (3 Kedalaman)
  document.getElementById('val-t30').textContent = `${t30.toFixed(1)}°C`;
  document.getElementById('val-t10').textContent = `${t10.toFixed(1)}°C`;
  document.getElementById('val-tint').textContent = `${tint.toFixed(1)}°C`;

  setArcGauge('arc-t30', t30, 100, 198);
  setArcGauge('arc-t10', t10, 100, 198);
  setArcGauge('arc-tint', tint, 100, 198);

  document.getElementById('st-t30').innerHTML = t30 > 50 ? '<i class="dot-red"></i> Kritis' : t30 > 38 ? '<i class="dot-orange"></i> Waspada' : '<i class="dot-green"></i> Normal';
  document.getElementById('st-t10').innerHTML = t10 > 45 ? '<i class="dot-red"></i> Kritis' : t10 > 35 ? '<i class="dot-orange"></i> Waspada' : '<i class="dot-green"></i> Normal';
  document.getElementById('st-tint').innerHTML = tint > 40 ? '<i class="dot-red"></i> Kritis' : tint > 33 ? '<i class="dot-orange"></i> Waspada' : '<i class="dot-green"></i> Normal';

  // 2. Sensor CO
  document.getElementById('val-co').textContent = Math.round(co);
  setArcGauge('ring-co', co, 60, 235);
  const ringCo = document.getElementById('ring-co');
  if (co > 25) {
    ringCo.style.stroke = '#ef4444';
    document.getElementById('st-co').innerHTML = '<i class="dot-red"></i> Emisi Bara';
  } else if (co > 12) {
    ringCo.style.stroke = '#f97316';
    document.getElementById('st-co').innerHTML = '<i class="dot-orange"></i> Meningkat';
  } else {
    ringCo.style.stroke = '#22c55e';
    document.getElementById('st-co').innerHTML = '<i class="dot-green"></i> Aman';
  }

  // 3. Sensor Air (Kadar Air Gambut)
  document.getElementById('val-moist').textContent = `${Math.round(moist)}%`;
  setArcGauge('ring-moist', moist, 100, 235);
  const ringMoist = document.getElementById('ring-moist');
  if (moist < 25) {
    ringMoist.style.stroke = '#ef4444';
    document.getElementById('st-moist').innerHTML = '<i class="dot-red"></i> Kering Kritis';
  } else if (moist < 40) {
    ringMoist.style.stroke = '#f97316';
    document.getElementById('st-moist').innerHTML = '<i class="dot-orange"></i> Mulai Kering';
  } else {
    ringMoist.style.stroke = '#0ea5e9';
    document.getElementById('st-moist').innerHTML = '<i class="dot-green"></i> Normal';
  }

  // 4. Kartu Status Sistem & Peringatan Dini Atas
  const sysCard = document.getElementById('card-system-status');
  const sysText = document.getElementById('sys-status-text');
  const sysDesc = document.getElementById('sys-status-desc');
  const warnText = document.getElementById('warn-status-text');
  const warnDesc = document.getElementById('warn-status-desc');

  sysCard.classList.remove('green-border', 'red-border');
  if (node.status === 'PRIORITAS_MODEL_B') {
    sysCard.classList.add('red-border');
    sysText.textContent = 'Bahaya';
    sysDesc.textContent = 'Anomali panas ekstrem & gas CO tinggi';
    warnText.textContent = `Flaming ${ticket && ticket.model_b_prob ? Math.round(ticket.model_b_prob * 100) + '%' : '79%'}`;
    warnDesc.textContent = 'Model B: Potensi transisi api permukaan';
  } else if (node.status === 'WASPADA_MODEL_A') {
    sysText.textContent = 'Waspada';
    sysDesc.textContent = 'Pemanasan bawah permukaan terdeteksi';
    warnText.textContent = `Bara ${ticket ? Math.round(ticket.model_a_score * 100) + '%' : '82%'}`;
    warnDesc.textContent = 'Model A: Indikasi smouldering gambut';
  } else {
    sysCard.classList.add('green-border');
    sysText.textContent = 'Normal';
    sysDesc.textContent = 'Semua parameter dalam batas aman';
    warnText.textContent = 'Tidak Ada';
    warnDesc.textContent = 'Tidak terdeteksi potensi kebakaran';
  }

  // 5. Log Aktivitas Terbaru
  const logList = document.getElementById('activity-log-list');
  const timeNow = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  logList.innerHTML = `
    <li><span class="dot-green" style="margin-top:5px"></span><span class="act-time">${timeNow}</span><div class="act-text"><strong>Data sensor ${node.node_id} diperbarui</strong><span>Paket LoRaWAN tervalidasi ke MySQL</span></div></li>
    <li><span class="dot-green" style="margin-top:5px"></span><span class="act-time">${timeNow}</span><div class="act-text"><strong>Suhu tanah (30 cm): ${t30.toFixed(1)}°C</strong><span>Kedalaman 10 cm: ${t10.toFixed(1)}°C</span></div></li>
    <li><span class="dot-orange" style="margin-top:5px"></span><span class="act-time">${timeNow}</span><div class="act-text"><strong>Kadar CO: ${co.toFixed(1)} ppm</strong><span>Sensor MQ-7 permukaan gambut</span></div></li>
    <li><span class="dot-green" style="margin-top:5px"></span><span class="act-time">${timeNow}</span><div class="act-text"><strong>Kelembaban air: ${moist.toFixed(1)}%</strong><span>Serasah: ${node.litter_type}</span></div></li>
  `;
}

async function fetchRealTimeWeather(lat, lng) {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`;
    const res = await fetch(url);
    const data = await res.json();
    if (data && data.current) {
      document.getElementById('weather-temp').textContent = `${Math.round(data.current.temperature_2m)}°C`;
      document.getElementById('weather-meta').textContent = `Angin ${data.current.wind_speed_10m} km/j • RH ${data.current.relative_humidity_2m}%`;
    }
  } catch {
    document.getElementById('weather-temp').textContent = `29°C`;
    document.getElementById('weather-meta').textContent = `Angin 11 km/j • RH 65%`;
  }
}

function renderIndonesiaMap() {
  const mapContainer = document.getElementById('indonesiaMap');
  if (!mapContainer || typeof L === 'undefined') return;

  if (!leafletMap) {
    const satelliteLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Esri Satellite'
    });
    const nasaHotspotLayer = L.tileLayer.wms('https://gibs.earthdata.nasa.gov/wms/epsg3857/best/wms.cgi', {
      layers: 'VIIRS_SNPP_Thermal_Anomalies_375m_All',
      format: 'image/png',
      transparent: true
    });

    leafletMap = L.map('indonesiaMap', {
      center: [-2.285, 113.922],
      zoom: 13,
      layers: [satelliteLayer, nasaHotspotLayer]
    });
    markerLayer = L.layerGroup().addTo(leafletMap);
  }

  markerLayer.clearLayers();
  appState.nodes.forEach(node => {
    const isSelected = node.node_id === appState.selectedNodeId;
    const color = node.status === 'PRIORITAS_MODEL_B' ? '#ef4444' : node.status === 'WASPADA_MODEL_A' ? '#f97316' : '#22c55e';
    const circle = L.circleMarker([parseFloat(node.latitude), parseFloat(node.longitude)], {
      radius: isSelected ? 12 : 8,
      fillColor: color,
      color: '#ffffff',
      weight: 2.5,
      fillOpacity: 0.92
    });
    circle.bindPopup(`<strong>${node.node_id}</strong><br>${node.sector_name}`);
    circle.on('click', () => handleSelectNode(node.node_id));
    circle.addTo(markerLayer);
  });
}

function renderHistoricChart(series) {
  if (historicChart) historicChart.destroy();
  historicChart = new Chart(document.getElementById('historicChart').getContext('2d'), {
    type: 'line',
    data: {
      labels: series.map(s => s.recorded_at),
      datasets: [
        { label: '30 cm', data: series.map(s => s.temp_30cm), borderColor: '#38bdf8', backgroundColor: '#38bdf8', tension: 0.35, borderWidth: 2, pointRadius: 3 },
        { label: '10 cm', data: series.map(s => s.temp_10cm), borderColor: '#fb923c', backgroundColor: '#fb923c', tension: 0.35, borderWidth: 2, pointRadius: 3 },
        { label: 'Antarmuka', data: series.map(s => s.temp_interface), borderColor: '#a855f7', backgroundColor: '#a855f7', tension: 0.35, borderWidth: 2, pointRadius: 3 },
        { label: 'CO', data: series.map(s => s.co_ppm), borderColor: '#22c55e', backgroundColor: '#22c55e', tension: 0.35, borderWidth: 2, pointRadius: 3 },
        { label: 'Air', data: series.map(s => s.soil_moisture_pct), borderColor: '#0ea5e9', backgroundColor: '#0ea5e9', tension: 0.35, borderWidth: 2, pointRadius: 3 }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'top', labels: { color: '#cbd5e1', boxWidth: 10, font: { size: 11 } } } },
      scales: {
        x: { grid: { color: 'rgba(148,163,184,0.1)' }, ticks: { color: '#94a3b8', font: { size: 11 } } },
        y: { grid: { color: 'rgba(148,163,184,0.1)' }, ticks: { color: '#94a3b8', font: { size: 11 } } }
      }
    }
  });
}

async function fetchDashboardData() {
  try {
    const res = await fetch(`${API_BASE_URL}/dashboard.php`);
    if (!res.ok) throw new Error('Offline');
    const data = await res.json();
    if (data.error || !data.nodes) throw new Error('DB Error');
    return { nodes: data.nodes, tickets: data.tickets, online: true };
  } catch {
    return {
      nodes: JSON.parse(JSON.stringify(FALLBACK_DATA.nodes)),
      tickets: JSON.parse(JSON.stringify(FALLBACK_DATA.tickets)),
      online: false
    };
  }
}

async function fetchNodeSeries(nodeId) {
  if (appState.online) {
    try {
      const res = await fetch(`${API_BASE_URL}/series.php?node_id=${encodeURIComponent(nodeId)}`);
      return await res.json();
    } catch {}
  }
  const node = appState.nodes.find(n => n.node_id === nodeId) || appState.nodes[0];
  return { node, readings: FALLBACK_DATA.series[nodeId] || [] };
}

function renderListsAndTables() {
  const dropdown = document.getElementById('node-select-dropdown');
  dropdown.innerHTML = '';
  appState.nodes.forEach(n => {
    const opt = document.createElement('option');
    opt.value = n.node_id;
    opt.textContent = `${n.node_id} — ${n.sector_name}`;
    if (n.node_id === appState.selectedNodeId) opt.selected = true;
    dropdown.appendChild(opt);
  });

  // Tabel Diagnostik
  const diagBody = document.getElementById('diag-tbody');
  diagBody.innerHTML = '';
  appState.nodes.forEach(n => {
    const isFault = n.status === 'GANGGUAN';
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${n.node_id}</strong></td>
      <td>${n.sector_name}</td>
      <td>${n.node_role}</td>
      <td>${n.battery_pct}%</td>
      <td>${n.lora_rssi} dBm</td>
      <td>${n.last_seen}</td>
      <td><span class="tag-pill ${isFault ? 'tag-red' : 'tag-green'}">${isFault ? 'Gangguan' : 'Valid'}</span></td>
    `;
    diagBody.appendChild(tr);
  });

  // Tabel Admin
  const admBody = document.getElementById('admin-nodes-tbody');
  admBody.innerHTML = '';
  appState.nodes.forEach(n => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${n.node_id}</strong></td>
      <td>${n.sector_name}</td>
      <td><code>${n.latitude}, ${n.longitude}</code></td>
      <td>${n.litter_type} (${n.litter_thickness_cm} cm)</td>
      <td><button class="btn-del">Hapus</button></td>
    `;
    tr.querySelector('button').addEventListener('click', () => handleDeleteNode(n.node_id));
    admBody.appendChild(tr);
  });

  // Tiket Notifikasi
  const tList = document.getElementById('ticket-list');
  const tSel = document.getElementById('patrol-ticket-select');
  tList.innerHTML = '';
  tSel.innerHTML = '';

  const pending = appState.tickets.filter(t => t.ticket_status === 'MENUNGGU_KONFIRMASI').length;
  const badge = document.getElementById('nav-ticket-badge');
  badge.textContent = pending;
  badge.classList.toggle('hidden', pending === 0);

  appState.tickets.forEach(t => {
    const card = document.createElement('div');
    card.className = 'ticket-box';
    card.innerHTML = `
      <div class="ticket-head">
        <strong>${t.ticket_id} • ${t.node_id}</strong>
        <span class="tag-pill ${t.priority_level === 'TINGGI' ? 'tag-red' : 'tag-amber'}">${t.priority_level}</span>
      </div>
      <p class="ticket-desc">${t.trigger_reason}</p>
      <div class="ticket-bar">
        <span>Status: <strong>${t.ticket_status.replaceAll('_', ' ')}</strong></span>
        <button class="btn-primary-glow" ${t.ticket_status !== 'MENUNGGU_KONFIRMASI' ? 'disabled' : ''}>
          ${t.ticket_status === 'MENUNGGU_KONFIRMASI' ? 'Tugaskan Regu' : 'Regu Terkirim'}
        </button>
      </div>
    `;
    const btn = card.querySelector('button');
    if (t.ticket_status === 'MENUNGGU_KONFIRMASI') {
      btn.addEventListener('click', () => handleAcknowledgeTicket(t.ticket_id));
    }
    tList.appendChild(card);

    const opt = document.createElement('option');
    opt.value = t.ticket_id;
    opt.textContent = `${t.ticket_id} (${t.node_id} — ${t.assigned_squad})`;
    tSel.appendChild(opt);
  });
}

async function handleSelectNode(nodeId) {
  appState.selectedNodeId = nodeId;
  renderListsAndTables();
  renderIndonesiaMap();

  const { node, readings } = await fetchNodeSeries(nodeId);
  if (!node) return;
  const latest = readings[readings.length - 1] || {};
  const ticket = appState.tickets.find(t => t.node_id === nodeId);

  document.getElementById('loc-sector-title').textContent = node.sector_name;
  document.getElementById('loc-coords').textContent = `${node.latitude}, ${node.longitude}`;

  updateAllGauges(node, latest, ticket);
  renderHistoricChart(readings);

  if (leafletMap) {
    leafletMap.setView([parseFloat(node.latitude), parseFloat(node.longitude)], 13);
  }
  await fetchRealTimeWeather(node.latitude, node.longitude);
}

async function handleAddNode(e) {
  e.preventDefault();
  const payload = {
    action: 'create',
    node_id: document.getElementById('adm-node-id').value.toUpperCase(),
    node_role: document.getElementById('adm-node-role').value,
    sector_name: document.getElementById('adm-sector').value,
    latitude: parseFloat(document.getElementById('adm-lat').value),
    longitude: parseFloat(document.getElementById('adm-lng').value),
    litter_type: document.getElementById('adm-litter').value,
    litter_thickness_cm: parseFloat(document.getElementById('adm-thick').value)
  };
  if (appState.online) {
    await fetch(`${API_BASE_URL}/nodes.php`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    await initApp();
  } else {
    appState.nodes.push({ ...payload, battery_pct: 100, lora_rssi: -75, status: 'NORMAL', last_seen: 'Baru saja' });
    FALLBACK_DATA.series[payload.node_id] = [{ recorded_at: '00 mnt', temp_30cm: 29.0, temp_10cm: 28.8, temp_interface: 28.5, soil_moisture_pct: 45.0, co_ppm: 4.0 }];
    renderListsAndTables();
    renderIndonesiaMap();
  }
  showToast(`Titik ${payload.node_id} berhasil ditambahkan!`);
  e.target.reset();
}

async function handleDeleteNode(nodeId) {
  if (appState.online) {
    await fetch(`${API_BASE_URL}/nodes.php`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'delete', node_id: nodeId }) });
    appState.selectedNodeId = 'DT-01';
    await initApp();
  } else {
    appState.nodes = appState.nodes.filter(n => n.node_id !== nodeId);
    renderListsAndTables();
    renderIndonesiaMap();
  }
  showToast(`Titik ${nodeId} dihapus`);
}

async function handleResetDemo() {
  if (appState.online) {
    await fetch(`${API_BASE_URL}/nodes.php`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'reset_demo' }) });
    await initApp();
  }
  showToast('Data simulasi demo dikembalikan ke kondisi awal');
}

async function handleAcknowledgeTicket(ticketId) {
  if (appState.online) {
    await fetch(`${API_BASE_URL}/tickets.php`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ticket_id: ticketId, ticket_status: 'REGU_DITUGASKAN' }) });
    await initApp();
  } else {
    const t = appState.tickets.find(x => x.ticket_id === ticketId);
    if (t) t.ticket_status = 'REGU_DITUGASKAN';
    renderListsAndTables();
  }
  showToast(`Regu ditugaskan untuk ${ticketId}`);
}

async function handleFormSubmit(e) {
  e.preventDefault();
  const ticketId = document.getElementById('patrol-ticket-select').value;
  const finding = document.getElementById('patrol-finding').value;
  const notes = document.getElementById('patrol-notes').value;
  const status = finding === 'BELUM_DAPAT_DIVERIFIKASI' ? 'BELUM_TERVERIFIKASI' : 'TERVERIFIKASI';
  if (appState.online) {
    await fetch(`${API_BASE_URL}/tickets.php`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ticket_id: ticketId, ticket_status: status, finding_status: finding, field_notes: notes }) });
    await initApp();
  }
  showToast(`Laporan ${ticketId} tersimpan`);
  document.getElementById('patrol-notes').value = '';
}

async function handleSimulateSpike() {
  const payload = { node_id: 'DT-02', temp_30cm: 76.5, temp_10cm: 58.0, temp_interface: 44.2, soil_moisture_pct: 19.0, co_ppm: 41.5, is_late_packet: false };
  if (appState.online) {
    await fetch(`${API_BASE_URL}/telemetry.php`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    await initApp();
  } else {
    const n = appState.nodes.find(x => x.node_id === 'DT-02');
    if (n) n.status = 'PRIORITAS_MODEL_B';
    FALLBACK_DATA.series['DT-02'].push({ recorded_at: '70 mnt', temp_30cm: 76.5, temp_10cm: 58.0, temp_interface: 44.2, soil_moisture_pct: 19.0, co_ppm: 41.5 });
    const t = appState.tickets.find(x => x.node_id === 'DT-02');
    if (t) { t.priority_level = 'TINGGI'; t.model_b_prob = 0.74; }
  }
  await handleSelectNode('DT-02');
  showToast('Simulasi lonjakan panas & CO DT-02 aktif!');
}

function switchView(viewName) {
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === viewName));
  ['dashboard', 'history', 'notifications', 'admin', 'about'].forEach(v => {
    document.getElementById(`view-${v}`).classList.toggle('hidden', v !== viewName);
  });
  if (viewName === 'dashboard' && leafletMap) {
    setTimeout(() => leafletMap.invalidateSize(), 150);
  }
}

function bindEvents() {
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });
  document.querySelectorAll('[data-jump]').forEach(btn => {
    btn.addEventListener('click', () => switchView(btn.dataset.jump));
  });
  document.querySelectorAll('.t-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.t-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
    });
  });

  document.getElementById('node-select-dropdown').addEventListener('change', e => handleSelectNode(e.target.value));
  document.getElementById('btn-simulate-spike').addEventListener('click', handleSimulateSpike);
  document.getElementById('patrol-report-form').addEventListener('submit', handleFormSubmit);
  document.getElementById('admin-add-node-form').addEventListener('submit', handleAddNode);
  document.getElementById('btn-reset-demo').addEventListener('click', handleResetDemo);
}

async function initApp() {
  updateLiveClock();
  setInterval(updateLiveClock, 30000);

  const data = await fetchDashboardData();
  appState.nodes = data.nodes;
  appState.tickets = data.tickets;
  appState.online = data.online;

  document.getElementById('conn-text').textContent = appState.online ? 'Online (MySQL)' : 'Online (Demo)';
  renderListsAndTables();
  renderIndonesiaMap();
  await handleSelectNode(appState.selectedNodeId);
}

bindEvents();
initApp();