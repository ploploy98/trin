"use client";

import { useState } from "react";
import { alloc, sum } from "@/lib/rail/allocation";
import {
  QUOTA_DAY_ORDER,
  WAGONS_PER_TRAIN,
  dayOfIso,
} from "@/lib/rail/constants";
import {
  OPS,
  type DayName,
  type QuotaMap,
  type QuotaTuple,
} from "@/lib/rail/types";

interface QuotaViewProps {
  date: string;
  trainCount: number;
  quotaMap: QuotaMap;
  onChangeQuota: (day: DayName, opIdx: number, val: number) => void;
  manualOverride: QuotaTuple | null;
  onSaveManualAlloc: (vals: QuotaTuple) => void;
  onResetManualAlloc: () => void;
}

export function QuotaView({
  date,
  trainCount,
  quotaMap,
  onChangeQuota,
  manualOverride,
  onSaveManualAlloc,
  onResetManualAlloc,
}: QuotaViewProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<QuotaTuple>([0, 0, 0, 0]);

  const day = date ? dayOfIso(date) : null;
  const q = day ? quotaMap[day] : [0, 0, 0, 0];
  const calc = trainCount > 0 ? alloc(q, trainCount) : null;
  const baseRes: QuotaTuple = calc
    ? [calc.res[0], calc.res[1], calc.res[2], calc.res[3]]
    : [0, 0, 0, 0];
  const activeRes: QuotaTuple = manualOverride || baseRes;
  const displayedRes = editing ? draft : activeRes;

  const need = trainCount * WAGONS_PER_TRAIN;
  const got = sum(displayedRes);
  const isBadDraft = editing && got !== need;

  const startEdit = () => {
    if (!date || trainCount === 0) return;
    setDraft([...activeRes] as QuotaTuple);
    setEditing(true);
  };

  const handleSave = () => {
    if (sum(draft) !== need) {
      alert(`ยอดรวมต้องเท่ากับ ${need} บทต.`);
      return;
    }
    onSaveManualAlloc(draft);
    setEditing(false);
  };

  const handleReset = () => {
    onResetManualAlloc();
    setEditing(false);
  };

  return (
    <div>
      <div className="card">
        <div
          className="row"
          style={{
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <div>
            <b style={{ fontSize: 14, color: "#1a0e01" }}>
              สรุปการคำนวณแคร่ต่อผู้ประกอบการ
            </b>
            <div className="sub" style={{ margin: "2px 0 0" }}>
              คำนวณตามวันที่และจำนวนขบวนที่เลือกไว้ในหน้าจองแคร่
            </div>
          </div>
          <div className="row" style={{ gap: 6 }}>
            {!editing && trainCount > 0 && (
              <button className="alt sm" type="button" onClick={startEdit}>
                ✏️ แก้ไข
              </button>
            )}
            {editing && trainCount > 0 && (
              <>
                <button
                  className="save-btn sm"
                  type="button"
                  disabled={isBadDraft}
                  onClick={handleSave}
                >
                  บันทึก &amp; จัดขบวนใหม่
                </button>
                <button
                  className="alt sm"
                  type="button"
                  onClick={() => setEditing(false)}
                >
                  ยกเลิก
                </button>
              </>
            )}
            {!editing && manualOverride && trainCount > 0 && (
              <button className="alt sm" type="button" onClick={handleReset}>
                รีเซ็ตตามสูตร
              </button>
            )}
          </div>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table id="sum">
            <thead>
              <tr>
                <th>ผู้ประกอบการ</th>
                <th>โควตาวันนั้น</th>
                <th>โควตา÷15×ขบวน</th>
                <th>ได้รับ (บทต.)</th>
              </tr>
            </thead>
            {trainCount > 0 && calc && (
              <tbody>
                {OPS.map((o, i) => (
                  <tr key={o}>
                    <td style={{ background: `var(--${o})` }}>{o}</td>
                    <td>{q[i]}</td>
                    <td>{calc.raw[i].toFixed(2)}</td>
                    <td>
                      {editing ? (
                        <input
                          type="number"
                          min={0}
                          value={draft[i]}
                          onChange={(e) => {
                            const next = [...draft] as QuotaTuple;
                            next[i] = Math.max(
                              0,
                              parseInt(e.target.value, 10) || 0
                            );
                            setDraft(next);
                          }}
                        />
                      ) : (
                        activeRes[i]
                      )}
                    </td>
                  </tr>
                ))}
                <tr>
                  <th>รวม</th>
                  <th>{sum(q)}</th>
                  <th>{calc.raw.reduce((x, y) => x + y, 0).toFixed(2)}</th>
                  <th>{got}</th>
                </tr>
              </tbody>
            )}
          </table>
        </div>

        {trainCount > 0 && editing && (
          <div className={`msg ${isBadDraft ? "warn" : "ok"}`}>
            {isBadDraft
              ? `ยอดรวม ${got} บทต. — ต้องปรับให้รวมเท่ากับ ${need} บทต. (${trainCount} ขบวน × ${WAGONS_PER_TRAIN})`
              : `ยอดรวมพอดี ${need} บทต. กด "บันทึก & จัดขบวนใหม่" เพื่อนำไปใช้`}
          </div>
        )}
        {trainCount > 0 && !editing && manualOverride && (
          <div className="msg ok">
            กำลังใช้ค่าที่แก้ไขเอง (รวม {got} บทต.)
          </div>
        )}
      </div>

      <div className="card">
        <b style={{ fontSize: 14, color: "#1a0e01" }}>
          โควตามาตรฐานรายวัน (แก้ไขได้)
        </b>
        <div className="sub" style={{ margin: "2px 0 10px" }}>
          ปรับโควตารวม 525 บทต./วัน (15 ขบวน)
          ระบบจะนำไปคำนวณในหน้าจองแคร่ทันที
        </div>
        <div style={{ overflowX: "auto" }}>
          <table id="qt">
            <thead>
              <tr>
                <th>วัน</th>
                {OPS.map((o) => (
                  <th key={o}>{o}</th>
                ))}
                <th>รวม</th>
              </tr>
            </thead>
            <tbody>
              {QUOTA_DAY_ORDER.map((d) => (
                <tr key={d}>
                  <td>{d}</td>
                  {quotaMap[d].map((val, i) => (
                    <td key={OPS[i]}>
                      <input
                        type="number"
                        min={0}
                        value={val}
                        onChange={(e) =>
                          onChangeQuota(
                            d,
                            i,
                            Math.max(0, parseInt(e.target.value, 10) || 0)
                          )
                        }
                      />
                    </td>
                  ))}
                  <td>{sum(quotaMap[d])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
