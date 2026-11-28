// Hearth & Ledger — charts: small SVG pictures drawn from the budget's own
// numbers. No chart library, no canvas, no network: just paths and bars.

import { money } from './store.js';

const TAU = Math.PI * 2;

function polar(cx, cy, radius, angle) {
  return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
}

function donutSlice(cx, cy, outer, inner, startAngle, endAngle) {
  const [x0, y0] = polar(cx, cy, outer, startAngle);
  const [x1, y1] = polar(cx, cy, outer, endAngle);
  const [x2, y2] = polar(cx, cy, inner, endAngle);
  const [x3, y3] = polar(cx, cy, inner, startAngle);
  const large = endAngle - startAngle > Math.PI ? 1 : 0;
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${outer} ${outer} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} L ${x2.toFixed(2)} ${y2.toFixed(2)} A ${inner} ${inner} 0 ${large} 0 ${x3.toFixed(2)} ${y3.toFixed(2)} Z`;
}

// A donut of spending by category. `slices` is [{label, value, color}].
// Slices under 3% are folded into "Everything else" so the picture stays readable.
export function spendingDonut(slices, total) {
  const big = slices.filter((s) => s.value > 0 && s.value / total >= 0.03);
  const smallTotal = slices
    .filter((s) => s.value > 0 && s.value / total < 0.03)
    .reduce((sum, s) => sum + s.value, 0);
  const shown = [...big];
  if (smallTotal > 0) shown.push({ label: 'Everything else', value: smallTotal, color: '#b9ac8e' });

  const cx = 110;
  const cy = 110;
  const outer = 96;
  const inner = 58;
  let angle = -Math.PI / 2;
  const paths = shown.map((slice) => {
    const span = (slice.value / total) * TAU;
    const path = donutSlice(cx, cy, outer, inner, angle, angle + span - 0.015);
    angle += span;
    return `<path d="${path}" fill="${slice.color}"><title>${slice.label}: ${money(slice.value)}</title></path>`;
  });

  return `<svg class="donut" width="220" height="220" viewBox="0 0 220 220" role="img" aria-label="Spending by category donut chart">
    ${paths.join('')}
    <text x="110" y="104" text-anchor="middle" font-size="15" fill="#5c6b62">Spent</text>
    <text x="110" y="128" text-anchor="middle" font-size="21" font-weight="700" fill="#143627">${money(total)}</text>
  </svg>`;
}

// A horizontal bar list of monthly totals, e.g. income vs spending by month.
// `rows` is [{label, value, max, tone}] where tone is '' or 'alt'.
export function monthBars(rows) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return `<div class="bars">${rows
    .map(
      (row) => `<div class="bar-row">
        <span>${row.label}</span>
        <span class="bar"><span class="${row.tone || ''}" style="width:${Math.round((row.value / max) * 100)}%"></span></span>
        <span class="num">${money(row.value)}</span>
      </div>`,
    )
    .join('')}</div>`;
}

// Simple vertical column chart for the trend page: income vs spending per month.
export function trendColumns(months) {
  const max = Math.max(...months.flatMap((m) => [m.income, m.spent]), 1);
  const height = 180;
  const width = 92;
  const gap = 26;
  const totalWidth = months.length * (width + gap) + 10;
  const columns = months
    .map((month, index) => {
      const x = 10 + index * (width + gap);
      const incomeHeight = Math.round((month.income / max) * height);
      const spentHeight = Math.round((month.spent / max) * height);
      return `<g>
        <rect x="${x}" y="${height - incomeHeight}" width="40" height="${incomeHeight}" rx="4" fill="#1e4d3b">
          <title>${month.label} income: ${money(month.income)}</title>
        </rect>
        <rect x="${x + 46}" y="${height - spentHeight}" width="40" height="${spentHeight}" rx="4" fill="#c65d3b">
          <title>${month.label} spending: ${money(month.spent)}</title>
        </rect>
        <text x="${x + 43}" y="${height + 20}" text-anchor="middle" font-size="13" fill="#5c6b62">${month.short}</text>
      </g>`;
    })
    .join('');
  return `<svg width="${totalWidth}" height="${height + 28}" viewBox="0 0 ${totalWidth} ${height + 28}" role="img" aria-label="Income versus spending by month">
    <line x1="0" y1="${height}" x2="${totalWidth}" y2="${height}" stroke="#e4dccb" stroke-width="1"></line>
    ${columns}
  </svg>
  <p class="form-note"><span class="legend"><li style="list-style:none"><span class="swatch" style="background:#1e4d3b"></span> Income &nbsp; <span class="swatch" style="background:#c65d3b"></span> Spending</li></span></p>`;
}
