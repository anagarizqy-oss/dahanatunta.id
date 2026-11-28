let activeChart = null;

export function renderTemperatureChart(series) {
  const ctx = document.getElementById('tempChart').getContext('2d');
  if (activeChart) activeChart.destroy();

  activeChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: series.map(s => s.recorded_at),
      datasets: [
        {
          label: 'Kedalaman 30 cm (°C)',
          data: series.map(s => s.temp_30cm),
          borderColor: '#f43f5e',
          backgroundColor: 'rgba(244, 63, 94, 0.1)',
          fill: true,
          tension: 0.35,
          borderWidth: 2.5,
          pointRadius: 4
        },
        {
          label: 'Kedalaman 10 cm (°C)',
          data: series.map(s => s.temp_10cm),
          borderColor: '#f59e0b',
          borderDash: [5, 5],
          tension: 0.35,
          borderWidth: 2,
          pointRadius: 3.5
        },
        {
          label: 'Batas Gambut–Serasah (°C)',
          data: series.map(s => s.temp_interface),
          borderColor: '#38bdf8',
          tension: 0.35,
          borderWidth: 2.5,
          pointRadius: 4
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          align: 'end',
          labels: { color: '#94a3b8', usePointStyle: true, boxWidth: 8, font: { size: 12, family: 'Plus Jakarta Sans' } }
        }
      },
      scales: {
        x: { ticks: { color: '#64748b' }, grid: { display: false } },
        y: {
          ticks: { color: '#64748b' },
          grid: { color: 'rgba(255, 255, 255, 0.05)' },
          title: { display: true, text: 'Suhu (°C)', color: '#64748b' }
        }
      }
    }
  });
}