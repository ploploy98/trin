import { calcSideSummary, sum } from "./allocation";
import { MONTHS, actKey, dayOfIso, fmtThaiDate } from "./constants";
import {
  OPS,
  type ActualMap,
  type NoteMap,
  type StatsAggregate,
  type TrainRow,
} from "./types";

const XLSX_MIME =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

function crc32(b: Uint8Array): number {
  let crc = -1;
  for (let i = 0; i < b.length; i++) {
    crc ^= b[i];
    for (let k = 0; k < 8; k++) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return (crc ^ -1) >>> 0;
}

function zipStore(files: Array<[string, string]>): Blob {
  const enc = new TextEncoder();
  const parts: BlobPart[] = [];
  const cen: Array<[Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>]> = [];
  let off = 0;
  const u16 = (v: number) => [v & 255, (v >> 8) & 255];
  const u32 = (v: number) => [
    v & 255,
    (v >> 8) & 255,
    (v >> 16) & 255,
    (v >> 24) & 255,
  ];

  files.forEach(([name, content]) => {
    const nb = enc.encode(name);
    const d = enc.encode(content);
    const c = crc32(d);
    const lh = new Uint8Array([
      0x50,
      0x4b,
      3,
      4,
      ...u16(20),
      ...u16(0x0800),
      ...u16(0),
      ...u16(0),
      ...u16(0x21),
      ...u32(c),
      ...u32(d.length),
      ...u32(d.length),
      ...u16(nb.length),
      ...u16(0),
    ]);
    parts.push(lh, nb, d);
    cen.push([
      new Uint8Array([
        0x50,
        0x4b,
        1,
        2,
        ...u16(20),
        ...u16(20),
        ...u16(0x0800),
        ...u16(0),
        ...u16(0),
        ...u16(0x21),
        ...u32(c),
        ...u32(d.length),
        ...u32(d.length),
        ...u16(nb.length),
        ...u16(0),
        ...u16(0),
        ...u16(0),
        ...u16(0),
        ...u32(0),
        ...u32(off),
      ]),
      nb,
    ]);
    off += lh.length + nb.length + d.length;
  });

  let csz = 0;
  cen.forEach(([h, n]) => {
    parts.push(h, n);
    csz += h.length + n.length;
  });
  parts.push(
    new Uint8Array([
      0x50,
      0x4b,
      5,
      6,
      0,
      0,
      0,
      0,
      ...u16(files.length),
      ...u16(files.length),
      ...u32(csz),
      ...u32(off),
      0,
      0,
    ])
  );
  return new Blob(parts, { type: XLSX_MIME });
}

const escXml = (s: string): string =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] || c)
  );

function colName(c: number): string {
  return String.fromCharCode(65 + c);
}

function fmtThaiFromIsoOrDate(val?: string): string {
  if (!val) return "";
  const isoPart = val.slice(0, 10);
  const [y, m, d] = isoPart.split("-").map(Number);
  if (!y || !m || !d || !MONTHS[m - 1]) return "";
  return `${d} ${MONTHS[m - 1]} ${y + 543}`;
}

export interface DailyXlsxOptions {
  date: string;
  outRows: TrainRow[];
  inRows: TrainRow[];
  actuals?: ActualMap;
  notes?: NoteMap;
  quota?: readonly number[];
  expected?: readonly number[];
  bookedAt?: string;
}

