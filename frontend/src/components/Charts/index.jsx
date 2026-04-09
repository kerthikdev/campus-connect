import { useEffect, useRef } from 'react';

function drawLineChart(canvas, labels, data, color = '#2D5BFF') {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.parentElement?.clientWidth - 32 || 300;
  const H = 130;
  canvas.width = W; canvas.height = H;
  const max = Math.max(...data), min = Math.min(...data) - 2;
  const pL = 10, pR = 10, pT = 10, chartW = W - pL - pR, chartH = H - pT - 20;
  ctx.clearRect(0, 0, W, H);
  // grid
  ctx.strokeStyle = '#E8ECFD'; ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = pT + chartH * (1 - i / 4);
    ctx.beginPath(); ctx.moveTo(pL, y); ctx.lineTo(W - pR, y); ctx.stroke();
  }
  // area
  const grad = ctx.createLinearGradient(0, pT, 0, H - 20);
  grad.addColorStop(0, color + '33'); grad.addColorStop(1, color + '00');
  ctx.fillStyle = grad;
  ctx.beginPath();
  data.forEach((v, i) => {
    const x = pL + (i / (data.length - 1)) * chartW;
    const y = pT + chartH * (1 - (v - min) / (max - min));
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.lineTo(pL + chartW, pT + chartH); ctx.lineTo(pL, pT + chartH); ctx.closePath(); ctx.fill();
  // line
  ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath();
  data.forEach((v, i) => {
    const x = pL + (i / (data.length - 1)) * chartW;
    const y = pT + chartH * (1 - (v - min) / (max - min));
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.stroke();
  // points
  data.forEach((v, i) => {
    const x = pL + (i / (data.length - 1)) * chartW;
    const y = pT + chartH * (1 - (v - min) / (max - min));
    ctx.fillStyle = 'white'; ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill();
  });
  // labels
  ctx.fillStyle = '#9CA3AF'; ctx.font = '9px Inter'; ctx.textAlign = 'center';
  [0, 3, 6, 9, 11].forEach(i => {
    const x = pL + (i / (data.length - 1)) * chartW;
    ctx.fillText(labels[i]?.slice(0, 3) || '', x, H - 6);
  });
}

function drawBarChart(canvas, labels, data, color = '#2D5BFF') {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.parentElement?.clientWidth - 32 || 300;
  const H = 130;
  canvas.width = W; canvas.height = H;
  const max = Math.max(...data), min = Math.min(...data) - 5;
  const barW = (W - 20) / labels.length - 4;
  ctx.clearRect(0, 0, W, H);
  ctx.strokeStyle = '#E8ECFD'; ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = H - 20 - ((H - 30) * i / 4);
    ctx.beginPath(); ctx.moveTo(10, y); ctx.lineTo(W, y); ctx.stroke();
  }
  labels.forEach((label, i) => {
    const x = 10 + i * ((W - 10) / labels.length);
    const barH = ((data[i] - min) / (max - min)) * (H - 30);
    const y = H - 20 - barH;
    const grad = ctx.createLinearGradient(0, y, 0, H - 20);
    grad.addColorStop(0, color); grad.addColorStop(1, color + '55');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.roundRect(x + 2, y, barW, barH, [4, 4, 0, 0]); ctx.fill();
    ctx.fillStyle = '#9CA3AF'; ctx.font = '9px Inter'; ctx.textAlign = 'center';
    ctx.fillText(label.slice(0, 3), x + barW / 2 + 2, H - 6);
  });
}

export function LineChart({ labels, data, color }) {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) drawLineChart(ref.current, labels, data, color); }, [labels, data, color]);
  return (
    <div className="chart-wrapper">
      <canvas ref={ref} className="chart-canvas" height="130" />
    </div>
  );
}

export function BarChart({ labels, data, color }) {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) drawBarChart(ref.current, labels, data, color); }, [labels, data, color]);
  return (
    <div className="chart-wrapper">
      <canvas ref={ref} className="chart-canvas" height="130" />
    </div>
  );
}
