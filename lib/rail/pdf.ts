import { calcSideSummary, sum } from "./allocation";
import { MONTHS, actKey, dayOfIso } from "./constants";
import { OPS } from "./types";
import type { DailyXlsxOptions } from "./xlsx";

function fmtThaiFromIsoOrDate(val?: string): string {
  if (!val) return "";
  const isoPart = val.slice(0, 10);
  const [y, m, d] = isoPart.split("-").map(Number);
  if (!y || !m || !d || !MONTHS[m - 1]) return "";
  return `${d} ${MONTHS[m - 1]} ${y + 543}`;
}

function dataUrlToBytes(dataUrl: string): Uint8Array<ArrayBuffer> {
  const base64 = dataUrl.split(",")[1] || "";
  const bin = atob(base64);
  const buf = new ArrayBuffer(bin.length);
  const bytes = new Uint8Array(buf);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

function buildSingleImagePdf(
  jpegBytes: Uint8Array<ArrayBuffer>,
  imgW: number,
  imgH: number
): Blob {
  // A4 Portrait in PDF points (72 dpi): 595.28 x 841.89
  const pageW = 595.28;
  const pageH = 841.89;
  const enc = new TextEncoder();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  const offsets: number[] = [];
  let pos = 0;

  const pushStr = (s: string) => {
    const b = enc.encode(s) as Uint8Array<ArrayBuffer>;
    chunks.push(b);
    pos += b.length;
  };
  const pushBytes = (b: Uint8Array<ArrayBuffer>) => {
    chunks.push(b);
    pos += b.length;
  };

  pushStr("%PDF-1.4\n");
  pushBytes(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

  const startObj = (id: number) => {
    offsets[id] = pos;
    pushStr(`${id} 0 obj\n`);
  };

  startObj(1);
  pushStr("<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  startObj(2);
  pushStr("<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");

  startObj(3);
  pushStr(
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  startObj(4);
  pushStr(
    `<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr("\nendstream\nendobj\n");

  const contentStream = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im0 Do\nQ\n`;
  startObj(5);
  pushStr(
    `<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`
  );

  const xrefStart = pos;
  pushStr("xref\n0 6\n0000000000 65535 f \n");
  for (let id = 1; id <= 5; id++) {
    pushStr(`${String(offsets[id]).padStart(10, "0")} 00000 n \n`);
  }
  pushStr(
    `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`
  );

  return new Blob(chunks, { type: "application/pdf" });
}

export async function makeDailyPdf({
  date,
  outRows,
  inRows,
  actuals = {},
  notes = {},
  quota,
  expected,
  bookedAt,
}: DailyXlsxOptions): Promise<Blob> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }

  // A4 Portrait at ~200 DPI
  const W = 1654;
  const H = 2339;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");

  const bodyFont =
    typeof window !== "undefined"
      ? getComputedStyle(document.body).fontFamily
      : '"TH Sarabun PSK", Tahoma, sans-serif';

  const setFont = (size: number, bold = false) => {
    ctx.font = `${bold ? "bold " : ""}${size}px ${bodyFont}`;
  };

  // White page background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = "middle";

  const marginX = 55;
  const tableW = W - marginX * 2; // 1544
  const halfW = tableW / 2; // 772
  const colWidths = [83, 87, 91, 73, 96, 73, 96, 73, 100]; // sum = 772

  const colX = (sideOffset: number, colIdx: number) => {
    let x = marginX + sideOffset * halfW;
    for (let i = 0; i < colIdx; i++) x += colWidths[i];
    return x;
  };

  // Row 1: Booked date top-right
  const bookedText = fmtThaiFromIsoOrDate(bookedAt);
  if (bookedText) {
    setFont(20, false);
    ctx.fillStyle = "#1a0e01";
    ctx.textAlign = "right";
    ctx.fillText(`ทำการจองเมื่อวันที่ ${bookedText}`, marginX + tableW, 54);
  }

  // Row 2: Two-tone centered title
  let dateTitleSuffix = "";
  if (date) {
    const [y, mo, d] = date.split("-").map(Number);
    if (y && mo && d && MONTHS[mo - 1]) {
      dateTitleSuffix = `${dayOfIso(date)}ที่ ${d} ${MONTHS[mo - 1]} ${
        y + 543
      }`;
    }
  }
  const titlePrefix = "บันทึกการจองแคร่ประจำวัน";
  setFont(34, true);
  const w1 = ctx.measureText(titlePrefix).width;
  const w2 = dateTitleSuffix ? ctx.measureText(dateTitleSuffix).width : 0;
  const startTitleX = (W - (w1 + w2)) / 2;
  ctx.textAlign = "left";
  ctx.fillStyle = "#1a0e01";
  ctx.fillText(titlePrefix, startTitleX, 98);
  if (dateTitleSuffix) {
    ctx.fillStyle = "#c81e2b";
    ctx.fillText(dateTitleSuffix, startTitleX + w1, 98);
  }

  const drawBox = (
    x: number,
    y: number,
    w: number,
    h: number,
    fill?: string,
    sides: { t?: boolean; b?: boolean; l?: boolean; r?: boolean } = {
      t: true,
      b: true,
      l: true,
      r: true,
    }
  ) => {
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fillRect(x, y, w, h);
    }
    ctx.strokeStyle = "#333333";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    if (sides.t) {
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y);
    }
    if (sides.b) {
      ctx.moveTo(x, y + h);
      ctx.lineTo(x + w, y + h);
    }
    if (sides.l) {
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + h);
    }
    if (sides.r) {
      ctx.moveTo(x + w, y);
      ctx.lineTo(x + w, y + h);
    }
    ctx.stroke();
  };

  const drawText = (
    text: string,
    x: number,
    y: number,
    size: number,
    color = "#1a0e01",
    bold = false,
    align: CanvasTextAlign = "center"
  ) => {
    setFont(size, bold);
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
  };

  // Headers (Rows 3-4)
  const headY = 132;
  const headH1 = 34;
  const headH2 = 34;
  const headH = headH1 + headH2;

  [0, 1].forEach((side) => {
    const x0 = colX(side, 0);
    drawBox(x0, headY, colWidths[0], headH, "#f7f7f7");
    drawText("ขบวน", x0 + colWidths[0] / 2, headY + headH / 2, 22, "#1a0e01", true);

    const x1 = colX(side, 1);
    drawBox(x1, headY, colWidths[1], headH, "#f7f7f7");
    drawText("เวลา", x1 + colWidths[1] / 2, headY + headH / 2, 22, "#1a0e01", true);

    const x2 = colX(side, 2);
    const w23 = colWidths[2] + colWidths[3];
    drawBox(x2, headY, w23, headH1, "#f7f7f7");
    drawText("บริษัท/โควตา", x2 + w23 / 2, headY + headH1 / 2, 21, "#1a0e01", true);
    drawBox(x2, headY + headH1, colWidths[2], headH2, "#f7f7f7");
    drawText("บริษัท", x2 + colWidths[2] / 2, headY + headH1 + headH2 / 2, 20, "#1a0e01", true);
    drawBox(x2 + colWidths[2], headY + headH1, colWidths[3], headH2, "#f7f7f7");
    drawText("บทต.", x2 + colWidths[2] + colWidths[3] / 2, headY + headH1 + headH2 / 2, 20, "#1a0e01", true);

    const x4 = colX(side, 4);
    const w45 = colWidths[4] + colWidths[5];
    drawBox(x4, headY, w45, headH1, "#e2efda");
    drawText("จอง", x4 + w45 / 2, headY + headH1 / 2, 22, "#1a0e01", true);
    drawBox(x4, headY + headH1, colWidths[4], headH2, "#e2efda");
    drawText("บริษัท", x4 + colWidths[4] / 2, headY + headH1 + headH2 / 2, 20, "#1a0e01", true);
    drawBox(x4 + colWidths[4], headY + headH1, colWidths[5], headH2, "#e2efda");
    drawText("บทต.", x4 + colWidths[4] + colWidths[5] / 2, headY + headH1 + headH2 / 2, 20, "#1a0e01", true);

    const x6 = colX(side, 6);
    const w67 = colWidths[6] + colWidths[7];
    drawBox(x6, headY, w67, headH1, "#fce4e6");
    drawText("บรรทุกจริง", x6 + w67 / 2, headY + headH1 / 2, 22, "#1a0e01", true);
    drawBox(x6, headY + headH1, colWidths[6], headH2, "#fce4e6");
    drawText("บริษัท", x6 + colWidths[6] / 2, headY + headH1 + headH2 / 2, 20, "#1a0e01", true);
    drawBox(x6 + colWidths[6], headY + headH1, colWidths[7], headH2, "#fce4e6");
    drawText("บทต.", x6 + colWidths[6] + colWidths[7] / 2, headY + headH1 + headH2 / 2, 20, "#1a0e01", true);

    const x8 = colX(side, 8);
    drawBox(x8, headY, colWidths[8], headH, "#f7f7f7");
    drawText("ท่า", x8 + colWidths[8] / 2, headY + headH * 0.34, 21, "#1a0e01", true);
    drawText(
      side === 0 ? "ขนลง" : "ขนขึ้น",
      x8 + colWidths[8] / 2,
      headY + headH * 0.68,
      21,
      "#1a0e01",
      true
    );
  });

  // Train rows
  const rowCount = Math.max(outRows.length, inRows.length);
  const subH = 34;
  const blockH = subH * 3; // 102
  const bodyStartY = headY + headH;

  for (let i = 0; i < rowCount; i++) {
    const by = bodyStartY + i * blockH;
    (
      [
        [0, outRows[i]],
        [1, inRows[i]],
      ] as const
    ).forEach(([side, row]) => {
      if (!row) return;
      const no = row.trainNo;

      // Train number
      const x0 = colX(side, 0);
      drawBox(x0, by, colWidths[0], blockH);
      drawText(String(no), x0 + colWidths[0] / 2, by + blockH / 2, 22);

      // Time (blank)
      drawBox(colX(side, 1), by, colWidths[1], blockH);

      // Quota ref (blank)
      drawBox(colX(side, 2), by, colWidths[2], blockH);
      drawBox(colX(side, 3), by, colWidths[3], blockH);

      // Booked (green) & Actual (pink)
      const x4 = colX(side, 4);
      const x5 = colX(side, 5);
      const x6 = colX(side, 6);
      const x7 = colX(side, 7);
      drawBox(x4, by, colWidths[4], blockH, "#e2efda");
      drawBox(x5, by, colWidths[5], blockH, "#e2efda");
      drawBox(x6, by, colWidths[6], blockH, "#fce4e6");
      drawBox(x7, by, colWidths[7], blockH, "#fce4e6");

      if (row.off) {
        const spanCenter = x4 + (colWidths[4] + colWidths[5] + colWidths[6] + colWidths[7]) / 2;
        drawText("งดเดิน", spanCenter, by + blockH / 2, 30, "#c81e2b", true);
      } else {
        for (let k = 0; k < 3; k++) {
          const cy = by + k * subH + subH / 2;
          const p = row.parts?.[k];
          if (p && p.op !== null) {
            drawText(OPS[p.op], x4 + colWidths[4] / 2, cy, 21, "#1f4e79", true);
          }
          if (p && p.qty !== null && !Number.isNaN(p.qty)) {
            drawText(String(p.qty), x5 + colWidths[5] / 2, cy, 21, "#1f4e79", true);
          }
          const ac = actuals[actKey(no, k)] || { comp: "", qty: "" };
          if (ac.comp.trim()) {
            drawText(ac.comp, x6 + colWidths[6] / 2, cy, 21, "#1a0e01", false);
          }
          if (ac.qty.trim()) {
            drawText(ac.qty, x7 + colWidths[7] / 2, cy, 21, "#1a0e01", false);
          }
        }
      }

      // Port / Note
      const x8 = colX(side, 8);
      drawBox(x8, by, colWidths[8], blockH);
      const nt = (notes[no] || "").trim();
      if (nt) {
        drawText(nt.slice(0, 14), x8 + colWidths[8] / 2, by + blockH / 2, 18);
      }
    });
  }

  // Bottom Summary Rows
  const sumY = bodyStartY + rowCount * blockH;
  const sumH = 38;
  const so = calcSideSummary(outRows, actuals);
  const si = calcSideSummary(inRows, actuals);
  const hasQuota = Array.isArray(quota) && quota.length === 4;
  const quotaTot = hasQuota ? sum(quota) : 0;
  const quota65Tot = hasQuota ? Math.round(quotaTot * 0.65) : 0;

  (
    [
      [0, so],
      [1, si],
    ] as const
  ).forEach(([side, sSide]) => {
    // Row 1: รวมโควตา
    const x0 = colX(side, 0);
    const w02 = colWidths[0] + colWidths[1] + colWidths[2];
    drawBox(x0, sumY, w02, sumH);
    drawText("รวมโควตา", x0 + w02 / 2, sumY + sumH / 2, 21, "#c81e2b", true);

    const x3 = colX(side, 3);
    drawBox(x3, sumY, colWidths[3], sumH);
    if (hasQuota) {
      drawText(String(quotaTot), x3 + colWidths[3] / 2, sumY + sumH / 2, 21, "#c81e2b", true);
    }

    const x4 = colX(side, 4);
    drawBox(x4, sumY, colWidths[4], sumH, "#e2efda");
    drawText("จอง", x4 + colWidths[4] / 2, sumY + sumH / 2, 21, "#c81e2b", true);

    const x5 = colX(side, 5);
    drawBox(x5, sumY, colWidths[5], sumH, "#e2efda");
    drawText(String(sSide.bookTot), x5 + colWidths[5] / 2, sumY + sumH / 2, 21, "#c81e2b", true);

    const x6 = colX(side, 6);
    drawBox(x6, sumY, colWidths[6], sumH, "#fce4e6");
    drawText("บ.จริง", x6 + colWidths[6] / 2, sumY + sumH / 2, 21, "#c81e2b", true);

    const x7 = colX(side, 7);
    drawBox(x7, sumY, colWidths[7], sumH, "#fce4e6");
    drawText(String(sSide.actTot), x7 + colWidths[7] / 2, sumY + sumH / 2, 21, "#c81e2b", true);

    drawBox(colX(side, 8), sumY, colWidths[8], sumH);

    // Row 2: Load Factor
    const y2 = sumY + sumH;
    const w04 = w02 + colWidths[3] + colWidths[4];
    drawBox(x0, y2, w04, sumH);
    drawText("Load Factor", x0 + w04 / 2, y2 + sumH / 2, 21, "#c81e2b", true);

    drawBox(x5, y2, colWidths[5], sumH, "#e2efda");
    const bookLF =
      hasQuota && quotaTot > 0
        ? ((sSide.bookTot / quotaTot) * 100).toFixed(1)
        : "0.0";
    drawText(bookLF, x5 + colWidths[5] / 2, y2 + sumH / 2, 21, "#c81e2b", true);

    drawBox(x6, y2, colWidths[6], sumH, "#fce4e6");
    const actVsBookLF =
      sSide.bookTot > 0
        ? ((sSide.actTot / sSide.bookTot) * 100).toFixed(1)
        : "0.0";
    drawText(actVsBookLF, x6 + colWidths[6] / 2, y2 + sumH / 2, 21, "#c81e2b", true);

    drawBox(x7, y2, colWidths[7], sumH, "#fce4e6");
    const actLF =
      hasQuota && quotaTot > 0
        ? ((sSide.actTot / quotaTot) * 100).toFixed(1)
        : "0.0";
    drawText(actLF, x7 + colWidths[7] / 2, y2 + sumH / 2, 21, "#c81e2b", true);

    drawBox(colX(side, 8), y2, colWidths[8], sumH);
  });

  // Row 3: 65% / ลด/เพิ่ม
  const y3 = sumY + sumH * 2;
  // Left
  drawBox(colX(0, 0), y3, colWidths[0] + colWidths[1] + colWidths[2], sumH);
  drawText(
    "65%",
    colX(0, 0) + (colWidths[0] + colWidths[1] + colWidths[2]) / 2,
    y3 + sumH / 2,
    21,
    "#1a0e01",
    true
  );
  drawBox(colX(0, 3), y3, colWidths[3], sumH);
  drawText("-", colX(0, 3) + colWidths[3] / 2, y3 + sumH / 2, 21, "#1a0e01", true);
  drawBox(colX(0, 4), y3, colWidths[4], sumH);
  if (hasQuota) {
    drawText(String(quota65Tot), colX(0, 4) + colWidths[4] / 2, y3 + sumH / 2, 21, "#1a0e01", true);
  }
  drawBox(colX(0, 5), y3, colWidths[5], sumH);
  drawBox(colX(0, 6), y3, colWidths[6], sumH);
  drawText("โควตา", colX(0, 6) + colWidths[6] / 2, y3 + sumH / 2, 20, "#1a0e01", true);
  drawBox(colX(0, 7), y3, colWidths[7], sumH);
  drawText("จอง", colX(0, 7) + colWidths[7] / 2, y3 + sumH / 2, 20, "#1a0e01", true);
  drawBox(colX(0, 8), y3, colWidths[8], sumH);
  drawText("ขึ้นจริง", colX(0, 8) + colWidths[8] / 2, y3 + sumH / 2, 20, "#1a0e01", true);

  // Right
  drawBox(colX(1, 0), y3, colWidths[0], sumH);
  drawText("ลด/เพิ่ม", colX(1, 0) + colWidths[0] / 2, y3 + sumH / 2, 20, "#1a0e01", true);
  drawBox(colX(1, 1), y3, colWidths[1] + colWidths[2], sumH);
  drawText(
    "65%",
    colX(1, 1) + (colWidths[1] + colWidths[2]) / 2,
    y3 + sumH / 2,
    21,
    "#1a0e01",
    true
  );
  drawBox(colX(1, 3), y3, colWidths[3], sumH);
  drawText("-", colX(1, 3) + colWidths[3] / 2, y3 + sumH / 2, 21, "#1a0e01", true);
  drawBox(colX(1, 4), y3, colWidths[4], sumH);
  if (hasQuota) {
    drawText(String(quota65Tot), colX(1, 4) + colWidths[4] / 2, y3 + sumH / 2, 21, "#1a0e01", true);
  }
  drawBox(colX(1, 5), y3, colWidths[5], sumH);
  drawBox(colX(1, 6), y3, colWidths[6], sumH);
  drawText("โควตา", colX(1, 6) + colWidths[6] / 2, y3 + sumH / 2, 20, "#1a0e01", true);
  drawBox(colX(1, 7), y3, colWidths[7], sumH);
  drawText("จอง", colX(1, 7) + colWidths[7] / 2, y3 + sumH / 2, 20, "#1a0e01", true);
  drawBox(colX(1, 8), y3, colWidths[8], sumH);
  drawText("ขึ้นจริง", colX(1, 8) + colWidths[8] / 2, y3 + sumH / 2, 20, "#1a0e01", true);

  // Bottom-left quota summary (borderless)
  const bStartY = y3 + sumH + 22;
  const bRowH = 34;
  drawText("โควตา", colX(0, 1) + colWidths[1] / 2, bStartY, 21);
  drawText("ออก", colX(0, 1) + colWidths[1] / 2, bStartY + bRowH, 21);

  OPS.forEach((op, idx) => {
    const ry = bStartY + idx * bRowH;
    drawText(op, colX(0, 2) + 8, ry, 21, "#1a0e01", false, "left");
    if (hasQuota) {
      drawText(String(quota[idx]), colX(0, 3) + colWidths[3] / 2, ry, 21);
      drawText(
        String(Math.round(quota[idx] * 0.65)),
        colX(0, 4) + colWidths[4] / 2,
        ry,
        21
      );
      if (quotaTot > 0) {
        drawText(
          ((quota[idx] / quotaTot) * 100).toFixed(1),
          colX(0, 5) + colWidths[5] / 2,
          ry,
          21
        );
      }
    }
    if (expected && expected.length === 4) {
      drawText(String(expected[idx]), colX(0, 6) + colWidths[6] / 2, ry, 21, "#1f4e79");
    }
    drawText(String(so.book[idx]), colX(0, 7) + colWidths[7] / 2, ry, 21, "#1f4e79");
    if (so.actTot > 0) {
      drawText(String(so.act[idx]), colX(0, 8) + colWidths[8] / 2, ry, 21);
    }
  });

  const ryTot = bStartY + 4 * bRowH;
  drawText("รวม", colX(0, 2) + colWidths[2] / 2, ryTot, 21, "#1a0e01", true);
  if (hasQuota) {
    drawText(String(quotaTot), colX(0, 3) + colWidths[3] / 2, ryTot, 21, "#1a0e01", true);
    drawText(String(quota65Tot), colX(0, 4) + colWidths[4] / 2, ryTot, 21, "#1a0e01", true);
    if (quotaTot > 0) {
      drawText("100.0", colX(0, 5) + colWidths[5] / 2, ryTot, 21, "#1a0e01", true);
    }
  }
  if (expected && expected.length === 4) {
    drawText(String(sum(expected)), colX(0, 6) + colWidths[6] / 2, ryTot, 21, "#1f4e79", true);
  }
  drawText(String(so.bookTot), colX(0, 7) + colWidths[7] / 2, ryTot, 21, "#1f4e79", true);
  if (so.actTot > 0) {
    drawText(String(so.actTot), colX(0, 8) + colWidths[8] / 2, ryTot, 21, "#1a0e01", true);
  }
  drawText("บทต.", colX(1, 0) + 8, ryTot, 21, "#1a0e01", false, "left");

  const jpegDataUrl = canvas.toDataURL("image/jpeg", 0.94);
  const jpegBytes = dataUrlToBytes(jpegDataUrl);
  return buildSingleImagePdf(jpegBytes, W, H);
}