export function makeXlsx({
  date,
  outRows,
  inRows,
  actuals = {},
  notes = {},
  quota,
  expected,
  bookedAt,
}: DailyXlsxOptions): Blob {
  const getA = (no: number, k: number) =>
    actuals[actKey(no, k)] || { comp: "", qty: "" };
  const getN = (no: number) => notes[no] || "";

  const grid: Record<number, Record<number, string>> = {};
  const merges: string[] = [
    "M1:R1",
    "A2:R2",
  ];

  const put = (r: number, c: number, xml: string) => {
    (grid[r] = grid[r] || {})[c] = xml;
  };
  const S = (r: number, c: number, s: number, t: string) =>
    put(
      r,
      c,
      `<c r="${colName(c)}${r}" s="${s}" t="inlineStr"><is><t>${escXml(
        t
      )}</t></is></c>`
    );
  const N = (r: number, c: number, s: number, v: number) =>
    put(r, c, `<c r="${colName(c)}${r}" s="${s}"><v>${v}</v></c>`);
  const F = (r: number, c: number, s: number, formula: string, v: number) =>
    put(
      r,
      c,
      `<c r="${colName(c)}${r}" s="${s}"><f>${escXml(
        formula
      )}</f><v>${v}</v></c>`
    );
  const E = (r: number, c: number, s: number) =>
    put(r, c, `<c r="${colName(c)}${r}" s="${s}"/>`);

  // Row 1: Booked date top right
  const bookedText = fmtThaiFromIsoOrDate(bookedAt);
  if (bookedText) {
    S(1, 12, 2, `ทำการจองเมื่อวันที่ ${bookedText}`);
  } else {
    E(1, 12, 2);
  }
  for (let c = 13; c <= 17; c++) E(1, c, 2);

  // Row 2: Two-tone title (black + red)
  let dateTitleSuffix = "";
  if (date) {
    const [y, mo, d] = date.split("-").map(Number);
    if (y && mo && d && MONTHS[mo - 1]) {
      dateTitleSuffix = `${dayOfIso(date)}ที่ ${d} ${MONTHS[mo - 1]} ${
        y + 543
      }`;
    }
  }
  put(
    2,
    0,
    `<c r="A2" s="1" t="inlineStr"><is><r><rPr><b/><sz val="18"/><color rgb="FF1A0E01"/><rFont val="TH Sarabun PSK"/></rPr><t>บันทึกการจองแคร่ประจำวัน</t></r>${
      dateTitleSuffix
        ? `<r><rPr><b/><sz val="18"/><color rgb="FFC81E2B"/><rFont val="TH Sarabun PSK"/></rPr><t>${escXml(
            dateTitleSuffix
          )}</t></r>`
        : ""
    }</is></c>`
  );
  for (let c = 1; c <= 17; c++) E(2, c, 1);

  // Rows 3-4: Table headers for Left (0..8) and Right (9..17)
  [0, 9].forEach((o) => {
    S(3, o, 3, "ขบวน");
    E(4, o, 3);
    merges.push(`${colName(o)}3:${colName(o)}4`);

    S(3, o + 1, 3, "เวลา");
    E(4, o + 1, 3);
    merges.push(`${colName(o + 1)}3:${colName(o + 1)}4`);

    S(3, o + 2, 3, "บริษัท/โควตา");
    E(3, o + 3, 3);
    merges.push(`${colName(o + 2)}3:${colName(o + 3)}3`);
    S(4, o + 2, 3, "บริษัท");
    S(4, o + 3, 3, "บทต.");

    S(3, o + 4, 4, "จอง");
    E(3, o + 5, 4);
    merges.push(`${colName(o + 4)}3:${colName(o + 5)}3`);
    S(4, o + 4, 4, "บริษัท");
    S(4, o + 5, 4, "บทต.");

    S(3, o + 6, 5, "บรรทุกจริง");
    E(3, o + 7, 5);
    merges.push(`${colName(o + 6)}3:${colName(o + 7)}3`);
    S(4, o + 6, 5, "บริษัท");
    S(4, o + 7, 5, "บทต.");

    S(3, o + 8, 3, o === 0 ? "ท่า\nขนลง" : "ท่า\nขนขึ้น");
    E(4, o + 8, 3);
    merges.push(`${colName(o + 8)}3:${colName(o + 8)}4`);
  });

  // Style helper for 3-row block position k (0=top, 1=mid, 2=bot)
  // Base styles:
  // White normal: top=6, mid=7, bot=8
  // Green bold blue (booked): top=9, mid=10, bot=11
  // Pink normal (actual): top=12, mid=13, bot=14
  // Off green centerContinuous: mid=15, top=9, bot=11
  // Off pink centerContinuous: mid=16, top=12, bot=14
  const rowCount = Math.max(outRows.length, inRows.length);
  for (let i = 0; i < rowCount; i++) {
    const r0 = 5 + 3 * i;
    (
      [
        [0, outRows[i]],
        [9, inRows[i]],
      ] as const
    ).forEach(([o, row]) => {
      if (!row) return;
      const no = row.trainNo;

      // Train No (merged 3 rows)
      N(r0, o, 6, no);
      E(r0 + 1, o, 7);
      E(r0 + 2, o, 8);
      merges.push(`${colName(o)}${r0}:${colName(o)}${r0 + 2}`);

      // Time (merged 3 rows, left blank because app has no time data)
      E(r0, o + 1, 6);
      E(r0 + 1, o + 1, 7);
      E(r0 + 2, o + 1, 8);
      merges.push(`${colName(o + 1)}${r0}:${colName(o + 1)}${r0 + 2}`);

      // Quota ref columns (left blank because app has no per-train baseline quota schedule)
      for (let k = 0; k < 3; k++) {
        E(r0 + k, o + 2, 6 + k);
        E(r0 + k, o + 3, 6 + k);
      }

      if (row.off) {
        // Row k=0 & k=2 empty with green/pink fills
        E(r0, o + 4, 9);
        E(r0, o + 5, 9);
        E(r0, o + 6, 12);
        E(r0, o + 7, 12);

        // Middle row k=1: "งดเดิน" centered across E..H / N..Q keeping green & pink fills
        S(r0 + 1, o + 4, 15, "งดเดิน");
        E(r0 + 1, o + 5, 15);
        E(r0 + 1, o + 6, 16);
        E(r0 + 1, o + 7, 16);

        E(r0 + 2, o + 4, 11);
        E(r0 + 2, o + 5, 11);
        E(r0 + 2, o + 6, 14);
        E(r0 + 2, o + 7, 14);
      } else {
        for (let k = 0; k < 3; k++) {
          const p = row.parts?.[k];
          if (p && p.op !== null) {
            S(r0 + k, o + 4, 9 + k, OPS[p.op]);
          } else {
            E(r0 + k, o + 4, 9 + k);
          }
          if (p && p.qty !== null && !Number.isNaN(p.qty)) {
            N(r0 + k, o + 5, 9 + k, p.qty);
          } else {
            E(r0 + k, o + 5, 9 + k);
          }

          const ac = getA(no, k);
          if (ac.comp.trim() !== "") {
            S(r0 + k, o + 6, 12 + k, ac.comp);
          } else {
            E(r0 + k, o + 6, 12 + k);
          }
          if (ac.qty.trim() !== "") {
            const v = Number(ac.qty);
            if (!Number.isNaN(v)) N(r0 + k, o + 7, 12 + k, v);
            else S(r0 + k, o + 7, 12 + k, ac.qty);
          } else {
            E(r0 + k, o + 7, 12 + k);
          }
        }
      }

      // Port/Note column (merged 3 rows, left blank when no note)
      const nt = getN(no);
      if (nt.trim() !== "") S(r0, o + 8, 6, nt);
      else E(r0, o + 8, 6);
      E(r0 + 1, o + 8, 7);
      E(r0 + 2, o + 8, 8);
      merges.push(`${colName(o + 8)}${r0}:${colName(o + 8)}${r0 + 2}`);
    });
  }

  // Bottom Summary Rows (starting right after train blocks)
  const lastTrainRow = 4 + 3 * rowCount;
  const rTot = lastTrainRow + 1;
  const rLF = lastTrainRow + 2;
  const r65 = lastTrainRow + 3;
  const rSumStart = lastTrainRow + 4;

  const so = calcSideSummary(outRows, actuals);
  const si = calcSideSummary(inRows, actuals);
  const hasQuota = Array.isArray(quota) && quota.length === 4;
  const quotaTot = hasQuota ? sum(quota) : 0;
  const quota65Tot = hasQuota ? Math.round(quotaTot * 0.65) : 0;

  // Row rTot: รวมโควตา | 525 | จอง | 350 | บ.จริง | 0
  // Row rLF: Load Factor | 66.7 | 0.0 | 0.0
  (
    [
      [0, so],
      [9, si],
    ] as const
  ).forEach(([o, sSide]) => {
    S(rTot, o, 17, "รวมโควตา");
    E(rTot, o + 1, 17);
    E(rTot, o + 2, 17);
    merges.push(`${colName(o)}${rTot}:${colName(o + 2)}${rTot}`);

    if (hasQuota) N(rTot, o + 3, 17, quotaTot);
    else E(rTot, o + 3, 17);

    S(rTot, o + 4, 18, "จอง");
    F(
      rTot,
      o + 5,
      18,
      `SUM(${colName(o + 5)}5:${colName(o + 5)}${lastTrainRow})`,
      sSide.bookTot
    );

    S(rTot, o + 6, 19, "บ.จริง");
    F(
      rTot,
      o + 7,
      19,
      `SUM(${colName(o + 7)}5:${colName(o + 7)}${lastTrainRow})`,
      sSide.actTot
    );
    E(rTot, o + 8, 17);

    // Load Factor row
    S(rLF, o, 17, "Load Factor");
    for (let k = 1; k <= 4; k++) E(rLF, o + k, 17);
    merges.push(`${colName(o)}${rLF}:${colName(o + 4)}${rLF}`);

    if (hasQuota && quotaTot > 0) {
      N(
        rLF,
        o + 5,
        20,
        Number(((sSide.bookTot / quotaTot) * 100).toFixed(1))
      );
    } else {
      N(rLF, o + 5, 20, 0);
    }
    N(
      rLF,
      o + 6,
      21,
      sSide.bookTot > 0
        ? Number(((sSide.actTot / sSide.bookTot) * 100).toFixed(1))
        : 0
    );
    N(
      rLF,
      o + 7,
      21,
      hasQuota && quotaTot > 0
        ? Number(((sSide.actTot / quotaTot) * 100).toFixed(1))
        : 0
    );
    E(rLF, o + 8, 17);
  });

  // Row r65: 65% | - | 341 | | โควตา | จอง | ขึ้นจริง | ลด/เพิ่ม ...
  S(r65, 0, 22, "65%");
  E(r65, 1, 22);
  E(r65, 2, 22);
  merges.push(`A${r65}:C${r65}`);
  S(r65, 3, 22, "-");
  if (hasQuota) N(r65, 4, 22, quota65Tot);
  else E(r65, 4, 22);
  E(r65, 5, 22);
  S(r65, 6, 22, "โควตา");
  S(r65, 7, 22, "จอง");
  S(r65, 8, 22, "ขึ้นจริง");

  S(r65, 9, 22, "ลด/เพิ่ม");
  S(r65, 10, 22, "65%");
  E(r65, 11, 22);
  merges.push(`K${r65}:L${r65}`);
  S(r65, 12, 22, "-");
  if (hasQuota) N(r65, 13, 22, quota65Tot);
  else E(r65, 13, 22);
  E(r65, 14, 22);
  S(r65, 15, 22, "โควตา");
  S(r65, 16, 22, "จอง");
  S(r65, 17, 22, "ขึ้นจริง");

  // Bottom-left summary block (borderless, matching official form)
  S(rSumStart, 1, 23, "โควตา");
  S(rSumStart + 1, 1, 23, "ออก");
  OPS.forEach((op, idx) => {
    const r = rSumStart + idx;
    S(r, 2, 24, op);
    if (hasQuota) {
      N(r, 3, 23, quota[idx]);
      N(r, 4, 23, Math.round(quota[idx] * 0.65));
      if (quotaTot > 0) {
        N(r, 5, 25, Number(((quota[idx] / quotaTot) * 100).toFixed(1)));
      }
    }
    if (expected && expected.length === 4) {
      N(r, 6, 26, expected[idx]);
    }
    N(r, 7, 26, so.book[idx]);
    if (so.actTot > 0) {
      N(r, 8, 23, so.act[idx]);
    }
  });

  const rSumTot = rSumStart + 4;
  S(rSumTot, 2, 23, "รวม");
  if (hasQuota) {
    N(rSumTot, 3, 23, quotaTot);
    N(rSumTot, 4, 23, quota65Tot);
    if (quotaTot > 0) N(rSumTot, 5, 25, 100);
  }
  if (expected && expected.length === 4) {
    N(rSumTot, 6, 26, sum(expected));
  }
  N(rSumTot, 7, 26, so.bookTot);
  if (so.actTot > 0) {
    N(rSumTot, 8, 23, so.actTot);
  }
  S(rSumTot, 9, 24, "บทต.");

  const rowHeights: Record<number, number> = {
    1: 18,
    2: 26,
    3: 18,
    4: 18,
  };

  const sd = Object.keys(grid)
    .map(Number)
    .sort((a, b) => a - b)
    .map((r) => {
      const ht = rowHeights[r]
        ? ` ht="${rowHeights[r]}" customHeight="1"`
        : r >= 5 && r <= lastTrainRow
        ? ' ht="15" customHeight="1"'
        : "";
      return (
        `<row r="${r}"${ht}>` +
        Object.keys(grid[r])
          .map(Number)
          .sort((a, b) => a - b)
          .map((c) => grid[r][c])
          .join("") +
        "</row>"
      );
    })
    .join("");

  const W = [
    6.2, 6.5, 6.8, 5.5, 7.2, 5.5, 7.2, 5.5, 7.5, 6.2, 6.5, 6.8, 5.5, 7.2, 5.5,
    7.2, 5.5, 7.5,
  ];
  const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView showGridLines="0" workbookViewId="0"/></sheetViews><cols>${W.map(
    (w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`
  ).join("")}</cols><sheetData>${sd}</sheetData><mergeCells count="${
    merges.length
  }">${merges
    .map((m) => `<mergeCell ref="${m}"/>`)
    .join("")}</mergeCells><pageMargins left="0.25" right="0.25" top="0.35" bottom="0.35" header="0.15" footer="0.15"/><pageSetup paperSize="9" orientation="portrait" fitToWidth="1" fitToHeight="1"/></worksheet>`;

  const fill = (c: string) =>
    `<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`;

  // Borders:
  // 0: none
  // 1: all thin (#333333)
  // 2: train top (left, right, top)
  // 3: train mid (left, right)
  // 4: train bot (left, right, bottom)
  const bThin = ' style="thin"><color rgb="FF333333"/></';
  const bordersXml = `<borders count="5"><border><left/><right/><top/><bottom/><diagonal/></border><border><left${bThin}left><right${bThin}right><top${bThin}top><bottom${bThin}bottom><diagonal/></border><border><left${bThin}left><right${bThin}right><top${bThin}top><bottom/><diagonal/></border><border><left${bThin}left><right${bThin}right><top/><bottom/><diagonal/></border><border><left${bThin}left><right${bThin}right><top/><bottom${bThin}bottom><diagonal/></border></borders>`;

  // Fonts:
  // 0: regular 13 #1A0E01
  // 1: bold 18 #1A0E01 (title)
  // 2: regular 12 #1A0E01 (meta)
  // 3: bold 13 #1A0E01 (headers)
  // 4: bold 13 #1F4E79 (booked blue)
  // 5: bold 16 #C81E2B (งดเดิน red)
  // 6: bold 13 #C81E2B (summary red)
  // 7: regular 13 #1F4E79 (bottom summary blue)
  const fontsXml = `<fonts count="8"><font><sz val="13"/><color rgb="FF1A0E01"/><name val="TH Sarabun PSK"/></font><font><b/><sz val="18"/><color rgb="FF1A0E01"/><name val="TH Sarabun PSK"/></font><font><sz val="12"/><color rgb="FF1A0E01"/><name val="TH Sarabun PSK"/></font><font><b/><sz val="13"/><color rgb="FF1A0E01"/><name val="TH Sarabun PSK"/></font><font><b/><sz val="13"/><color rgb="FF1F4E79"/><name val="TH Sarabun PSK"/></font><font><b/><sz val="16"/><color rgb="FFC81E2B"/><name val="TH Sarabun PSK"/></font><font><b/><sz val="13"/><color rgb="FFC81E2B"/><name val="TH Sarabun PSK"/></font><font><sz val="13"/><color rgb="FF1F4E79"/><name val="TH Sarabun PSK"/></font></fonts>`;

  // Fills: 0=none, 1=gray125, 2=E2EFDA (green book), 3=FCE4E6 (pink actual), 4=F7F7F7 (light header gray)
  const fillsXml = `<fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${[
    "E2EFDA",
    "FCE4E6",
    "F7F7F7",
  ]
    .map(fill)
    .join("")}</fills>`;

  const xf = (
    f: number,
    fi: number,
    b: number,
    h = "center",
    v = "center",
    wrap = false,
    numFmtId = 0
  ) =>
    `<xf numFmtId="${numFmtId}" fontId="${f}" fillId="${fi}" borderId="${b}" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"${
      numFmtId ? ' applyNumberFormat="1"' : ""
    }><alignment horizontal="${h}" vertical="${v}"${
      wrap ? ' wrapText="1"' : ""
    }/></xf>`;

  // cellXfs:
  // 0: default
  // 1: title center
  // 2: meta right
  // 3: header white/gray (font 3, fill 4, border 1, wrap)
  // 4: header green (font 3, fill 2, border 1, wrap)
  // 5: header pink (font 3, fill 3, border 1, wrap)
  // 6,7,8: train white top/mid/bot (font 0, fill 0, border 2/3/4, wrap)
  // 9,10,11: train green booked top/mid/bot (font 4, fill 2, border 2/3/4)
  // 12,13,14: train pink actual top/mid/bot (font 0, fill 3, border 2/3/4)
  // 15: off green centerContinuous (font 5, fill 2, border 3)
  // 16: off pink centerContinuous (font 5, fill 3, border 3)
  // 17: summary red white-fill (font 6, fill 0, border 1)
  // 18: summary red green-fill (font 6, fill 2, border 1)
  // 19: summary red pink-fill (font 6, fill 3, border 1)
  // 20: load factor green 0.0 (font 6, fill 2, border 1, fmt 2="0.0"->numFmtId=2 is "0.00", wait: numFmtId="2" is 0.00! Let's add custom numFmtId=164 for "0.0"!)
  // 21: load factor pink 0.0 (font 6, fill 3, border 1, numFmtId 164)
  // 22: row r65 header (font 3, fill 0, border 1)
  // 23: bottom summary regular (font 0, fill 0, border 0)
  // 24: bottom summary left-aligned regular (font 0, fill 0, border 0, left)
  // 25: bottom summary 0.0 (font 0, fill 0, border 0, numFmtId 164)
  // 26: bottom summary blue (font 7, fill 0, border 0)
  const cellXfs = [
    xf(0, 0, 0),
    xf(1, 0, 0),
    xf(2, 0, 0, "right"),
    xf(3, 4, 1, "center", "center", true),
    xf(3, 2, 1, "center", "center", true),
    xf(3, 3, 1, "center", "center", true),
    xf(0, 0, 2, "center", "center", true),
    xf(0, 0, 3, "center", "center", true),
    xf(0, 0, 4, "center", "center", true),
    xf(4, 2, 2),
    xf(4, 2, 3),
    xf(4, 2, 4),
    xf(0, 3, 2),
    xf(0, 3, 3),
    xf(0, 3, 4),
    xf(5, 2, 3, "centerContinuous"),
    xf(5, 3, 3, "centerContinuous"),
    xf(6, 0, 1),
    xf(6, 2, 1),
    xf(6, 3, 1),
    xf(6, 2, 1, "center", "center", false, 164),
    xf(6, 3, 1, "center", "center", false, 164),
    xf(3, 0, 1),
    xf(0, 0, 0),
    xf(0, 0, 0, "left"),
    xf(0, 0, 0, "center", "center", false, 164),
    xf(7, 0, 0),
  ];

  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="0.0"/></numFmts>${fontsXml}${fillsXml}${bordersXml}<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${
    cellXfs.length
  }">${cellXfs.join("")}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;

  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  return zipStore([
    [
      "[Content_Types].xml",
      X +
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
    ],
    [
      "_rels/.rels",
      X +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    ],
    [
      "xl/workbook.xml",
      X +
        '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="ตารางจองแคร่" sheetId="1" r:id="rId1"/></sheets></workbook>',
    ],
    [
      "xl/_rels/workbook.xml.rels",
      X +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
    ],
    ["xl/styles.xml", styles],
    ["xl/worksheets/sheet1.xml", sheet],
  ]);
}

export function makeStatXlsx(agg: StatsAggregate, label: string): Blob {
  const L = "ABCDEFGHI";
  const grid: Record<number, Record<number, string>> = {};
  const merges = ["A1:H1", "A8:H8"];
  const put = (r: number, c: number, xml: string) => {
    (grid[r] = grid[r] || {})[c] = xml;
  };
  const S = (r: number, c: number, s: number, t: string) =>
    put(
      r,
      c,
      `<c r="${L[c]}${r}" s="${s}" t="inlineStr"><is><t>${escXml(
        t
      )}</t></is></c>`
    );
  const N = (r: number, c: number, s: number, v: number) =>
    put(r, c, `<c r="${L[c]}${r}" s="${s}"><v>${v}</v></c>`);
  const E = (r: number, c: number, s: number) =>
    put(r, c, `<c r="${L[c]}${r}" s="${s}"/>`);

  S(1, 0, 1, `สรุปสถิติการจองแคร่ (${label})`);
  for (let c = 1; c <= 7; c++) E(1, c, 1);
  [
    "บริษัท",
    "โควตาที่จัดสรร",
    "จองขาออก",
    "บรรทุกจริงขาออก",
    "ส่วนต่างขาออก",
    "จองขาเข้า",
    "บรรทุกจริงขาเข้า",
    "ส่วนต่างขาเข้า",
  ].forEach((h, i) => S(2, i, 2, h));

  OPS.forEach((o, i) => {
    const r = 3 + i;
    S(r, 0, 5 + i, o);
    N(r, 1, 3, agg.exp[i]);
    N(r, 2, 3, agg.outB[i]);
    N(r, 3, 3, agg.outA[i]);
    N(r, 4, 3, agg.outA[i] - agg.outB[i]);
    N(r, 5, 3, agg.inB[i]);
    N(r, 6, 3, agg.inA[i]);
    N(r, 7, 3, agg.inA[i] - agg.inB[i]);
  });

  S(7, 0, 2, "รวม");
  N(7, 1, 2, sum(agg.exp));
  N(7, 2, 2, agg.outBTot);
  N(7, 3, 2, agg.outATot);
  N(7, 4, 2, agg.outATot - agg.outBTot);
  N(7, 5, 2, agg.inBTot);
  N(7, 6, 2, agg.inATot);
  N(7, 7, 2, agg.inATot - agg.inBTot);

  S(8, 0, 1, "รายละเอียดรายวัน");
  for (let c = 1; c <= 7; c++) E(8, c, 1);
  [
    "วันที่",
    "วัน",
    "ขบวนเดิน",
    "จองขาออก",
    "บรรทุกจริงขาออก",
    "จองขาเข้า",
    "บรรทุกจริงขาเข้า",
    "หมายเหตุ",
  ].forEach((h, i) => S(9, i, 2, h));

  agg.rows.forEach(({ rec, so, si }, idx) => {
    const r = 10 + idx;
    S(r, 0, 3, fmtThaiDate(rec.date));
    S(r, 1, 3, dayOfIso(rec.date));
    N(r, 2, 3, so.trains);
    N(r, 3, 3, so.bookTot);
    N(r, 4, 3, so.actTot);
    N(r, 5, 3, si.bookTot);
    N(r, 6, 3, si.actTot);
    const nts = Object.values(rec.notes || {})
      .filter(Boolean)
      .join(" | ");
    S(r, 7, 3, nts);
  });

  const sd = Object.keys(grid)
    .map(Number)
    .sort((a, b) => a - b)
    .map(
      (r) =>
        `<row r="${r}">` +
        Object.keys(grid[r])
          .map(Number)
          .sort((a, b) => a - b)
          .map((c) => grid[r][c])
          .join("") +
        "</row>"
    )
    .join("");
  const W = [18, 12, 12, 14, 16, 14, 16, 28];
  const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols>${W.map(
    (w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`
  ).join("")}</cols><sheetData>${sd}</sheetData><mergeCells count="${
    merges.length
  }">${merges.map((m) => `<mergeCell ref="${m}"/>`).join("")}</mergeCells></worksheet>`;
  const fill = (c: string) =>
    `<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`;
  const xf = (f: number, fi: number, b: number) =>
    `<xf numFmtId="0" fontId="${f}" fillId="${fi}" borderId="${b}" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>`;
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="3"><font><sz val="13"/><name val="TH Sarabun PSK"/></font><font><b/><sz val="15"/><color rgb="FF000000"/><name val="TH Sarabun PSK"/></font><font><b/><sz val="13"/><color rgb="FF000000"/><name val="TH Sarabun PSK"/></font></fonts><fills count="8"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${[
    "FDE2E4",
    "FADADD",
    "D6E6F5",
    "FFE0B8",
    "D9F0DC",
    "F9DCE4",
  ]
    .map(fill)
    .join("")}</fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFE6C2C6"/></left><right style="thin"><color rgb="FFE6C2C6"/></right><top style="thin"><color rgb="FFE6C2C6"/></top><bottom style="thin"><color rgb="FFE6C2C6"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="9">${[
    xf(0, 0, 0),
    xf(1, 0, 0),
    xf(2, 2, 1),
    xf(0, 0, 1),
    xf(2, 3, 1),
    xf(0, 4, 1),
    xf(0, 5, 1),
    xf(0, 6, 1),
    xf(0, 7, 1),
  ].join("")}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';

  return zipStore([
    [
      "[Content_Types].xml",
      X +
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
    ],
    [
      "_rels/.rels",
      X +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    ],
    [
      "xl/workbook.xml",
      X +
        '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="สถิติรายเดือน" sheetId="1" r:id="rId1"/></sheets></workbook>',
    ],
    [
      "xl/_rels/workbook.xml.rels",
      X +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
    ],
    ["xl/styles.xml", styles],
    ["xl/worksheets/sheet1.xml", sheet],
  ]);
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function formatSideRowsTsv(
  outR: TrainRow[],
  inR: TrainRow[],
  actMap: ActualMap = {},
  noteMap: NoteMap = {}
): string {
  const lines = [
    "ขบวนที่\tจอง (บริษัท)\tจอง (บทต.)\tบรรทุกจริง (บริษัท)\tบรรทุกจริง (บทต.)\tหมายเหตุ",
  ];
  [outR, inR].forEach((sideRows) => {
    sideRows.forEach((r) => {
      const no = r.trainNo;
      const nt = (noteMap[no] || "").replace(/\s+/g, " ");
      if (r.off) {
        lines.push(`${no}\tงดเดิน\t\t\t\t${nt}`);
      } else {
        for (let k = 0; k < 3; k++) {
          const p = r.parts?.[k];
          const ac = actMap[actKey(no, k)] || { comp: "", qty: "" };
          const opTxt = p && p.op !== null ? OPS[p.op] : "";
          const qTxt =
            p && p.qty !== null && !Number.isNaN(p.qty) ? String(p.qty) : "";
          if (!opTxt && qTxt === "" && !ac.comp && !ac.qty && k > 0) continue;
          lines.push(
            `${k ? "" : no}\t${opTxt}\t${qTxt}\t${ac.comp}\t${ac.qty}\t${
              k ? "" : nt
            }`
          );
        }
      }
    });
  });
  return lines.join("\n");
}
