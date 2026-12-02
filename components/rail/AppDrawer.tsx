"use client";

import { useEffect } from "react";
import { fmtThaiDate } from "@/lib/rail/constants";
import type { BookingRecord, TabId } from "@/lib/rail/types";

interface AppDrawerProps {
  open: boolean;
  onToggle: (next?: boolean) => void;
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  records: BookingRecord[];
  currentDate: string;
  onOpenNotice: (date: string) => void;
}

const NAV_ITEMS: Array<{ id: TabId; icon: string; label: string }> = [
  { id: "home", icon: "🏠", label: "หน้าหลัก" },
  { id: "book", icon: "📝", label: "หน้าจองแคร่" },
  { id: "notice", icon: "📋", label: "สรุปการแจ้งแคร่" },
  { id: "stats", icon: "📊", label: "สถิติรายเดือน" },
  { id: "quota", icon: "⚙️", label: "โควตามาตรฐานรายวัน" },
];

export function AppDrawer({
  open,
  onToggle,
  activeTab,
  onSelectTab,
  records,
  currentDate,
  onOpenNotice,
}: AppDrawerProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onToggle(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onToggle]);

  return (
    <>
      <div
        className={`backdrop noprint${open ? " open" : ""}`}
        onClick={() => onToggle(false)}
      />
      <aside
        className={`drawer noprint${open ? " open" : ""}`}
        aria-label="เมนูนำทาง"
      >
        <div className="drawer-hd">
          <span className="drawer-title">จองแคร่รถไฟ</span>
          <button
            className="icon-btn"
            type="button"
            title="ซ่อนเมนู"
            onClick={() => onToggle(false)}
            style={{ width: 28, height: 28, fontSize: 13 }}
          >
            ✕
          </button>
        </div>

        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nav-item${activeTab === item.id ? " on" : ""}`}
            onClick={() => {
              onSelectTab(item.id);
              onToggle(false);
            }}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
            {item.id === "stats" && (
              <span className="nav-badge">{records.length}</span>
            )}
          </button>
        ))}

        <div className="nav-sep" />
        <div className="nav-sec">บันทึกสถิติย้อนหลัง</div>
        <div>
          {records.length === 0 ? (
            <div className="nav-sec" style={{ fontWeight: "normal" }}>
              ยังไม่มีบันทึก — กด &quot;บันทึกสถิติ&quot; เพื่อเก็บ
            </div>
          ) : (
            records.map((rec) => {
              const cnt = (rec.running || []).length;
              return (
                <button
                  key={rec.date}
                  type="button"
                  className={`nav-rec${rec.date === currentDate ? " cur" : ""}`}
                  onClick={() => {
                    onOpenNotice(rec.date);
                    onToggle(false);
                  }}
                >
                  <span>📄 {fmtThaiDate(rec.date)}</span>
                  <small>{cnt} ขบวน</small>
                </button>
              );
            })
          )}
        </div>
      </aside>

      <div className="topbar">
        <button
          className="icon-btn noprint"
          type="button"
          title="เปิดเมนูและสถิติ"
          onClick={() => onToggle(true)}
        >
          ☰
        </button>
        <div>
          <h1>จองแคร่รถไฟประจำวัน</h1>
          <div className="sub" style={{ margin: 0 }}>
            1 ขบวน = 35 บทต. | โควตาขาออก 15 ขบวน (525 บทต.) |
            ขาเข้าใช้โควตาเดียวกับขาออก
          </div>
        </div>
      </div>
    </>
  );
}
