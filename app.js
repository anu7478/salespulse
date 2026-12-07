// SalesPulse: client-side sales analytics. No server, data never leaves the browser.
const inr = v => '₹' + Math.round(v).toLocaleString('en-IN');
const pct = v => (v >= 0 ? '+' : '') + v.toFixed(1) + '%';
let rows = [], charts = {};

function parseCSV(text) {
  const [head, ...lines] = text.trim().split(/\r?\n/);
  const cols = head.split(',').map(c => c.trim().toLowerCase());
  const need = ['date', 'region', 'product', 'units', 'revenue'];
  const missing = need.filter(n => !cols.includes(n));
  if (missing.length) throw new Error('Missing columns: ' + missing.join(', '));
  return lines.filter(Boolean).map(l => {
    const v = l.split(',');
    const o = Object.fromEntries(cols.map((c, i) => [c, (v[i] || '').trim()]));
    return { date: new Date(o.date), region: o.region, product: o.product, units: +o.units || 0, revenue: +o.revenue || 0 };
  }).filter(r => !isNaN(r.date));
}

function sample() {
  const regions = ['Kolkata', 'Delhi', 'Mumbai', 'Bengaluru'];
  const products = [['Smart Watch', 2499], ['Earbuds', 1299], ['Power Bank', 899], ['Phone Case', 349], ['USB-C Cable', 199], ['Bluetooth Speaker', 1799]];
  const out = [], today = new Date();
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let d = 180; d >= 0; d--) {
    const day = new Date(today); day.setDate(today.getDate() - d);
    const boost = 1 + (180 - d) / 300 + (day.getDay() === 0 || day.getDay() === 6 ? 0.35 : 0);
    for (const reg of regions) for (const [p, price] of products) {
      if (rnd() < 0.55) continue;
      const units = Math.max(1, Math.round(rnd() * 6 * boost * (reg === 'Kolkata' ? 1.3 : 1)));
      out.push({ date: day, region: reg, product: p, units, revenue: units * price });
    }
  }
  return out;
}

function filtered() {
  const reg = document.getElementById('region').value;
  const days = +document.getElementById('range').value;
  const max = Math.max(...rows.map(r => r.date));
  const from = new Date(max); from.setDate(from.getDate() - days);
  return rows.filter(r => (!reg || r.region === reg) && r.date > from);
}

function sum(arr, k) { return arr.reduce((a, r) => a + r[k], 0); }
function groupBy(arr, fn) { const m = new Map(); for (const r of arr) { const k = fn(r); m.set(k, (m.get(k) || 0) + r.revenue); } return m; }
function weekKey(d) { const x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x.toISOString().slice(0, 10); }

