/* Canvas charts for the explainability visualizations. */

function setupCanvas(canvas, cssWidth, cssHeight) {
  const dpr = window.devicePixelRatio || 1;
  canvas.style.width = `${cssWidth}px`;
  canvas.style.height = `${cssHeight}px`;
  canvas.width = cssWidth * dpr;
  canvas.height = cssHeight * dpr;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.font = "12px -apple-system, Segoe UI, sans-serif";
  return ctx;
}

function heatColor(value) {
  const stops = [
    [241, 245, 249],
    [148, 163, 184],
    [15, 27, 38],
  ];
  const t = Math.max(0, Math.min(1, value)) * (stops.length - 1);
  const i = Math.min(Math.floor(t), stops.length - 2);
  const f = t - i;
  const color = stops[i].map((start, index) =>
    Math.round(start + (stops[i + 1][index] - start) * f),
  );
  return `rgb(${color[0]},${color[1]},${color[2]})`;
}

export function drawChannelBars(canvas, channelImportance, topChannels, width) {
  const rows = [...channelImportance].sort((a, b) => b.importance - a.importance);
  const labelW = 90, rightPad = 60, rowH = 22, top = 10;
  const height = top + rows.length * rowH + 10;
  const ctx = setupCanvas(canvas, width, height);
  const barMax = width - labelW - rightPad;

  rows.forEach((row, i) => {
    const y = top + i * rowH;
    const isTop = topChannels.includes(row.channel);

    ctx.fillStyle = isTop ? "#0f1b26" : "#64748b";
    ctx.textAlign = "right";
    ctx.font = isTop ? "600 12px -apple-system, sans-serif" : "12px -apple-system, sans-serif";
    ctx.fillText(row.channel, labelW - 10, y + 14);

    const barWidth = Math.max(2, row.importance * barMax);
    ctx.fillStyle = isTop ? "#c2410c" : "#cbd5e1";
    ctx.fillRect(labelW, y + 4, barWidth, 14);

    ctx.fillStyle = "#64748b";
    ctx.textAlign = "left";
    ctx.font = "12px -apple-system, sans-serif";
    ctx.fillText(row.importance.toFixed(3), labelW + barWidth + 8, y + 14);
  });
}

export function drawTimeChart(canvas, timeImportance, regions, width) {
  const height = 240;
  const left = 40, right = 12, top = 12, bottom = 30;
  const ctx = setupCanvas(canvas, width, height);

  const plotW = width - left - right;
  const plotH = height - top - bottom;
  const n = timeImportance.length;
  const xAt = (i) => left + (i / (n - 1)) * plotW;
  const yAt = (value) => top + plotH - value * plotH;

  regions.forEach((region) => {
    ctx.fillStyle = "rgba(194,65,12,0.12)";
    ctx.fillRect(xAt(region.start), top, xAt(region.end) - xAt(region.start), plotH);
  });

  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1;
  [0, 0.5, 1].forEach((value) => {
    ctx.beginPath();
    ctx.moveTo(left, yAt(value));
    ctx.lineTo(width - right, yAt(value));
    ctx.stroke();
    ctx.fillStyle = "#64748b";
    ctx.textAlign = "right";
    ctx.fillText(value.toFixed(1), left - 8, yAt(value) + 4);
  });

  ctx.beginPath();
  ctx.moveTo(xAt(0), yAt(0));
  timeImportance.forEach((value, i) => ctx.lineTo(xAt(i), yAt(value)));
  ctx.lineTo(xAt(n - 1), yAt(0));
  ctx.closePath();
  ctx.fillStyle = "rgba(15,27,38,0.08)";
  ctx.fill();

  ctx.beginPath();
  timeImportance.forEach((value, i) => i
    ? ctx.lineTo(xAt(i), yAt(value))
    : ctx.moveTo(xAt(i), yAt(value)));
  ctx.strokeStyle = "#0f1b26";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#64748b";
  ctx.textAlign = "center";
  [0, 1, 2, 3, 4].forEach((sec) => {
    const i = Math.min(n - 1, Math.round((sec / 4) * (n - 1)));
    ctx.fillText(`${sec}s`, xAt(i), height - 10);
  });
}

export function drawHeatmap(canvas, heatmap, channels) {
  const rows = heatmap.length;
  const cols = channels.length;
  const labelH = 74, leftAxis = 40, cellW = 28, cellH = 6;
  const width = leftAxis + cols * cellW + 10;
  const height = labelH + rows * cellH + 24;
  const ctx = setupCanvas(canvas, width, height);

  ctx.save();
  ctx.fillStyle = "#64748b";
  channels.forEach((name, column) => {
    ctx.save();
    ctx.translate(leftAxis + column * cellW + cellW / 2 + 4, labelH - 8);
    ctx.rotate(-Math.PI / 3);
    ctx.textAlign = "left";
    ctx.fillText(name, 0, 0);
    ctx.restore();
  });
  ctx.restore();

  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < cols; column++) {
      ctx.fillStyle = heatColor(heatmap[row][column]);
      ctx.fillRect(leftAxis + column * cellW, labelH + row * cellH, cellW - 1, cellH - 0.5);
    }
  }

  ctx.fillStyle = "#64748b";
  ctx.textAlign = "right";
  [0, 1, 2, 3, 4].forEach((sec) => {
    const row = Math.min(rows, Math.round((sec / 4) * rows));
    ctx.fillText(`${sec}s`, leftAxis - 8, labelH + row * cellH + 4);
  });
}
