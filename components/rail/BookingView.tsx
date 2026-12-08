"use client";

import { useState } from "react";
import {
  MAX_TRAINS,
  WAGONS_PER_TRAIN,
  dayOfIso,
  fmtThaiDate,
  fmtThaiHeadingDate,
  inNo,
  outNo,
} from "@/lib/rail/constants";
import {
  OPS,
  type ActualMap,
  type BookingRecord,
  type MatchBookMap,
  type NoteMap,
  type TrainRow,
} from "@/lib/rail/types";
import { makeDailyPdf } from "@/lib/rail/pdf";
import { downloadBlob, formatSideRowsTsv, makeXlsx } from "@/lib/rail/xlsx";
import { EditableScheduleTable } from "./ScheduleTable";

interface BookingViewProps {
  date: string;
  onChangeDate: (date: string) => void;
  runningOut: Set<number>;
  runningIn: Set<number>;
  onChangeTrainCount: (count: number) => void;
  onToggleTrainChip: (index: number) => void;
  onToggleSideTrainChip: (side: "out" | "in", index: number) => void;
  firstOp: number;
  onChangeFirstOp: (op: number) => void;
  outRows: TrainRow[];
  inRows: TrainRow[];
  actuals: ActualMap;
  notes: NoteMap;
  matchBook: MatchBookMap;
  outBadSlots: Set<number>;
  inBadSlots: Set<number>;
  warnings: string[];
  quota?: readonly number[];
  expected?: readonly number[];
  savedRecord: BookingRecord | null;
  onChangeBookPart: (
    side: "out" | "in",
    rowIndex: number,
    partIndex: number,
    field: "op" | "qty",
    value: number | null
  ) => void;
  onChangeActual: (
    trainNo: number,
    k: number,
    field: "comp" | "qty",
    value: string
  ) => void;
  onChangeNote: (trainNo: number, value: string) => void;
  onToggleMatchBook: (row: TrainRow) => void;
  onAllBookActual: () => void;
  onAllManualActual: () => void;
  onClearAllActual: () => void;
  onSaveRecord: () => boolean;
  onOpenNotice: (date: string) => void;
  onLoadRecord: (date: string) => void;
}