function render() {
  const data = filtered();
  const half = Math.floor(+document.getElementById('range').value / 2);
  const max = Math.max(...data.map(r => r.date));
  const mid = new Date(max); mid.setDate(mid.getDate() - half);
  const recent = data.filter(r => r.date > mid), prev = data.filter(r => r.date <= mid);
  const growth = sum(prev, 'revenue') ? (sum(recent, 'revenue') / sum(prev, 'revenue') - 1) * 100 : 0;
  const orders = data.length, revenue = sum(data, 'revenue'), units = sum(data, 'units');

  document.getElementById('kpis').innerHTML = [
    ['Revenue', inr(revenue), `<em class="${growth >= 0 ? 'up' : 'down'}">${pct(growth)} vs previous period</em>`],
    ['Orders', orders.toLocaleString('en-IN'), ''],
    ['Units sold', units.toLocaleString('en-IN'), ''],
    ['Avg order value', inr(orders ? revenue / orders : 0), ''],
  ].map(([l, v, s]) => `<div class="card kpi"><span>${l}</span><strong>${v}</strong>${s}</div>`).join('');

  const weeks = [...groupBy(data, r => weekKey(r.date))].sort();
  const byReg = [...groupBy(data, r => r.region)].sort((a, b) => b[1] - a[1]);
  const byProd = [...groupBy(data, r => r.product)].sort((a, b) => b[1] - a[1]);

  draw('trend', 'line', weeks.map(w => new Date(w[0]).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })), weeks.map(w => w[1]));
  draw('regions', 'doughnut', byReg.map(r => r[0]), byReg.map(r => r[1]));

  document.getElementById('top').innerHTML = '<tr><th>Product</th><th class="r">Revenue</th><th class="r">Share</th></tr>' +
    byProd.map(([p, v]) => `<tr><td>${p}</td><td class="r">${inr(v)}</td><td class="r">${(v / revenue * 100).toFixed(1)}%</td></tr>`).join('');

  const best = weeks.reduce((a, b) => (b[1] > a[1] ? b : a), weeks[0] || ['', 0]);
  const weekend = data.filter(r => [0, 6].includes(r.date.getDay()));
  document.getElementById('insights').innerHTML = [
    `<b>${byReg[0]?.[0] || '-'}</b> is the top region with ${byReg[0] ? (byReg[0][1] / revenue * 100).toFixed(0) : 0}% of revenue.`,
    `<b>${byProd[0]?.[0] || '-'}</b> is the best-selling product.`,
    `Best week started ${best[0] ? new Date(best[0]).toLocaleDateString('en-IN', { dateStyle: 'medium' }) : '-'} (${inr(best[1])}).`,
    `Weekends bring ${(sum(weekend, 'revenue') / revenue * 100 || 0).toFixed(0)}% of revenue from 2 of 7 days.`,
    `Revenue is ${growth >= 0 ? 'up' : 'down'} ${Math.abs(growth).toFixed(1)}% compared with the previous half of the period.`,
  ].map(t => `<li>${t}</li>`).join('');
}

function draw(id, type, labels, values) {
  charts[id]?.destroy();
  charts[id] = new Chart(document.getElementById(id), {
    type,
    data: { labels, datasets: [{ data: values, borderColor: '#38bdf8', backgroundColor: type === 'line' ? 'rgba(56,189,248,.15)' : ['#38bdf8', '#a78bfa', '#4ade80', '#fbbf24', '#f87171'], fill: true, tension: .35, pointRadius: 0 }] },
    options: { plugins: { legend: { display: type !== 'line', position: 'bottom', labels: { color: '#94a3b8' } } },
      scales: type === 'line' ? { x: { ticks: { color: '#64748b' }, grid: { display: false } }, y: { ticks: { color: '#64748b', callback: v => '₹' + v / 1000 + 'k' }, grid: { color: '#1e293b' } } } : {} },
  });
}

function load(data) {
  rows = data;
  const regs = [...new Set(rows.map(r => r.region))].sort();
  document.getElementById('region').innerHTML = '<option value="">All regions</option>' + regs.map(r => `<option>${r}</option>`).join('');
  render();
}

function readFile(f) {
  f.text().then(t => { try { load(parseCSV(t)); } catch (e) { alert(e.message); } });
}

document.getElementById('region').onchange = render;
document.getElementById('range').onchange = render;
document.getElementById('file').onchange = e => e.target.files[0] && readFile(e.target.files[0]);
const drop = document.getElementById('drop');
drop.ondragover = e => { e.preventDefault(); drop.classList.add('on'); };
drop.ondragleave = () => drop.classList.remove('on');
drop.ondrop = e => { e.preventDefault(); drop.classList.remove('on'); e.dataTransfer.files[0] && readFile(e.dataTransfer.files[0]); };
document.getElementById('export').onclick = () => {
  const text = [...document.querySelectorAll('.kpi')].map(k => k.innerText.replace(/\n/g, ': ')).join('\n') + '\n\nInsights:\n' +
    [...document.querySelectorAll('#insights li')].map(li => '- ' + li.innerText).join('\n');
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([text], { type: 'text/plain' })), download: 'sales-summary.txt' });
  a.click();
};
load(sample());
