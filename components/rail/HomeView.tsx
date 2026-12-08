"use client";

import { useEffect, useState } from "react";
import { fmtThaiDate } from "@/lib/rail/constants";
import { OPS, type TabId } from "@/lib/rail/types";

interface HomeViewProps {
  currentDate: string;
  savedCount: number;
  onNavigate: (tab: TabId) => void;
}

const HERO_SLIDES = [
  {
    src: "/images/hero-rail.jpg",
    alt: "ลานตู้คอนเทนเนอร์รถไฟ",
  },
  {
    src: "/images/hero-yard-1.jpg",
    alt: "ขบวนรถไฟขนส่งตู้สินค้าและรางคู่ในลานตู้",
  },
  {
    src: "/images/hero-yard-2.jpg",
    alt: "มุมสูงลานตู้คอนเทนเนอร์และขบวนรถไฟ",
  },
  {
    src: "/images/hero-yard-3.jpg",
    alt: "รางรถไฟและกองตู้คอนเทนเนอร์ในสถานีขนส่งสินค้า",
  },
] as const;

const HOME_CARDS: Array<{ tab: TabId; title: string; desc: string }> = [
  {
    tab: "book",
    title: "📝 หน้าจองแคร่ประจำวัน",
    desc: "เลือกวันที่ จำนวนขบวน จัดลำดับ 35 บทต. แก้ไขตาราง และส่งออกไฟล์ Excel",
  },
  {
    tab: "notice",
    title: "📋 สรุปการแจ้งแคร่",
    desc: "เปิดดูใบแจ้งแคร่ที่บันทึกไว้แบบอ่านอย่างเดียว พร้อมพิมพ์และส่งออก",
  },
  {
    tab: "stats",
    title: "📊 สถิติรายเดือน / ย้อนหลัง",
    desc: "สรุปยอดจองเทียบกับบรรทุกจริงแยกตามบริษัท ดูย้อนหลัง และสำรองข้อมูล",
  },
  {
    tab: "quota",
    title: "⚙️ โควตามาตรฐานรายวัน",
    desc: "ปรับแก้โควตา 7 วัน และแก้ไขยอด บทต. ที่ได้รับต่อผู้ประกอบการ",
  },
];

export function HomeView({
  currentDate,
  savedCount,
  onNavigate,
}: HomeViewProps) {
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div>
      <div className="hero">
        <div
          className="hero-track"
          style={{ transform: `translateX(-${slideIdx * 100}%)` }}
        >
          {HERO_SLIDES.map((slide) => (
            <div key={slide.src} className="hero-slide">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="hero-img" alt={slide.alt} src={slide.src} />
            </div>
          ))}
        </div>
        <div className="hero-ov" />
        <div className="hero-in">
          <div className="hero-pill">
            🚆 ระบบบริหารจัดการจองแคร่รถไฟประจำวัน
          </div>
          <div className="hero-title">ยินดีต้อนรับ</div>
          <p className="hero-sub">
            ระบบคำนวณโควตา จัดเรียงขบวนรถไฟขนส่งตู้สินค้า (1 ขบวน = 35 บทต.)
            ตรวจสอบเงื่อนไขผู้ประกอบการอัตโนมัติ และบันทึกสถิติย้อนหลังรายเดือน
          </p>
          <div className="hero-acts">
            <button
              type="button"
              className="hero-btn-w"
              onClick={() => onNavigate("book")}
            >
              📝 เริ่มจัดตารางจองแคร่
            </button>
            <button
              type="button"
              className="hero-btn-g"
              onClick={() => onNavigate("notice")}
            >
              📋 ดูสรุปการแจ้งแคร่
            </button>
          </div>
        </div>
        <div className="hero-dots" aria-label="ตัวเลือกรูปแนะนำ">
          {HERO_SLIDES.map((slide, idx) => (
            <button
              key={slide.src}
              type="button"
              aria-label={`รูปที่ ${idx + 1}`}
              className={`hero-dot${slideIdx === idx ? " on" : ""}`}
              onClick={() => setSlideIdx(idx)}
            />
          ))}
        </div>
      </div>

      <div className="kpis" style={{ marginTop: 0 }}>
        <div className="kpi">
          <div className="k-lbl">วันที่ที่เปิดใช้งานล่าสุด</div>
          <div className="k-val">
            {currentDate ? fmtThaiDate(currentDate) : "-"}
          </div>
        </div>
        <div className="kpi">
          <div className="k-lbl">บันทึกแจ้งแคร่สะสม</div>
          <div className="k-val">{savedCount} วัน</div>
        </div>
        <div className="kpi">
          <div className="k-lbl">ผู้ประกอบการในระบบ</div>
          <div
            className="k-val"
            style={{
              fontSize: 12,
              display: "flex",
              flexWrap: "wrap",
              gap: 4,
              marginTop: 4,
            }}
          >
            {OPS.map((op) => (
              <span
                key={op}
                className="op-tag"
                style={{ background: `var(--${op})` }}
              >
                {op}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="home-grid">
        {HOME_CARDS.map((card) => (
          <button
            key={card.tab}
            type="button"
            className="h-card"
            onClick={() => onNavigate(card.tab)}
          >
            <div className="h-card-t">{card.title}</div>
            <div className="h-card-d">{card.desc}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
