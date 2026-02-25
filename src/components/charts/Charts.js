// ============================================
// Canvas Charts — Donut, Bar, Radar
// ============================================

export function createDonutChart(container, data, options = {}) {
    const { width = 280, height = 280, title = '' } = options;
    const canvas = document.createElement('canvas');
    canvas.width = width * 2;
    canvas.height = height * 2;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);

    const colors = ['#6366f1', '#06b6d4', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];
    const total = data.reduce((s, d) => s + d.count, 0);
    const cx = width / 2, cy = height / 2;
    const outerR = Math.min(cx, cy) - 20;
    const innerR = outerR * 0.6;

    let startAngle = -Math.PI / 2;
    data.forEach((item, i) => {
        const sweep = (item.count / total) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx, cy, outerR, startAngle, startAngle + sweep);
        ctx.arc(cx, cy, innerR, startAngle + sweep, startAngle, true);
        ctx.closePath();
        ctx.fillStyle = colors[i % colors.length];
        ctx.fill();
        startAngle += sweep;
    });

    // Center text
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim() || '#f1f5f9';
    ctx.font = 'bold 28px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(total, cx, cy - 8);
    ctx.font = '12px Inter, sans-serif';
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-tertiary').trim() || '#64748b';
    ctx.fillText('Total', cx, cy + 14);

    container.appendChild(canvas);

    // Legend
    const legend = document.createElement('div');
    legend.style.cssText = 'display:flex;flex-wrap:wrap;gap:12px;margin-top:16px;justify-content:center;';
    data.forEach((item, i) => {
        const li = document.createElement('div');
        li.style.cssText = 'display:flex;align-items:center;gap:6px;font-size:12px;';
        li.innerHTML = `<span style="width:10px;height:10px;border-radius:50%;background:${colors[i % colors.length]};display:inline-block;"></span>
      <span style="color:var(--text-secondary)">${item.name} (${item.count})</span>`;
        legend.appendChild(li);
    });
    container.appendChild(legend);
}

export function createBarChart(container, data, options = {}) {
    const { width = 600, height = 250 } = options;
    const canvas = document.createElement('canvas');
    canvas.width = width * 2;
    canvas.height = height * 2;
    canvas.style.width = '100%';
    canvas.style.height = height + 'px';
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);

    const padding = { top: 20, right: 20, bottom: 40, left: 40 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;
    const maxVal = Math.max(...data.map(d => Math.max(d.issued, d.expired)), 1);
    const barWidth = (chartW / data.length) * 0.35;
    const gap = (chartW / data.length) * 0.1;

    // Grid lines
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--border-primary').trim() || '#252a3a';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= 4; i++) {
        const y = padding.top + (chartH / 4) * i;
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(width - padding.right, y);
        ctx.stroke();
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-tertiary').trim() || '#64748b';
        ctx.font = '10px Inter';
        ctx.textAlign = 'right';
        ctx.fillText(Math.round(maxVal - (maxVal / 4) * i), padding.left - 8, y + 4);
    }

    data.forEach((item, i) => {
        const x = padding.left + (chartW / data.length) * i + gap;
        const h1 = (item.issued / maxVal) * chartH;
        const h2 = (item.expired / maxVal) * chartH;

        // Issued bar
        const grad1 = ctx.createLinearGradient(0, padding.top + chartH - h1, 0, padding.top + chartH);
        grad1.addColorStop(0, '#6366f1');
        grad1.addColorStop(1, '#4f46e5');
        ctx.fillStyle = grad1;
        ctx.beginPath();
        ctx.roundRect(x, padding.top + chartH - h1, barWidth, h1, [4, 4, 0, 0]);
        ctx.fill();

        // Expired bar
        const grad2 = ctx.createLinearGradient(0, padding.top + chartH - h2, 0, padding.top + chartH);
        grad2.addColorStop(0, '#06b6d4');
        grad2.addColorStop(1, '#0891b2');
        ctx.fillStyle = grad2;
        ctx.beginPath();
        ctx.roundRect(x + barWidth + 2, padding.top + chartH - h2, barWidth, h2, [4, 4, 0, 0]);
        ctx.fill();

        // Label
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-tertiary').trim() || '#64748b';
        ctx.font = '10px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(item.month, x + barWidth, height - padding.bottom + 16);
    });

    container.appendChild(canvas);

    // Legend
    const legend = document.createElement('div');
    legend.style.cssText = 'display:flex;gap:20px;margin-top:12px;justify-content:center;';
    legend.innerHTML = `
    <div style="display:flex;align-items:center;gap:6px;font-size:12px;">
      <span style="width:12px;height:12px;border-radius:3px;background:#6366f1;display:inline-block;"></span>
      <span style="color:var(--text-secondary)">Issued</span>
    </div>
    <div style="display:flex;align-items:center;gap:6px;font-size:12px;">
      <span style="width:12px;height:12px;border-radius:3px;background:#06b6d4;display:inline-block;"></span>
      <span style="color:var(--text-secondary)">Expired</span>
    </div>`;
    container.appendChild(legend);
}

export function createRadarChart(container, data, options = {}) {
    const { width = 300, height = 300 } = options;
    const canvas = document.createElement('canvas');
    canvas.width = width * 2;
    canvas.height = height * 2;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);

    const cx = width / 2, cy = height / 2;
    const maxR = Math.min(cx, cy) - 40;
    const n = data.length;
    const angleStep = (Math.PI * 2) / n;

    // Grid rings
    for (let ring = 1; ring <= 4; ring++) {
        const r = (maxR / 4) * ring;
        ctx.beginPath();
        for (let i = 0; i <= n; i++) {
            const angle = angleStep * i - Math.PI / 2;
            const x = cx + Math.cos(angle) * r;
            const y = cy + Math.sin(angle) * r;
            i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--border-primary').trim() || '#252a3a';
        ctx.lineWidth = 0.5;
        ctx.stroke();
    }

    // Axis lines
    for (let i = 0; i < n; i++) {
        const angle = angleStep * i - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(angle) * maxR, cy + Math.sin(angle) * maxR);
        ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--border-primary').trim() || '#252a3a';
        ctx.lineWidth = 0.5;
        ctx.stroke();
    }

    // Data polygon
    ctx.beginPath();
    data.forEach((item, i) => {
        const angle = angleStep * i - Math.PI / 2;
        const r = (Math.min(item.value, 100) / 100) * maxR;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = 'rgba(99, 102, 241, 0.2)';
    ctx.fill();
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Data points
    data.forEach((item, i) => {
        const angle = angleStep * i - Math.PI / 2;
        const r = (Math.min(item.value, 100) / 100) * maxR;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#6366f1';
        ctx.fill();
        ctx.strokeStyle = '#4f46e5';
        ctx.lineWidth = 2;
        ctx.stroke();
    });

    // Labels
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-secondary').trim() || '#94a3b8';
    ctx.font = '11px Inter';
    ctx.textAlign = 'center';
    data.forEach((item, i) => {
        const angle = angleStep * i - Math.PI / 2;
        const r = maxR + 22;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        ctx.fillText(item.label, x, y + 4);
    });

    container.appendChild(canvas);
}
