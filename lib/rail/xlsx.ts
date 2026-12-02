import { sum } from "./allocation";
import { actKey, dayOfIso, fmtThaiDate } from "./constants";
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

export function makeXlsx(
  title: string,
  outR: TrainRow[],
  inR: TrainRow[],
  actMap: ActualMap = {},
  noteMap: NoteMap = {}
): Blob {
  const getA = (no: number, k: number) =>
    actMap[actKey(no, k)] || { comp: "", qty: "" };
  const getN = (no: number) => noteMap[no] || "";
  const L = "ABCDEFGHIJKLM";
  const grid: Record<number, Record<number, string>> = {};
  const merges = [
    "A1:M1",
    "A2:F2",
    "H2:M2",
    "A3:A4",
    "B3:C3",
    "D3:E3",
    "F3:F4",
    "H3:H4",
    "I3:J3",
    "K3:L3",
    "M3:M4",
  ];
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

  S(1, 0, 1, title);
  for (let c = 1; c <= 12; c++) E(1, c, 1);
  S(2, 0, 9, "ขาออก");
  S(2, 7, 10, "ขาเข้า");
  for (const c of [1, 2, 3, 4, 5]) E(2, c, 9);
  for (const c of [8, 9, 10, 11, 12]) E(2, c, 10);
  [0, 7].forEach((o) => {
    S(3, o, 2, "ขบวนที่");
    E(4, o, 2);
    S(3, o + 1, 12, "จอง");
    E(3, o + 2, 12);
    S(4, o + 1, 12, "บริษัท");
    S(4, o + 2, 12, "บทต.");
    S(3, o + 3, 13, "บรรทุกจริง");
    E(3, o + 4, 13);
    S(4, o + 3, 13, "บริษัท");
    S(4, o + 4, 13, "บทต.");
    S(3, o + 5, 2, "หมายเหตุ");
    E(4, o + 5, 2);
  });

  for (let i = 0; i < outR.length; i++) {
    const r0 = 5 + 3 * i;
    (
      [
        [0, outR[i]],
        [7, inR[i]],
      ] as const
    ).forEach(([o, row]) => {
      const no = row.trainNo;
      N(r0, o, 11, no);
      E(r0 + 1, o, 11);
      E(r0 + 2, o, 11);
      merges.push(`${L[o]}${r0}:${L[o]}${r0 + 2}`);
      if (row.off) {
        S(r0, o + 1, 4, "งดเดิน");
        for (let k = 0; k < 3; k++) {
          for (const c of [1, 2, 3, 4]) {
            if (k || c > 1) E(r0 + k, o + c, 4);
          }
        }
        merges.push(`${L[o + 1]}${r0}:${L[o + 4]}${r0 + 2}`);
      } else {
        for (let k = 0; k < 3; k++) {
          const p = row.parts?.[k];
          if (p && p.op !== null) {
            S(r0 + k, o + 1, 5 + p.op, OPS[p.op]);
            if (p.qty !== null && !Number.isNaN(p.qty)) {
              N(r0 + k, o + 2, 5 + p.op, p.qty);
            } else {
              E(r0 + k, o + 2, 5 + p.op);
            }
          } else {
            E(r0 + k, o + 1, 14);
            if (p && p.qty !== null && !Number.isNaN(p.qty)) {
              N(r0 + k, o + 2, 14, p.qty);
            } else {
              E(r0 + k, o + 2, 14);
            }
          }
          const ac = getA(no, k);
          if (ac.comp.trim() !== "") S(r0 + k, o + 3, 15, ac.comp);
          else E(r0 + k, o + 3, 15);
          if (ac.qty.trim() !== "") {
            const v = Number(ac.qty);
            if (!Number.isNaN(v)) N(r0 + k, o + 4, 15, v);
            else S(r0 + k, o + 4, 15, ac.qty);
          } else {
            E(r0 + k, o + 4, 15);
          }
        }
      }
      const nt = getN(no);
      if (nt.trim() !== "") S(r0, o + 5, 3, nt);
      else E(r0, o + 5, 3);
      E(r0 + 1, o + 5, 3);
      E(r0 + 2, o + 5, 3);
      merges.push(`${L[o + 5]}${r0}:${L[o + 5]}${r0 + 2}`);
    });
  }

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
  const W = [9, 10, 8, 10, 8, 20, 3, 9, 10, 8, 10, 8, 20];
  const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView showGridLines="0" workbookViewId="0"/></sheetViews><cols>${W.map(
    (w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`
  ).join("")}</cols><sheetData>${sd}</sheetData><mergeCells count="${
    merges.length
  }">${merges.map((m) => `<mergeCell ref="${m}"/>`).join("")}</mergeCells></worksheet>`;
  const fill = (c: string) =>
    `<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`;
  const xf = (f: number, fi: number, b: number) =>
    `<xf numFmtId="0" fontId="${f}" fillId="${fi}" borderId="${b}" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>`;
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="6"><font><sz val="13"/><name val="TH Sarabun PSK"/></font><font><b/><sz val="16"/><color rgb="FF000000"/><name val="TH Sarabun PSK"/></font><font><b/><sz val="13"/><name val="TH Sarabun PSK"/></font><font><b/><sz val="13"/><color rgb="FFC81E2B"/><name val="TH Sarabun PSK"/></font><font><b/><sz val="13"/><color rgb="FFFFFFFF"/><name val="TH Sarabun PSK"/></font><font><b/><sz val="13"/><color rgb="FF000000"/><name val="TH Sarabun PSK"/></font></fonts><fills count="14"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${[
    "FDE2E4",
    "FADADD",
    "D6E6F5",
    "FFE0B8",
    "D9F0DC",
    "F9DCE4",
    "C81E2B",
    "FDE4E6",
    "F7F7F7",
    "FFE4E6",
    "FFFFFF",
    "FFF5F6",
  ]
    .map(fill)
    .join("")}</fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFE6C2C6"/></left><right style="thin"><color rgb="FFE6C2C6"/></right><top style="thin"><color rgb="FFE6C2C6"/></top><bottom style="thin"><color rgb="FFE6C2C6"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="16">${[
    xf(0, 0, 0),
    xf(1, 0, 0),
    xf(5, 2, 1),
    xf(0, 0, 1),
    xf(3, 3, 1),
    xf(0, 4, 1),
    xf(0, 5, 1),
    xf(0, 6, 1),
    xf(0, 7, 1),
    xf(4, 8, 0),
    xf(5, 9, 0),
    xf(2, 0, 1),
    xf(5, 10, 1),
    xf(5, 11, 1),
    xf(0, 12, 1),
    xf(0, 13, 1),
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
