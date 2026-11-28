/* Konfigurasi API PHP XAMPP & Data Fallback */
export const API_BASE_URL = '../api';

export const PIN_POSITIONS = {
  'DT-01': { top: '36%', left: '34%' },
  'DT-02': { top: '62%', left: '56%' },
  'DT-03': { top: '28%', left: '74%' },
  'DT-04': { top: '76%', left: '24%' }
};

export const FALLBACK_DATA = {
  nodes: [
    { node_id: 'DT-01', sector_name: 'Sektor A - Kanal Terdrainase Selatan', node_role: 'PRIORITAS', latitude: -2.28451, longitude: 113.92140, litter_type: 'Serasah pakis & ranting kering', litter_thickness_cm: 14.5, battery_pct: 88, lora_rssi: -82, status: 'PRIORITAS_MODEL_B', last_seen: 'Baru saja (1 mnt lalu)' },
    { node_id: 'DT-02', sector_name: 'Sektor A - Bekas Pemadaman Blok 4', node_role: 'PRIORITAS', latitude: -2.28612, longitude: 113.92485, litter_type: 'Serasah daun gambut kering', litter_thickness_cm: 11.0, battery_pct: 91, lora_rssi: -79, status: 'WASPADA_MODEL_A', last_seen: 'Baru saja (1 mnt lalu)' },
    { node_id: 'DT-03', sector_name: 'Sektor B - Zona Pembanding Alami', node_role: 'PEMBANDING', latitude: -2.28190, longitude: 113.91820, litter_type: 'Serasah lembab & lumut', litter_thickness_cm: 9.0, battery_pct: 95, lora_rssi: -74, status: 'NORMAL', last_seen: 'Baru saja (1 mnt lalu)' },
    { node_id: 'DT-04', sector_name: 'Sektor A - Batas Parit Timur', node_role: 'PRIORITAS', latitude: -2.28840, longitude: 113.92710, litter_type: 'Serasah campuran', litter_thickness_cm: 12.0, battery_pct: 42, lora_rssi: -112, status: 'GANGGUAN', last_seen: 'Terputus (18 mnt lalu)' }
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