export function BookingView({
  date,
  onChangeDate,
  runningOut,
  runningIn,
  onChangeTrainCount,
  onToggleTrainChip,
  onToggleSideTrainChip,
  firstOp,
  onChangeFirstOp,
  outRows,
  inRows,
  actuals,
  notes,
  matchBook,
  outBadSlots,
  inBadSlots,
  warnings,
  quota,
  expected,
  savedRecord,
  onChangeBookPart,
  onChangeActual,
  onChangeNote,
  onToggleMatchBook,
  onAllBookActual,
  onAllManualActual,
  onClearAllActual,
  onSaveRecord,
  onOpenNotice,
  onLoadRecord,
}: BookingViewProps) {
  const [saveLabel, setSaveLabel] = useState("บันทึกสถิติ");
  const [copyLabel, setCopyLabel] = useState("คัดลอกตาราง");
  const [syncOpen, setSyncOpen] = useState(false);
  const [advOpen, setAdvOpen] = useState(false);

  const nOut = runningOut.size;
  const nIn = runningIn.size;
  const n = nOut;
  const dayLabel = date ? `วัน${dayOfIso(date)}` : "-";
  const titleText = date
    ? `ตารางการจองแคร่ประจำวัน ${fmtThaiHeadingDate(date)}`
    : "กรุณาเลือกวันที่";

  const savedTimeText =
    savedRecord && savedRecord.savedAt
      ? `บันทึกไว้แล้ว (${fmtThaiDate(date)} ${new Date(
          savedRecord.savedAt
        ).toLocaleTimeString("th-TH", {
          hour: "2-digit",
          minute: "2-digit",
        })})`
      : "";

  const handleSaveClick = () => {
    if (onSaveRecord()) {
      setSaveLabel("บันทึกแล้ว ✓");
      setTimeout(() => setSaveLabel("บันทึกสถิติ"), 1500);
    }
  };

  const handleCopy = () => {
    const tsv = formatSideRowsTsv(outRows, inRows, actuals, notes);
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

  const handleDownloadXlsx = () => {
    if (!outRows.length) return;
    downloadBlob(
      makeXlsx({
        date,
        outRows,
        inRows,
        actuals,
        notes,
        quota,
        expected,
        bookedAt: savedRecord?.savedAt || new Date().toISOString(),
      }),
      `ตารางจองแคร่_${date}.xlsx`
    );
  };

  const handleDownloadPdf = async () => {
    if (!outRows.length) return;
    const blob = await makeDailyPdf({
      date,
      outRows,
      inRows,
      actuals,
      notes,
      quota,
      expected,
      bookedAt: savedRecord?.savedAt || new Date().toISOString(),
    });
    downloadBlob(blob, `ตารางจองแคร่_${date}.pdf`);
  };

  return (
    <div>
      <div className="card noprint">
        <div className="row">
          <label>
            วันที่เปิดจอง
            <input
              type="date"
              value={date}
              onChange={(e) => onChangeDate(e.target.value)}
            />
          </label>
          <div className="day">{dayLabel}</div>
          <label>
            จำนวนขบวนที่เปิดเดิน
            <select
              value={String(n || 1)}
              onChange={(e) => onChangeTrainCount(Number(e.target.value))}
            >
              {Array.from({ length: MAX_TRAINS }, (_, idx) => idx + 1).map(
                (val) => (
                  <option key={val} value={String(val)}>
                    {val}
                  </option>
                )
              )}
            </select>
          </label>
          <label>
            ผู้ประกอบการที่ได้ขบวนแรก
            <select
              value={String(firstOp)}
              onChange={(e) => onChangeFirstOp(Number(e.target.value))}
            >
              {OPS.map((op, i) => (
                <option key={op} value={String(i)}>
                  {op}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="sub" style={{ margin: "10px 0 0" }}>
          เลือกขบวนที่เดิน (กดเพื่อสลับเป็นงดเดิน)
        </div>
        <div className="chips">
          {Array.from({ length: MAX_TRAINS }, (_, i) => (
            <span
              key={i}
              className={`chip${runningOut.has(i) ? " on" : ""}`}
              onClick={() => onToggleTrainChip(i)}
            >
              {outNo(i)}
            </span>
          ))}
        </div>
        <div className="adv-wrap">
          <button
            type="button"
            className={`sync-toggle${advOpen ? " open" : ""}`}
            aria-expanded={advOpen}
            onClick={() => setAdvOpen((prev) => !prev)}
          >
            <b>⚙ แก้ไขขั้นสูง</b>
            <span>{advOpen ? "▲ ซ่อน" : "▾ เปิด/ปิดทุกขบวนอิสระ"}</span>
          </button>
          {advOpen && (
            <div className="adv-panel">
              <div className="adv-row">
                <div className="adv-lbl">
                  ขาออก ({nOut}/{MAX_TRAINS} ขบวน)
                </div>
                <div className="chips">
                  {Array.from({ length: MAX_TRAINS }, (_, i) => (
                    <span
                      key={i}
                      className={`chip${runningOut.has(i) ? " on" : ""}`}
                      onClick={() => onToggleSideTrainChip("out", i)}
                    >
                      {outNo(i)}
                    </span>
                  ))}
                </div>
              </div>
              <div className="adv-row">
                <div className="adv-lbl">
                  ขาเข้า ({nIn}/{MAX_TRAINS} ขบวน)
                </div>
                <div className="chips">
                  {Array.from({ length: MAX_TRAINS }, (_, i) => (
                    <span
                      key={i}
                      className={`chip${runningIn.has(i) ? " on" : ""}`}
                      onClick={() => onToggleSideTrainChip("in", i)}
                    >
                      {inNo(i)}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <h2>{titleText}</h2>
        <div className="sync-bar noprint">
          <button
            type="button"
            className={`sync-toggle${syncOpen ? " open" : ""}`}
            aria-expanded={syncOpen}
            onClick={() => setSyncOpen((prev) => !prev)}
          >
            <b>บรรทุกจริง</b>
            <span>{syncOpen ? "▲ ซ่อน" : "✎ แก้ไข ▾"}</span>
          </button>
          {syncOpen && (
            <>
              <button
                type="button"
                className="sm ok-btn"
                onClick={onAllBookActual}
              >
                ✓ บรรทุกจริงตามยอดจองทั้งหมด
              </button>
              <button
                type="button"
                className="sm alt"
                onClick={onAllManualActual}
              >
                ✎ ปลดล็อกแก้เองทั้งหมด
              </button>
              <button
                type="button"
                className="sm alt"
                onClick={onClearAllActual}
              >
                ✕ ล้างบรรทุกจริงทั้งหมด
              </button>
            </>
          )}
        </div>

        <div className="grid">
          <div style={{ overflowX: "auto" }}>
            <div className="tt" style={{ background: "#c81e2b", color: "#fff" }}>
              ขาออก
            </div>
            <EditableScheduleTable
              rows={outRows}
              badSlots={outBadSlots}
              actuals={actuals}
              notes={notes}
              matchBook={matchBook}
              showSyncControls={syncOpen}
              onChangeBookPart={(rIdx, pIdx, field, val) =>
                onChangeBookPart("out", rIdx, pIdx, field, val)
              }
              onChangeActual={onChangeActual}
              onChangeNote={onChangeNote}
              onToggleMatchBook={onToggleMatchBook}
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
            <EditableScheduleTable
              rows={inRows}
              badSlots={inBadSlots}
              actuals={actuals}
              notes={notes}
              matchBook={matchBook}
              showSyncControls={syncOpen}
              onChangeBookPart={(rIdx, pIdx, field, val) =>
                onChangeBookPart("in", rIdx, pIdx, field, val)
              }
              onChangeActual={onChangeActual}
              onChangeNote={onChangeNote}
              onToggleMatchBook={onToggleMatchBook}
            />
          </div>
        </div>

        {date && nOut === 0 && nIn === 0 && (
          <div className="msg warn">
            กรุณาเลือกขบวนที่เดินอย่างน้อย 1 ขบวน
          </div>
        )}
        {date && (nOut > 0 || nIn > 0) && warnings.length > 0 && (
          <div className="msg warn">
            ข้อควรตรวจสอบ: {warnings.join(" | ")}
          </div>
        )}
        {date && (nOut > 0 || nIn > 0) && warnings.length === 0 && (
          <div className="msg ok">
            {nOut === nIn
              ? `ผ่านเงื่อนไขทั้งหมด (รวม ${nOut * WAGONS_PER_TRAIN} บทต. จาก ${nOut} ขบวน)`
              : `ผ่านเงื่อนไขทั้งหมด (ขาออก ${nOut} ขบวน ${
                  nOut * WAGONS_PER_TRAIN
                } บทต. | ขาเข้า ${nIn} ขบวน ${nIn * WAGONS_PER_TRAIN} บทต.)`}
          </div>
        )}

        <datalist id="opsList">
          {OPS.map((op) => (
            <option key={op} value={op} />
          ))}
        </datalist>

        <div className="row noprint" style={{ marginTop: 12, alignItems: "center" }}>
          <button className="save-btn" type="button" onClick={handleSaveClick}>
            {saveLabel}
          </button>
          {savedRecord && (
            <>
              <button
                className="alt"
                type="button"
                onClick={() => onOpenNotice(date)}
              >
                ดูสรุปการแจ้งแคร่
              </button>
              <button
                className="alt"
                type="button"
                onClick={() => onLoadRecord(date)}
              >
                โหลดที่บันทึกไว้
              </button>
            </>
          )}
          <button className="excel-btn" type="button" onClick={handleDownloadXlsx}>
            ดาวน์โหลด Excel
          </button>
          <button className="pdf-btn" type="button" onClick={handleDownloadPdf}>
            ดาวน์โหลด PDF
          </button>
          <button className="alt" type="button" onClick={handleCopy}>
            {copyLabel}
          </button>
          <button className="alt" type="button" onClick={() => window.print()}>
            พิมพ์
          </button>
          {savedTimeText && (
            <span className="sub" style={{ margin: 0 }}>
              {savedTimeText}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
