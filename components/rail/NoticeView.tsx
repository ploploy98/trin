"use client";

import { useState } from "react";
import { calcSideSummary, sum } from "@/lib/rail/allocation";
import {
  dayOfIso,
  fmtThaiDate,
  fmtThaiHeadingDate,
} from "@/lib/rail/constants";
import { OPS, type BookingRecord } from "@/lib/rail/types";
import { makeDailyPdf } from "@/lib/rail/pdf";
import { downloadBlob, formatSideRowsTsv, makeXlsx } from "@/lib/rail/xlsx";
import { ReadOnlyScheduleTable } from "./ScheduleTable";

interface NoticeViewProps {
  records: BookingRecord[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onGoBook: () => void;
}

export function NoticeView({
  records,
  selectedDate,
  onSelectDate,
  onGoBook,
}: NoticeViewProps) {
  const [copyLabel, setCopyLabel] = useState("คัดลอกตาราง");
  const hasRecords = records.length > 0;
  const activeRec =
    records.find((r) => r.date === selectedDate) || records[0] || null;

  const titleText = activeRec
    ? `สรุปการแจ้งแคร่ประจำวัน ${fmtThaiHeadingDate(activeRec.date)}`
    : "";

  const handleDownloadXlsx = () => {
    if (!activeRec) return;
    downloadBlob(
      makeXlsx({
        date: activeRec.date,
        outRows: activeRec.outRows,
        inRows: activeRec.inRows,
        actuals: activeRec.actuals || {},
        notes: activeRec.notes || {},
        quota: activeRec.quota,
        expected: activeRec.expected,
        bookedAt: activeRec.savedAt,
      }),
      `สรุปแจ้งแคร่_${activeRec.date}.xlsx`
    );
  };

  const handleDownloadPdf = async () => {
    if (!activeRec) return;
    const blob = await makeDailyPdf({
      date: activeRec.date,
      outRows: activeRec.outRows,
      inRows: activeRec.inRows,
      actuals: activeRec.actuals || {},
      notes: activeRec.notes || {},
      quota: activeRec.quota,
      expected: activeRec.expected,
      bookedAt: activeRec.savedAt,
    });
    downloadBlob(blob, `สรุปแจ้งแคร่_${activeRec.date}.pdf`);
  };

  const handleCopy = () => {
    if (!activeRec) return;
    const tsv = formatSideRowsTsv(
      activeRec.outRows,
      activeRec.inRows,
      activeRec.actuals || {},
      activeRec.notes || {}
    );
    navigator.clipboard.writeText(tsv).then(
      () => {
        setCopyLabel("คัดลอกแล้ว");
        setTimeout(() => setCopyLabel("คัดลอกตาราง"), 1500);
      },
      () => {
        setCopyLabel("คัดลอกไม่สำเร็จ");
      }
    );
  };

  const so = activeRec
    ? calcSideSummary(activeRec.outRows, activeRec.actuals)
    : null;
  const si = activeRec
    ? calcSideSummary(activeRec.inRows, activeRec.actuals)
    : null;
  const savedTime =
    activeRec && activeRec.savedAt
      ? new Date(activeRec.savedAt).toLocaleString("th-TH", {
          dateStyle: "short",
          timeStyle: "short",
        })
      : "-";

  return (
    <div>
      <div className="card noprint">
        <div
          className="row"
          style={{ alignItems: "center", justifyContent: "space-between" }}
        >
          <div className="row" style={{ alignItems: "center" }}>
            <label>
              เลือกวันที่บันทึกไว้
              <select
                value={activeRec?.date || ""}
                onChange={(e) => onSelectDate(e.target.value)}
              >
                {records.map((rec) => (
                  <option key={rec.date} value={rec.date}>
                    {fmtThaiDate(rec.date)} ({dayOfIso(rec.date)}) -{" "}
                    {(rec.running || []).length} ขบวน
                  </option>
                ))}
              </select>
            </label>
            <span className="lock-pill">
              🔒 บันทึกแล้ว · ดูได้อย่างเดียว (แก้ไขไม่ได้)
            </span>
          </div>
          <div className="row">
            <button
              className="excel-btn"
              type="button"
              disabled={!hasRecords}
              onClick={handleDownloadXlsx}
            >
              ดาวน์โหลด Excel
            </button>
            <button
              className="pdf-btn"
              type="button"
              disabled={!hasRecords}
              onClick={handleDownloadPdf}
            >
              ดาวน์โหลด PDF
            </button>
            <button
              className="alt"
              type="button"
              disabled={!hasRecords}
              onClick={handleCopy}
            >
              {copyLabel}
            </button>
            <button
              className="alt"
              type="button"
              onClick={() => window.print()}
            >
              พิมพ์ใบแจ้งแคร่
            </button>
          </div>
        </div>
      </div>

      {!activeRec ? (
        <div className="card" style={{ textAlign: "center", padding: 28 }}>
          <div className="sub" style={{ marginBottom: 10 }}>
            ยังไม่มีใบแจ้งแคร่ที่บันทึกไว้ — กรุณาไปที่หน้าจองแคร่แล้วกดปุ่ม
            &quot;บันทึกสถิติ&quot;
          </div>
          <button type="button" onClick={onGoBook}>
            ไปหน้าจองแคร่
          </button>
        </div>
      ) : (
        <div className="card">
          <h2>{titleText}</h2>
          <div className="sub" style={{ textAlign: "center" }}>
            ขบวนเดิน {so!.trains} ขบวน ({so!.bookTot} บทต.) | รายแรก:{" "}
            {OPS[activeRec.first ?? 0]} | บันทึกเมื่อ: {savedTime}
          </div>

          <div style={{ overflowX: "auto", marginBottom: 14 }}>
            <table id="noticeSum">
              <thead>
                <tr>
                  <th>บริษัท</th>
                  <th>โควตาที่จัดสรร</th>
                  <th>จองขาออก</th>
                  <th>บรรทุกจริงขาออก</th>
                  <th>จองขาเข้า</th>
                  <th>บรรทุกจริงขาเข้า</th>
                </tr>
              </thead>
              <tbody>
                {OPS.map((o, i) => (
                  <tr key={o}>
                    <td
                      style={{
                        background: `var(--${o})`,
                        fontWeight: "bold",
                      }}
                    >
                      {o}
                    </td>
                    <td>{(activeRec.expected && activeRec.expected[i]) || 0}</td>
                    <td>{so!.book[i]}</td>
                    <td>{so!.act[i]}</td>
                    <td>{si!.book[i]}</td>
                    <td>{si!.act[i]}</td>
                  </tr>
                ))}
                <tr>
                  <th>รวม</th>
                  <th>{sum(activeRec.expected || [])}</th>
                  <th>{so!.bookTot}</th>
                  <th>{so!.actTot}</th>
                  <th>{si!.bookTot}</th>
                  <th>{si!.actTot}</th>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="grid">
            <div style={{ overflowX: "auto" }}>
              <div
                className="tt"
                style={{ background: "#c81e2b", color: "#fff" }}
              >
                ขาออก
              </div>
              <ReadOnlyScheduleTable
                rows={activeRec.outRows}
                actuals={activeRec.actuals}
                notes={activeRec.notes}
              />
            </div>
            <div style={{ overflowX: "auto" }}>
              <div
                className="tt"
                style={{
                  background: "#fde4e6",
                  color: "#1a0e01",
                  border: "1px solid #f2c2c6",
                  borderBottom: 0,
                }}
              >
                ขาเข้า
              </div>
              <ReadOnlyScheduleTable
                rows={activeRec.inRows}
                actuals={activeRec.actuals}
                notes={activeRec.notes}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
