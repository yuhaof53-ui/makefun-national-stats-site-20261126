// Hand-rolled SVG charts for China by the Numbers.
// No library, no network: each function takes plain data and returns an
// SVG string with every value labelled, so the chart reads on its own.

const PALETTE = {
  main: "#0f766e",
  dark: "#16283f",
  accent: "#b3402e",
  sand: "#c9b458",
  grid: "#d9d2c2",
  ink: "#2e2a24",
  soft: "#7a7264",
};

function escapeSvg(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function gridLines(x0, x1, top, bottom, steps, formatValue) {
  let out = "";
  for (let i = 0; i <= steps; i++) {
    const y = top + ((bottom - top) * i) / steps;
    const v = formatValue(i);
    out += '<line x1="' + x0 + '" y1="' + y.toFixed(1) + '" x2="' + x1 + '" y2="' + y.toFixed(1) +
      '" stroke="' + PALETTE.grid + '" stroke-width="1"/>';
    out += '<text x="' + (x0 - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="' +
      PALETTE.soft + '">' + escapeSvg(v) + "</text>";
  }
  return out;
}

// Column chart. `bars` is [{label, value}]; `format` turns a value into text.
// options.unit, when given, is drawn as a small caption above the plot.
function columnChart(bars, format, options) {
  const cfg = Object.assign({ width: 660, height: 300, highlightLast: true, unit: "" }, options || {});
  const left = 52, right = 14, top = 28, bottom = 32;
  const plotW = cfg.width - left - right;
  const plotH = cfg.height - top - bottom;
  const peak = Math.max.apply(null, bars.map((b) => b.value));
  const slot = plotW / bars.length;
  const barW = Math.min(58, slot * 0.6);
  let svg = '<svg viewBox="0 0 ' + cfg.width + " " + cfg.height + '" role="img" aria-label="Column chart">';
  if (cfg.unit) {
    svg += '<text class="chart-unit" x="' + left + '" y="12">' + escapeSvg(cfg.unit) + "</text>";
  }
  svg += gridLines(left, cfg.width - right, top, top + plotH, 4, (i) => format((peak * (4 - i)) / 4));
  bars.forEach((b, i) => {
    const h = (b.value / peak) * plotH;
    const x = left + slot * i + (slot - barW) / 2;
    const y = top + plotH - h;
    const fill = cfg.highlightLast && i === bars.length - 1 ? PALETTE.accent : PALETTE.main;
    svg += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) +
      '" height="' + h.toFixed(1) + '" rx="3" fill="' + fill + '"><title>' +
      escapeSvg(b.label) + ": " + escapeSvg(format(b.value)) + "</title></rect>";
    svg += '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (y - 7).toFixed(1) +
      '" text-anchor="middle" font-size="12" font-weight="700" fill="' + PALETTE.ink + '">' +
      escapeSvg(format(b.value)) + "</text>";
    svg += '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (cfg.height - 11) +
      '" text-anchor="middle" font-size="11" fill="' + PALETTE.soft + '">' + escapeSvg(b.label) + "</text>";
  });
  return svg + "</svg>";
}

// Line chart with a dot and a label on every point.
// options.unit, when given, is drawn as a small caption above the plot.
function trendChart(points, format, options) {
  const cfg = Object.assign({ width: 660, height: 300, unit: "" }, options || {});
  const left = 52, right = 18, top = 28, bottom = 32;
  const plotW = cfg.width - left - right;
  const plotH = cfg.height - top - bottom;
  const values = points.map((p) => p.value);
  const low = Math.min.apply(null, values);
  const high = Math.max.apply(null, values);
  const pad = (high - low || 1) * 0.18;
  const lo = low - pad, hi = high + pad;
  const px = (i) => left + (plotW * i) / (points.length - 1);
  const py = (v) => top + plotH - ((v - lo) / (hi - lo)) * plotH;
  let svg = '<svg viewBox="0 0 ' + cfg.width + " " + cfg.height + '" role="img" aria-label="Line chart">';
  if (cfg.unit) {
    svg += '<text class="chart-unit" x="' + left + '" y="12">' + escapeSvg(cfg.unit) + "</text>";
  }
  svg += gridLines(left, cfg.width - right, top, top + plotH, 4, (i) => format(hi - ((hi - lo) * i) / 4));
  svg += '<path d="' + points.map((p, i) => (i ? "L" : "M") + px(i).toFixed(1) + " " + py(p.value).toFixed(1)).join(" ") +
    '" fill="none" stroke="' + PALETTE.dark + '" stroke-width="2.5" stroke-linejoin="round"/>';
  points.forEach((p, i) => {
    svg += '<circle cx="' + px(i).toFixed(1) + '" cy="' + py(p.value).toFixed(1) + '" r="4.5" fill="' +
      PALETTE.accent + '" stroke="#fff" stroke-width="1.5"><title>' + escapeSvg(p.label) + ": " +
      escapeSvg(format(p.value)) + "</title></circle>";
    const ly = i % 2 === 0 ? py(p.value) - 10 : py(p.value) + 21;
    svg += '<text x="' + px(i).toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="700" fill="' +
      PALETTE.ink + '">' + escapeSvg(format(p.value)) + "</text>";
    svg += '<text x="' + px(i).toFixed(1) + '" y="' + (cfg.height - 11) + '" text-anchor="middle" font-size="11" fill="' +
      PALETTE.soft + '">' + escapeSvg(p.label) + "</text>";
  });
  return svg + "</svg>";
}

// Grouped columns: two series side by side, e.g. exports vs imports.
function groupedChart(seriesA, seriesB, labelA, labelB, format, options) {
  const cfg = Object.assign({ width: 660, height: 300 }, options || {});
  const left = 52, right = 14, top = 28, bottom = 32;
  const plotW = cfg.width - left - right;
  const plotH = cfg.height - top - bottom;
  const all = seriesA.concat(seriesB).map((p) => p.value);
  const peak = Math.max.apply(null, all);
  const slot = plotW / seriesA.length;
  const barW = Math.min(30, slot * 0.26);
  let svg = '<svg viewBox="0 0 ' + cfg.width + " " + cfg.height + '" role="img" aria-label="Grouped column chart">';
  svg += gridLines(left, cfg.width - right, top, top + plotH, 4, (i) => format((peak * (4 - i)) / 4));
  seriesA.forEach((p, i) => {
    const cx = left + slot * i + slot / 2;
    const hA = (p.value / peak) * plotH;
    const hB = (seriesB[i].value / peak) * plotH;
    svg += '<rect x="' + (cx - barW - 3).toFixed(1) + '" y="' + (top + plotH - hA).toFixed(1) +
      '" width="' + barW + '" height="' + hA.toFixed(1) + '" rx="2" fill="' + PALETTE.main +
      '"><title>' + escapeSvg(labelA) + " " + escapeSvg(p.label) + ": " + escapeSvg(format(p.value)) + "</title></rect>";
    svg += '<rect x="' + (cx + 3).toFixed(1) + '" y="' + (top + plotH - hB).toFixed(1) +
      '" width="' + barW + '" height="' + hB.toFixed(1) + '" rx="2" fill="' + PALETTE.sand +
      '"><title>' + escapeSvg(labelB) + " " + escapeSvg(seriesB[i].label) + ": " + escapeSvg(format(seriesB[i].value)) + "</title></rect>";
    svg += '<text x="' + cx.toFixed(1) + '" y="' + (cfg.height - 11) + '" text-anchor="middle" font-size="11" fill="' +
      PALETTE.soft + '">' + escapeSvg(p.label) + "</text>";
  });
  svg += '<g font-size="12" fill="' + PALETTE.ink + '"><rect x="' + left + '" y="2" width="12" height="12" fill="' +
    PALETTE.main + '"/><text x="' + (left + 17) + '" y="13">' + escapeSvg(labelA) + '</text><rect x="' +
    (left + 110) + '" y="2" width="12" height="12" fill="' + PALETTE.sand + '"/><text x="' + (left + 127) +
    '" y="13">' + escapeSvg(labelB) + "</text></g>";
  return svg + "</svg>";
}

// Horizontal ranked bars. `rows` is [{label, value}].
function rankedBars(rows, format, options) {
  const cfg = Object.assign({ width: 660, rowHeight: 36 }, options || {});
  const left = 118, right = 96;
  const peak = Math.max.apply(null, rows.map((r) => r.value));
  const height = rows.length * cfg.rowHeight + 16;
  let svg = '<svg viewBox="0 0 ' + cfg.width + " " + height + '" role="img" aria-label="Ranked bar chart">';
  rows.forEach((r, i) => {
    const y = 10 + i * cfg.rowHeight;
    const w = ((cfg.width - left - right) * r.value) / peak;
    svg += '<text x="' + (left - 10) + '" y="' + (y + 16) + '" text-anchor="end" font-size="12" fill="' +
      PALETTE.ink + '">' + escapeSvg(r.label) + "</text>";
    svg += '<rect x="' + left + '" y="' + (y + 3) + '" width="' + w.toFixed(1) + '" height="20" rx="3" fill="' +
      (i === 0 ? PALETTE.accent : PALETTE.main) + '"><title>' + escapeSvg(r.label) + ": " +
      escapeSvg(format(r.value)) + "</title></rect>";
    svg += '<text x="' + (left + w + 9).toFixed(1) + '" y="' + (y + 18) + '" font-size="12" font-weight="700" fill="' +
      PALETTE.ink + '">' + escapeSvg(format(r.value)) + "</text>";
  });
  return svg + "</svg>";
}

// Donut with a centre figure and a note under it.
function ringChart(slices, centreTop, centreBottom) {
  const size = 260, cx = size / 2, cy = size / 2, radius = 90, thick = 36;
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  let svg = '<svg viewBox="0 0 ' + size + " " + size + '" role="img" aria-label="Donut chart">';
  let angle = -Math.PI / 2;
  slices.forEach((s) => {
    const frac = s.value / total;
    const start = angle;
    angle += frac * Math.PI * 2;
    const largeArc = frac > 0.5 ? 1 : 0;
    const x0 = cx + radius * Math.cos(start), y0 = cy + radius * Math.sin(start);
    const x1 = cx + radius * Math.cos(angle), y1 = cy + radius * Math.sin(angle);
    svg += '<path d="M ' + x0.toFixed(1) + " " + y0.toFixed(1) + " A " + radius + " " + radius + " 0 " + largeArc +
      " 1 " + x1.toFixed(1) + " " + y1.toFixed(1) + '" fill="none" stroke="' + s.color + '" stroke-width="' + thick +
      '"><title>' + escapeSvg(s.label) + ": " + s.value + "%</title></path>";
  });
  svg += '<text x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" font-size="13" fill="' + PALETTE.soft + '">' +
    escapeSvg(centreTop) + '</text>';
  svg += '<text x="' + cx + '" y="' + (cy + 17) + '" text-anchor="middle" font-size="21" font-weight="800" fill="' +
    PALETTE.ink + '">' + escapeSvg(centreBottom) + "</text>";
  return svg + "</svg>";
}
