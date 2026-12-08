"use client";

import { useRef, useState } from "react";
import { aggregateStats, sum } from "@/lib/rail/allocation";
import { dayOfIso, fmtThaiDate } from "@/lib/rail/constants";
import { parseImportedRecords } from "@/lib/rail/storage";
import { OPS, type BookingRecord, type RecordStore } from "@/lib/rail/types";
import { downloadBlob, makeStatXlsx } from "@/lib/rail/xlsx";

interface StatsViewProps {
  records: BookingRecord[];
  store: RecordStore;
  defaultMonth: string;
  onOpenNotice: (date: string) => void;
  onLoadRecordToEditor: (date: string) => void;
  onDeleteRecord: (date: string) => void;
  onImportRecords: (imported: RecordStore) => void;
}

function diffText(d: number): string {
  return `${d > 0 ? "+" : ""}${d}`;
}

export function StatsView({
  records,
  store,
  defaultMonth,
  onOpenNotice,
  onLoadRecordToEditor,
  onDeleteRecord,
  onImportRecords,
}: StatsViewProps) {
  const [month, setMonth] = useState(defaultMonth);
  const [showAll, setShowAll] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = records.filter(
    (r) => showAll || !month || r.date.startsWith(month)
  );
  const agg = aggregateStats(filtered);

  const handleExportXlsx = () => {
    if (!agg.days) {
      alert("ไม่มีข้อมูลสำหรับส่งออก");
      return;
    }
    const lbl = showAll ? "ทั้งหมด" : month || "ทั้งหมด";
    downloadBlob(makeStatXlsx(agg, lbl), `สถิติจองแคร่_${lbl}.xlsx`);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], {
      type: "application/json",
    });
    downloadBlob(blob, "backup_จองแคร่.json");
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    file.text().then((txt) => {
      try {
        const imported = parseImportedRecords(txt);
        onImportRecords(imported);
      } catch {
        alert("ไฟล์สำรองข้อมูลไม่ถูกต้อง");
      }
      e.target.value = "";
    });
  };

  return (
    <div>
      <div className="card">
        <div
          className="row"
          style={{ alignItems: "flex-end", justifyContent: "space-between" }}
        >
          <div className="row" style={{ alignItems: "flex-end" }}>
            <label>
              เลือกเดือน
              <input
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
              />
            </label>
            <label
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                padding: "7px 0",
                color: "var(--ink)",
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={showAll}
                onChange={(e) => setShowAll(e.target.checked)}
                style={{ width: "auto" }}
              />{" "}
              ดูรวมทุกเดือน
            </label>
          </div>

          <div className="row">
            <button
              className="excel-btn sm"
              type="button"
              onClick={handleExportXlsx}
            >
              ส่งออกสถิติ Excel
            </button>
            <button
              className="alt sm"
              type="button"
              onClick={handleExportJson}
            >
              สำรองข้อมูล (.json)
            </button>
            <button
              className="alt sm"
              type="button"
              onClick={() => fileInputRef.current?.click()}
            >
              นำเข้าข้อมูล
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hide"
              onChange={handleImportFile}
            />
          </div>
        </div>

        <div className="kpis">
          <div className="kpi">
            <div className="k-lbl">จำนวนวันที่บันทึก</div>
            <div className="k-val">{agg.days} วัน</div>
          </div>
          <div className="kpi">
            <div className="k-lbl">ขบวนเปิดเดินรวม</div>
            <div className="k-val">
              {agg.outTrains} เที่ยวไป / {agg.inTrains} เที่ยวกลับ
            </div>
          </div>
          <div className="kpi">
            <div className="k-lbl">ยอดจองรวม (บทต.)</div>
            <div className="k-val">
              {agg.outBTot} / {agg.inBTot}
            </div>
          </div>
          <div className="kpi">
            <div className="k-lbl">บรรทุกจริงรวม (บทต.)</div>
            <div className="k-val">
              {agg.outATot} / {agg.inATot}
            </div>
          </div>
        </div>

        <b style={{ fontSize: 13 }}>สรุปยอดจอง vs บรรทุกจริง แยกตามบริษัท</b>
        <div style={{ overflowX: "auto", marginTop: 8 }}>
          <table>
            <thead>
              <tr>
                <th>บริษัท</th>
                <th>โควตาที่จัดสรร</th>
                <th>จองขาออก</th>
                <th>บรรทุกจริงขาออก</th>
                <th>ส่วนต่างขาออก</th>
                <th>จองขาเข้า</th>
                <th>บรรทุกจริงขาเข้า</th>
                <th>ส่วนต่างขาเข้า</th>
              </tr>
            </thead>
            <tbody>
              {OPS.map((o, i) => {
                const outDiff = agg.outA[i] - agg.outB[i];
                const inDiff = agg.inA[i] - agg.inB[i];
                return (
                  <tr key={o}>
                    <td
                      style={{
                        background: `var(--${o})`,
                        fontWeight: "bold",
                      }}
                    >
                      {o}
                    </td>
                    <td>{agg.exp[i]}</td>
                    <td>{agg.outB[i]}</td>
                    <td>{agg.outA[i]}</td>
                    <td
                      className={
                        outDiff > 0 ? "pos" : outDiff < 0 ? "neg" : undefined
                      }
                    >
                      {diffText(outDiff)}
                    </td>
                    <td>{agg.inB[i]}</td>
                    <td>{agg.inA[i]}</td>
                    <td
                      className={
                        inDiff > 0 ? "pos" : inDiff < 0 ? "neg" : undefined
                      }
                    >
                      {diffText(inDiff)}
                    </td>
                  </tr>
                );
              })}
              <tr>
                <th>รวม</th>
                <th>{sum(agg.exp)}</th>
                <th>{agg.outBTot}</th>
                <th>{agg.outATot}</th>
                <th>{diffText(agg.outATot - agg.outBTot)}</th>
                <th>{agg.inBTot}</th>
                <th>{agg.inATot}</th>
                <th>{diffText(agg.inATot - agg.inBTot)}</th>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <b style={{ fontSize: 13 }}>รายการใบจองที่บันทึกไว้ (ดูย้อนหลัง)</b>
        <div className="sub" style={{ margin: "2px 0 8px" }}>
          กด &quot;เปิดดู / แก้ไข&quot; เพื่อโหลดตารางวันนั้นกลับมาดู พิมพ์
          หรือแก้ไขข้อมูลย้อนหลัง
        </div>
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>วันที่</th>
                <th>วัน</th>
                <th>ขบวนเดิน</th>
                <th>จอง (ออก/เข้า)</th>
                <th>บรรทุกจริง (ออก/เข้า)</th>
                <th>ยอดจองขาออกแยกบริษัท</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {agg.rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    style={{ color: "var(--mut)", padding: 16 }}
                  >
                    ยังไม่มีข้อมูลที่บันทึกไว้ในเดือนนี้ — กดปุ่ม
                    &quot;บันทึกสถิติ&quot; ในหน้าจองแคร่เพื่อเก็บข้อมูล
                  </td>
                </tr>
              ) : (
                agg.rows.map(({ rec, so, si }) => (
                  <tr key={rec.date}>
                    <td>{fmtThaiDate(rec.date)}</td>
                    <td>{dayOfIso(rec.date)}</td>
                    <td>{so.trains}</td>
                    <td>
                      {so.bookTot} / {si.bookTot}
                    </td>
                    <td>
                      {so.actTot} / {si.actTot}
                    </td>
                    <td>
                      {OPS.map((o, i) => (
                        <span
                          key={o}
                          className="op-tag"
                          style={{
                            background: `var(--${o})`,
                            margin: "1px 2px",
                          }}
                        >
                          {o}: {so.book[i]}
                        </span>
                      ))}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="alt sm"
                        style={{ marginRight: 4 }}
                        onClick={() => onOpenNotice(rec.date)}
                      >
                        ดูสรุปแจ้งแคร่
                      </button>
                      <button
                        type="button"
                        className="alt sm"
                        style={{ marginRight: 4 }}
                        onClick={() => onLoadRecordToEditor(rec.date)}
                      >
                        แก้ไข
                      </button>
                      <button
                        type="button"
                        className="danger sm"
                        onClick={() => {
                          if (
                            confirm(
                              `ต้องการลบสถิติวันที่ ${fmtThaiDate(
                                rec.date
                              )} ใช่หรือไม่?`
                            )
                          ) {
                            onDeleteRecord(rec.date);
                          }
                        }}
                      >
                        ลบ
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
