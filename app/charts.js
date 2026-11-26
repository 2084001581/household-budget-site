// Hearth & Ledger — money maths and inline SVG charts. No libraries, no
// network: every chart is an SVG string built from the data in data.js.
'use strict';

function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function moneyShort(n) {
  return '$' + n.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

function sumBy(list, fn) {
  return list.reduce((total, item) => total + fn(item), 0);
}

function totalIncome(txns) {
  return sumBy(txns.filter(t => t.type === 'income'), t => t.amount);
}

function totalExpenses(txns) {
  return sumBy(txns.filter(t => t.type === 'expense'), t => t.amount);
}

function spentByCategory(txns) {
  const totals = {};
  for (const c of CATEGORIES) totals[c.id] = 0;
  for (const t of txns) {
    if (t.type === 'expense' && totals[t.cat] !== undefined) totals[t.cat] += t.amount;
  }
  return totals;
}

function categoryById(id) {
  return CATEGORIES.find(c => c.id === id) || { label: id, color: '#64748b' };
}

function pct(part, whole) {
  if (!whole) return 0;
  return Math.min(100, Math.round((part / whole) * 1000) / 10);
}

// Donut chart of expense shares. Returns an SVG string with a labelled centre.
function donutChart(spent, size) {
  const total = sumBy(Object.values(spent), v => v);
  const cx = size / 2, cy = size / 2, r = size / 2 - 8, inner = r * 0.62;
  let angle = -Math.PI / 2;
  let paths = '';
  for (const c of CATEGORIES) {
    const value = spent[c.id] || 0;
    if (!value || !total) continue;
    const sweep = (value / total) * Math.PI * 2;
    const a0 = angle, a1 = angle + sweep;
    const large = sweep > Math.PI ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1), yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0), yi0 = cy + inner * Math.sin(a0);
    paths += '<path d="M ' + x0.toFixed(1) + ' ' + y0.toFixed(1) +
      ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
      ' L ' + xi1.toFixed(1) + ' ' + yi1.toFixed(1) +
      ' A ' + inner + ' ' + inner + ' 0 ' + large + ' 0 ' + xi0.toFixed(1) + ' ' + yi0.toFixed(1) +
      ' Z" fill="' + c.color + '"><title>' + c.label + ': ' + money(value) + '</title></path>';
    angle = a1;
  }
  return '<svg viewBox="0 0 ' + size + ' ' + size + '" class="donut" role="img" aria-label="Spending by category">' +
    paths +
    '<text x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" class="donut-total">' + moneyShort(total) + '</text>' +
    '<text x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle" class="donut-label">spent in Nov</text></svg>';
}

// Grouped bar chart: income vs expenses for each month in the history.
function cashflowChart(history, width, height) {
  const max = Math.max(...history.map(h => Math.max(h.income, h.expenses))) * 1.12;
  const pad = 34, chartH = height - pad - 18, chartW = width - 8;
  const groupW = chartW / history.length;
  const barW = Math.min(26, groupW / 3.4);
  let bars = '';
  history.forEach((h, i) => {
    const gx = 4 + i * groupW + groupW / 2;
    const ih = (h.income / max) * chartH, eh = (h.expenses / max) * chartH;
    bars += '<rect x="' + (gx - barW - 3).toFixed(1) + '" y="' + (chartH - ih).toFixed(1) + '" width="' + barW + '" height="' + ih.toFixed(1) + '" rx="3" fill="#0f766e"><title>' + h.month + ' income ' + money(h.income) + '</title></rect>';
    bars += '<rect x="' + (gx + 3).toFixed(1) + '" y="' + (chartH - eh).toFixed(1) + '" width="' + barW + '" height="' + eh.toFixed(1) + '" rx="3" fill="#d97706"><title>' + h.month + ' expenses ' + money(h.expenses) + '</title></rect>';
    bars += '<text x="' + gx + '" y="' + (chartH + 16) + '" text-anchor="middle" class="axis-label">' + h.month.slice(0, 3) + '</text>';
  });
  const grid = '<line x1="4" y1="' + chartH + '" x2="' + (width - 4) + '" y2="' + chartH + '" stroke="#cbd5e1" stroke-width="1"/>';
  return '<svg viewBox="0 0 ' + width + ' ' + height + '" class="bars" role="img" aria-label="Income versus expenses by month">' + grid + bars + '</svg>';
}

function progressBar(value, max, color) {
  const p = pct(value, max);
  const over = value > max;
  return '<div class="progress" role="progressbar" aria-valuenow="' + p + '" aria-valuemin="0" aria-valuemax="100">' +
    '<div class="progress-fill' + (over ? ' over' : '') + '" style="width:' + Math.min(100, p) + '%;background:' + color + '"></div></div>';
}
