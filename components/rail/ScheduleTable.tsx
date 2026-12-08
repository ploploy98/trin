"use client";

import { Fragment } from "react";
import { actKey } from "@/lib/rail/constants";
import {
  OPS,
  type ActualMap,
  type MatchBookMap,
  type NoteMap,
  type TrainRow,
} from "@/lib/rail/types";

const COL_WIDTHS = ["12%", "16%", "13%", "16%", "13%", "30%"] as const;

function ScheduleTableHeader() {
  return (
    <>
      <colgroup>
        {COL_WIDTHS.map((w, idx) => (
          <col key={idx} style={{ width: w }} />
        ))}
      </colgroup>
      <thead>
        <tr>
          <th rowSpan={2}>ขบวนที่</th>
          <th colSpan={2} className="bk-hd">
            จอง
          </th>
          <th colSpan={2} className="ac-hd">
            บรรทุกจริง
          </th>
          <th rowSpan={2}>หมายเหตุ</th>
        </tr>
        <tr>
          <th className="bk-hd">บริษัท</th>
          <th className="bk-hd">บทต.</th>
          <th className="ac-hd">บริษัท</th>
          <th className="ac-hd">บทต.</th>
        </tr>
      </thead>
    </>
  );
}

interface EditableScheduleTableProps {
  rows: TrainRow[];
  badSlots: Set<number>;
  actuals: ActualMap;
  notes: NoteMap;
  matchBook: MatchBookMap;
  showSyncControls?: boolean;
  onChangeBookPart: (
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
}

export function EditableScheduleTable({
  rows,
  badSlots,
  actuals,
  notes,
  matchBook,
  showSyncControls = false,
  onChangeBookPart,
  onChangeActual,
  onChangeNote,
  onToggleMatchBook,
}: EditableScheduleTableProps) {
  return (
    <table className="schedule-tbl">
      <ScheduleTableHeader />
      <tbody>
        {rows.map((r, rowIdx) => {
          const noteVal = notes[r.trainNo] || "";
          if (r.off) {
            return (
              <Fragment key={r.trainNo}>
                <tr className="blk-end">
                  <td rowSpan={3}>{r.trainNo}</td>
                  <td className="off" colSpan={4} rowSpan={3}>
                    งดเดิน
                  </td>
                  <td className="in-cell" rowSpan={3}>
                    <textarea
                      className="tbl-in note"
                      value={noteVal}
                      onChange={(e) => onChangeNote(r.trainNo, e.target.value)}
                    />
                  </td>
                </tr>
                <tr className="sub-row" />
                <tr className="sub-row blk-end" />
              </Fragment>
            );
          }

          const synced = !!matchBook[r.trainNo];
          const hasErr = badSlots.has(r.no);

          return (
            <Fragment key={r.trainNo}>
              {[0, 1, 2].map((k) => {
                const part = r.parts?.[k] || { op: null, qty: null };
                const ac = actuals[actKey(r.trainNo, k)] || {
                  comp: "",
                  qty: "",
                };
                const trClass = `${k > 0 ? "sub-row" : ""}${
                  k === 2 ? " blk-end" : ""
                }`.trim();
                const selCls = `op-sel${
                  part.op == null ? " empty" : ` op-${part.op}`
                }`;

                return (
                  <tr key={k} className={trClass || undefined}>
                    {k === 0 && (
                      <td rowSpan={3}>
                        <div>{r.trainNo}</div>
                        {showSyncControls && (
                          <button
                            type="button"
                            className={`sync-btn noprint${synced ? " on" : ""}`}
                            title="สลับโหมดบรรทุกจริง: ตามยอดจอง / กรอกแก้ไขเอง"
                            onClick={() => onToggleMatchBook(r)}
                          >
                            {synced ? "✓ ตามจอง" : "✎ แก้เอง"}
                          </button>
                        )}
                      </td>
                    )}
                    <td className={`bk in-cell${hasErr ? " bk-err" : ""}`}>
                      <select
                        className={selCls}
                        value={part.op == null ? "" : String(part.op)}
                        onChange={(e) =>
                          onChangeBookPart(
                            rowIdx,
                            k,
                            "op",
                            e.target.value === "" ? null : Number(e.target.value)
                          )
                        }
                      >
                        <option value="" />
                        {OPS.map((o, i) => (
                          <option key={o} value={String(i)}>
                            {o}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className={`bk in-cell${hasErr ? " bk-err" : ""}`}>
                      <input
                        className="tbl-in"
                        type="text"
                        inputMode="numeric"
                        value={
                          part.qty === null || Number.isNaN(part.qty)
                            ? ""
                            : String(part.qty)
                        }
                        onChange={(e) => {
                          const v = e.target.value.trim();
                          if (v === "") {
                            onChangeBookPart(rowIdx, k, "qty", null);
                          } else {
                            const num = Number(v);
                            if (!Number.isNaN(num)) {
                              onChangeBookPart(rowIdx, k, "qty", num);
                            }
                          }
                        }}
                      />
                    </td>
                    <td className={`ac in-cell${synced ? " synced" : ""}`}>
                      <input
                        className="tbl-in"
                        type="text"
                        list="opsList"
                        value={ac.comp}
                        readOnly={synced}
                        onChange={(e) => {
                          if (!synced) {
                            onChangeActual(r.trainNo, k, "comp", e.target.value);
                          }
                        }}
                      />
                    </td>
                    <td className={`ac in-cell${synced ? " synced" : ""}`}>
                      <input
                        className="tbl-in"
                        type="text"
                        value={ac.qty}
                        readOnly={synced}
                        onChange={(e) => {
                          if (!synced) {
                            onChangeActual(r.trainNo, k, "qty", e.target.value);
                          }
                        }}
                      />
                    </td>
                    {k === 0 && (
                      <td className="in-cell" rowSpan={3}>
                        <textarea
                          className="tbl-in note"
                          value={noteVal}
                          onChange={(e) =>
                            onChangeNote(r.trainNo, e.target.value)
                          }
                        />
                      </td>
                    )}
                  </tr>
                );
              })}
            </Fragment>
          );
        })}
      </tbody>
    </table>
  );
}

interface ReadOnlyScheduleTableProps {
  rows: TrainRow[];
  actuals?: ActualMap;
  notes?: NoteMap;
}

export function ReadOnlyScheduleTable({
  rows,
  actuals = {},
  notes = {},
}: ReadOnlyScheduleTableProps) {
  return (
    <table className="schedule-tbl">
      <ScheduleTableHeader />
      <tbody>
        {(rows || []).map((r) => {
          const nt = notes[r.trainNo] || "";
          if (r.off) {
            return (
              <Fragment key={r.trainNo}>
                <tr className="blk-end">
                  <td rowSpan={3}>{r.trainNo}</td>
                  <td className="off" colSpan={4} rowSpan={3}>
                    งดเดิน
                  </td>
                  <td className="nt-cell" rowSpan={3}>
                    {nt}
                  </td>
                </tr>
                <tr className="sub-row" />
                <tr className="sub-row blk-end" />
              </Fragment>
            );
          }

          return (
            <Fragment key={r.trainNo}>
              {[0, 1, 2].map((k) => {
                const p = r.parts?.[k] || { op: null, qty: null };
                const ac = actuals[actKey(r.trainNo, k)] || {
                  comp: "",
                  qty: "",
                };
                const compUp = (ac.comp || "").trim().toUpperCase();
                const cIdx = OPS.indexOf(compUp as (typeof OPS)[number]);
                const trClass = `${k > 0 ? "sub-row" : ""}${
                  k === 2 ? " blk-end" : ""
                }`.trim();

                return (
                  <tr key={k} className={trClass || undefined}>
                    {k === 0 && <td rowSpan={3}>{r.trainNo}</td>}
                    <td className="bk">
                      {p.op !== null ? (
                        <div className="sub-h">
                          <span
                            className="op-tag"
                            style={{ background: `var(--${OPS[p.op]})` }}
                          >
                            {OPS[p.op]}
                          </span>
                        </div>
                      ) : (
                        <div className="sub-h">&nbsp;</div>
                      )}
                    </td>
                    <td className="bk">
                      {p.qty != null && !Number.isNaN(p.qty)
                        ? String(p.qty)
                        : ""}
                    </td>
                    <td className="ac">
                      {cIdx >= 0 ? (
                        <div className="sub-h">
                          <span
                            className="op-tag"
                            style={{ background: `var(--${OPS[cIdx]})` }}
                          >
                            {OPS[cIdx]}
                          </span>
                        </div>
                      ) : (
                        <div className="sub-h">{ac.comp || "\u00a0"}</div>
                      )}
                    </td>
                    <td className="ac">{ac.qty || ""}</td>
                    {k === 0 && (
                      <td className="nt-cell" rowSpan={3}>
                        {nt}
                      </td>
                    )}
                  </tr>
                );
              })}
            </Fragment>
          );
        })}
      </tbody>
    </table>
  );
}
