<!DOCTYPE html>
<html lang="th">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; font-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<title>ตารางการจองแคร่ประจำวัน</title>
<style>
@font-face{font-family:"TH Sarabun PSK";font-weight:400;font-style:normal;src:url("data:font/ttf;base64,__FONT_REG__") format("truetype")}
@font-face{font-family:"TH Sarabun PSK";font-weight:700;font-style:normal;src:url("data:font/ttf;base64,__FONT_BOLD__") format("truetype")}
:root{--bg:#fff8f8;--card:#fff;--line:#f2d2d5;--ink:#111111;--mut:#333333;--acc:#c81e2b;
--SSS:#d6e6f5;--ESCO:#ffe0b8;--ECTT:#d9f0dc;--NICD:#f9dce4;
--book:#ffffff;--book-hd:#f7f7f7;--act:#fff2f3;--act-hd:#ffe2e5}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"TH Sarabun PSK","TH Sarabun New",Tahoma,sans-serif;font-size:18px;padding:16px;line-height:1.45}
main{max-width:1280px;margin:0 auto}
h1{font-size:24px;margin:0 0 4px;color:#000}
.sub{color:var(--mut);font-size:16px;margin-bottom:14px}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;margin-bottom:14px}
.row{display:flex;flex-wrap:wrap;gap:12px}
label{display:flex;flex-direction:column;font-size:16px;color:var(--mut);gap:4px}
input,select{font:inherit;color:var(--ink);padding:6px 9px;border:1px solid var(--line);border-radius:8px;background:#fffcfc}
.day{align-self:flex-end;padding:6px 12px;background:#fde4e6;border-radius:8px;font-weight:bold;color:#000;min-height:36px}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.chip{border:1px solid var(--line);background:#fff;border-radius:999px;padding:2px 11px;font-size:16px;cursor:pointer;color:var(--mut)}
.chip.on{background:#fde4e6;border-color:var(--acc);color:#000;font-weight:bold}
details summary{cursor:pointer;color:#000;font-size:17px}
table{border-collapse:collapse;width:100%;font-size:16px}
th,td{border:1px solid #ebd0d3;padding:3px 5px;text-align:center}
th{background:#fdecee;color:#000}
th.bk,td.bk{background:var(--book)}
th.bk-hd{background:var(--book-hd);color:#000}
th.ac,td.ac{background:var(--act)}
th.ac-hd{background:var(--act-hd);color:#000}
tr.sub-row td{border-top:1px solid #f6e4e6}
tr.blk-end td{border-bottom:1.5px solid #d89aa0}
#qt td input,#sum td input{width:76px;text-align:center;padding:4px}
#tOut,#tIn,#nOut,#nIn{table-layout:fixed;min-width:520px}
#tOut th,#tIn th,#nOut th,#nIn th{white-space:nowrap}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
@media(max-width:1040px){.grid{grid-template-columns:1fr}}
.tt{font-weight:bold;text-align:center;padding:6px;border-radius:8px 8px 0 0}
.off{background:linear-gradient(90deg,var(--book) 50%,var(--act) 50%);color:#c81e2b;font-weight:bold;font-size:18px;height:72px}
.op-tag{display:inline-block;padding:0 7px;border-radius:4px;font-weight:bold;font-size:15px}
.op-sel{border:1px solid transparent;border-radius:4px;font:inherit;font-size:15px;font-weight:bold;color:var(--ink);padding:0 6px;text-align:center;text-align-last:center;cursor:pointer;background:transparent;max-width:100%;appearance:none;-webkit-appearance:none;line-height:1.35}
.op-sel.empty{width:100%;font-weight:normal}
.op-sel.op-0{background:var(--SSS)}.op-sel.op-1{background:var(--ESCO)}.op-sel.op-2{background:var(--ECTT)}.op-sel.op-3{background:var(--NICD)}
.op-sel:hover,.op-sel:focus{border-color:var(--acc);outline:none}
td.bk.bk-err{background:#fde2e4 !important;color:#b91c1c}
td.bk.bk-err .tbl-in{color:#b91c1c;font-weight:bold}
td.in-cell{padding:1px 3px}
.tbl-in{width:100%;min-width:0;border:1px solid transparent;background:transparent;padding:1px 3px;font:inherit;color:var(--ink);border-radius:4px;text-align:center;line-height:1.35}
.tbl-in.note{text-align:left;min-width:0;resize:none;overflow:hidden;height:66px;vertical-align:middle}
.tbl-in:hover,.tbl-in:focus{border-color:var(--acc);background:#fff;outline:none}
.msg{padding:8px 12px;border-radius:8px;font-size:17px;margin-top:8px}
.ok{background:#e3f5e7}.warn{background:#fff0d6}
button{font:inherit;background:var(--acc);color:#fff;border:0;border-radius:8px;padding:7px 14px;cursor:pointer}
button:disabled{opacity:.45;cursor:not-allowed}
button.alt{background:#fdecee;color:#000}
button.ok-btn{background:#c81e2b;color:#fff;border:1px solid #a61b26}
button.sm{padding:3px 10px;font-size:15px;border-radius:6px}
button.danger{background:#fde2e4;color:#b91c1c}
.topbar{display:flex;align-items:center;gap:12px;margin-bottom:14px}
.icon-btn{background:#fdecee;color:#000;border:1px solid var(--line);width:40px;height:40px;border-radius:999px;padding:0;display:inline-flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0}
.icon-btn:hover{background:#fbd9dd}
.backdrop{position:fixed;inset:0;background:rgba(43,26,28,.22);z-index:40;opacity:0;pointer-events:none;transition:opacity .2s ease}
.backdrop.open{opacity:1;pointer-events:auto}
.drawer{position:fixed;top:0;left:0;bottom:0;width:296px;max-width:85vw;background:#fff6f6;border-right:1px solid var(--line);z-index:50;padding:14px 12px;display:flex;flex-direction:column;gap:4px;transform:translateX(-100%);transition:transform .2s ease;overflow-y:auto;box-shadow:6px 0 24px rgba(100,20,30,.12)}
.drawer.open{transform:translateX(0)}
.drawer-hd{display:flex;align-items:center;justify-content:space-between;padding:4px 6px 12px}
.drawer-title{font-weight:bold;font-size:19px;color:#000}
.nav-item{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:transparent;color:var(--ink);border:0;border-radius:999px;padding:8px 14px;font-size:17px;cursor:pointer}
.nav-item:hover{background:#fdecee}
.nav-item.on{background:#fbd9dd;color:#000;font-weight:bold}
.nav-badge{margin-left:auto;background:#f7c4ca;color:#000;border-radius:999px;padding:0 8px;font-size:15px;font-weight:bold}
.nav-sep{height:1px;background:var(--line);margin:10px 6px}
.nav-sec{font-size:15px;color:var(--mut);padding:2px 12px 6px;font-weight:bold}
.nav-rec{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;text-align:left;background:transparent;color:var(--ink);border:0;border-radius:10px;padding:6px 12px;font-size:16px;cursor:pointer}
.nav-rec:hover{background:#fdecee}
.nav-rec.cur{background:#fde4e6;font-weight:bold;color:#000}
.nav-rec small{color:var(--mut);font-size:14px;white-space:nowrap}
.hide{display:none}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin:12px 0 14px}
.kpi{background:#fff8f8;border:1px solid var(--line);border-radius:10px;padding:10px 12px}
.kpi .k-lbl{font-size:15px;color:var(--mut)}
.kpi .k-val{font-size:21px;font-weight:bold;color:#000;margin-top:2px}
.pos{color:#15803d;font-weight:bold}.neg{color:#b91c1c;font-weight:bold}
.lock-pill{display:inline-flex;align-items:center;gap:5px;background:#fdecee;color:#000;border:1px solid #f2c2c6;border-radius:999px;padding:3px 12px;font-size:15px;font-weight:bold}
.nt-cell{text-align:left;vertical-align:middle;white-space:pre-wrap;word-break:break-word;padding:4px 6px}
.sub-h{min-height:22px;display:flex;align-items:center;justify-content:center}
.hero{position:relative;border-radius:18px;overflow:hidden;min-height:300px;display:flex;align-items:flex-end;margin-bottom:16px;border:1px solid #f2c2c6;box-shadow:0 10px 28px rgba(166,27,38,.14);background:#a61b26}
.hero-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 55%}
.hero-ov{position:absolute;inset:0;background:linear-gradient(105deg,rgba(128,12,22,.92) 0%,rgba(190,24,38,.74) 55%,rgba(35,18,20,.30) 100%)}
.hero-in{position:relative;z-index:2;padding:30px 28px;color:#fff;max-width:720px}
.hero-pill{display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.35);backdrop-filter:blur(4px);border-radius:999px;padding:3px 12px;font-size:15px;font-weight:bold}
.hero-title{font-size:42px;font-weight:bold;line-height:1.15;margin:10px 0 8px;text-shadow:0 2px 12px rgba(0,0,0,.3)}
.hero-sub{font-size:17px;line-height:1.5;color:rgba(255,255,255,.94);margin:0 0 18px}
.hero-acts{display:flex;flex-wrap:wrap;gap:10px}
.hero-btn-w{background:#fff;color:#000;font-weight:bold;border-radius:10px;padding:9px 18px;box-shadow:0 4px 12px rgba(0,0,0,.15)}
.hero-btn-w:hover{background:#fff5f6}
.hero-btn-g{background:rgba(255,255,255,.16);color:#fff;border:1px solid rgba(255,255,255,.55);font-weight:bold;border-radius:10px;padding:9px 18px}
.hero-btn-g:hover{background:rgba(255,255,255,.26)}
.home-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}
.h-card{background:#fff;border:1px solid var(--line);border-top:3px solid var(--acc);border-radius:14px;padding:16px;text-align:left;color:var(--ink);display:flex;flex-direction:column;gap:6px;transition:transform .15s ease,box-shadow .15s ease}
.h-card:hover{transform:translateY(-2px);box-shadow:0 8px 20px rgba(166,27,38,.10);border-color:#e5a5ac}
.h-card-t{font-size:18px;font-weight:bold;color:#000;display:flex;align-items:center;gap:8px}
.h-card-d{font-size:16px;color:var(--mut);line-height:1.4}
@media(max-width:640px){.hero{min-height:260px}.hero-in{padding:22px 18px}.hero-title{font-size:34px}}
.sync-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;background:#fff8f8;border:1px solid var(--line);border-radius:10px;padding:8px 12px;margin:0 0 12px}
.sync-bar b{color:#000;font-size:16px}
.sync-btn{margin-top:3px;padding:1px 7px;font-size:13px;line-height:1.25;border-radius:999px;border:1px solid #e5b8be;background:#fff;color:#000;white-space:nowrap;display:inline-block}
.sync-btn:hover{background:#fdecee}
.sync-btn.on{background:#e3f5e7;color:#15803d;border-color:#8fd1a3;font-weight:bold}
td.ac.synced{background:#f5fbf6}
.tbl-in[readonly]{cursor:default;color:#15803d;font-weight:bold}
.tbl-in[readonly]:hover,.tbl-in[readonly]:focus{border-color:transparent;background:transparent}
h2{font-size:21px;text-align:center;color:#000;margin:4px 0 12px}
@media print{body{background:#fff}.noprint{display:none}.card{border:0}.tbl-in,.op-sel{border-color:transparent;background:transparent}.op-sel.op-0{background:var(--SSS)}.op-sel.op-1{background:var(--ESCO)}.op-sel.op-2{background:var(--ECTT)}.op-sel.op-3{background:var(--NICD)}.tbl-in::placeholder{color:transparent}.tbl-in[readonly]{color:#000;font-weight:normal}td.ac.synced{background:var(--act)}}
</style>
</head>
<body>
<div class="backdrop noprint" id="backdrop"></div>
<aside class="drawer noprint" id="drawer" aria-label="เมนูนำทาง">
 <div class="drawer-hd">
  <span class="drawer-title">จองแคร่รถไฟ</span>
  <button class="icon-btn" id="drawerClose" type="button" title="ซ่อนเมนู" style="width:34px;height:34px;font-size:15px">✕</button>
 </div>
 <button class="nav-item on" id="tabHome" type="button"><span>🏠</span><span>หน้าหลัก</span></button>
 <button class="nav-item" id="tabBook" type="button"><span>📝</span><span>หน้าจองแคร่</span></button>
 <button class="nav-item" id="tabNotice" type="button"><span>📋</span><span>สรุปการแจ้งแคร่</span></button>
 <button class="nav-item" id="tabStats" type="button"><span>📊</span><span>สถิติรายเดือน</span><span class="nav-badge" id="recCnt">0</span></button>
 <button class="nav-item" id="tabQuota" type="button"><span>⚙️</span><span>โควตามาตรฐานรายวัน</span></button>
 <div class="nav-sep"></div>
 <div class="nav-sec">บันทึกสถิติย้อนหลัง</div>
 <div id="navRecords"></div>
</aside>

<main>
<div class="topbar">
 <button class="icon-btn noprint" id="drawerOpen" type="button" title="เปิดเมนูและสถิติ">☰</button>
 <div>
  <h1>จองแคร่รถไฟประจำวัน</h1>
  <div class="sub" style="margin:0">1 ขบวน = 35 บทต. | โควตาขาออก 15 ขบวน (525 บทต.) | ขาเข้าใช้โควตาเดียวกับขาออก</div>
 </div>
</div>

<div id="viewHome">
 <div class="hero">
  <img class="hero-img" alt="ลานตู้คอนเทนเนอร์รถไฟ" src="data:image/jpeg;base64,__HERO_B64__">
  <div class="hero-ov"></div>
  <div class="hero-in">
   <div class="hero-pill">🚆 ระบบบริหารจัดการจองแคร่รถไฟประจำวัน</div>
   <div class="hero-title">ยินดีต้อนรับ</div>
   <p class="hero-sub">ระบบคำนวณโควตา จัดเรียงขบวนรถไฟขนส่งตู้สินค้า (1 ขบวน = 35 บทต.) ตรวจสอบเงื่อนไขผู้ประกอบการอัตโนมัติ และบันทึกสถิติย้อนหลังรายเดือน</p>
   <div class="hero-acts">
    <button type="button" class="hero-btn-w" id="homeGoBook">📝 เริ่มจัดตารางจองแคร่</button>
    <button type="button" class="hero-btn-g" id="homeGoNotice">📋 ดูสรุปการแจ้งแคร่</button>
   </div>
  </div>
 </div>

 <div class="kpis" style="margin-top:0">
  <div class="kpi"><div class="k-lbl">วันที่ที่เปิดใช้งานล่าสุด</div><div class="k-val" id="homeCurDate">-</div></div>
  <div class="kpi"><div class="k-lbl">บันทึกแจ้งแคร่สะสม</div><div class="k-val" id="homeSavedCnt">0 วัน</div></div>
  <div class="kpi"><div class="k-lbl">ผู้ประกอบการในระบบ</div><div class="k-val" style="font-size:13px;display:flex;flex-wrap:wrap;gap:4px;margin-top:6px"><span class="op-tag" style="background:var(--SSS)">SSS</span><span class="op-tag" style="background:var(--ESCO)">ESCO</span><span class="op-tag" style="background:var(--ECTT)">ECTT</span><span class="op-tag" style="background:var(--NICD)">NICD</span></div></div>
 </div>

 <div class="home-grid">
  <button type="button" class="h-card" id="cardGoBook">
   <div class="h-card-t">📝 หน้าจองแคร่ประจำวัน</div>
   <div class="h-card-d">เลือกวันที่ จำนวนขบวน จัดลำดับ 35 บทต. แก้ไขตาราง และส่งออกไฟล์ Excel</div>
  </button>
  <button type="button" class="h-card" id="cardGoNotice">
   <div class="h-card-t">📋 สรุปการแจ้งแคร่</div>
   <div class="h-card-d">เปิดดูใบแจ้งแคร่ที่บันทึกไว้แบบอ่านอย่างเดียว พร้อมพิมพ์และส่งออก</div>
  </button>
  <button type="button" class="h-card" id="cardGoStats">
   <div class="h-card-t">📊 สถิติรายเดือน / ย้อนหลัง</div>
   <div class="h-card-d">สรุปยอดจองเทียบกับบรรทุกจริงแยกตามบริษัท ดูย้อนหลัง และสำรองข้อมูล</div>
  </button>
  <button type="button" class="h-card" id="cardGoQuota">
   <div class="h-card-t">⚙️ โควตามาตรฐานรายวัน</div>
   <div class="h-card-d">ปรับแก้โควตา 7 วัน และแก้ไขยอด บทต. ที่ได้รับต่อผู้ประกอบการ</div>
  </button>
 </div>
</div>

<div id="viewBook" class="hide">
<div class="card noprint">
 <div class="row">
  <label>วันที่เปิดจอง<input type="date" id="date" value="2026-11-27"></label>
  <div class="day" id="day">-</div>
  <label>จำนวนขบวนที่เปิดเดิน
   <select id="cnt"></select></label>
  <label>ผู้ประกอบการที่ได้ขบวนแรก
   <select id="first"><option value="0">SSS</option><option value="1">ESCO</option><option value="2">ECTT</option><option value="3">NICD</option></select></label>
 </div>
 <div class="sub" style="margin:10px 0 0">เลือกขบวนที่เดิน (กดเพื่อสลับเป็นงดเดิน)</div>
 <div class="chips" id="chips"></div>
</div>

<div class="card">
 <h2 id="title"></h2>
 <div class="sync-bar noprint">
  <b>บรรทุกจริง:</b>
  <button type="button" id="actAllBook" class="sm ok-btn">✓ บรรทุกจริงตามยอดจองทั้งหมด</button>
  <button type="button" id="actAllManual" class="sm alt">✎ ปลดล็อกแก้เองทั้งหมด</button>
  <button type="button" id="actClearAll" class="sm alt">✕ ล้างบรรทุกจริงทั้งหมด</button>
 </div>
 <div class="grid">
   <div style="overflow-x:auto"><div class="tt" style="background:#c81e2b;color:#fff">ขาออก</div><table id="tOut"></table></div>
   <div style="overflow-x:auto"><div class="tt" style="background:#fde4e6;color:#000;border:1px solid #f2c2c6;border-bottom:0">ขาเข้า</div><table id="tIn"></table></div>
 </div>
 <div id="msg"></div>
 <datalist id="opsList"><option value="SSS"><option value="ESCO"><option value="ECTT"><option value="NICD"></datalist>
 <div class="row noprint" style="margin-top:12px;align-items:center">
  <button class="ok-btn" id="saveRec" type="button">บันทึกสถิติ</button>
  <button class="alt hide" id="openNoticeBtn" type="button">ดูสรุปการแจ้งแคร่</button>
  <button class="alt hide" id="loadRec" type="button">โหลดที่บันทึกไว้</button>
  <button id="xlsx" type="button">ดาวน์โหลด Excel</button>
  <button class="alt" id="copy" type="button">คัดลอกตาราง</button>
  <button class="alt" type="button" onclick="window.print()">พิมพ์</button>
  <span id="saveStatus" class="sub" style="margin:0"></span>
 </div>
</div>
</div>

<div id="viewNotice" class="hide">
 <div class="card noprint">
  <div class="row" style="align-items:center;justify-content:space-between">
   <div class="row" style="align-items:center">
    <label>เลือกวันที่บันทึกไว้<select id="noticeDate"></select></label>
    <span class="lock-pill">🔒 บันทึกแล้ว · ดูได้อย่างเดียว (แก้ไขไม่ได้)</span>
   </div>
   <div class="row">
    <button id="noticeXlsx" type="button">ดาวน์โหลด Excel</button>
    <button class="alt" id="noticeCopy" type="button">คัดลอกตาราง</button>
    <button class="alt" type="button" onclick="window.print()">พิมพ์ใบแจ้งแคร่</button>
   </div>
  </div>
 </div>

 <div class="card" id="noticeEmpty" style="text-align:center;padding:28px">
  <div class="sub" style="margin-bottom:10px">ยังไม่มีใบแจ้งแคร่ที่บันทึกไว้ — กรุณาไปที่หน้าจองแคร่แล้วกดปุ่ม "บันทึกสถิติ"</div>
  <button type="button" id="noticeGoBook">ไปหน้าจองแคร่</button>
 </div>

 <div id="noticeBody" class="hide">
  <div class="card">
   <h2 id="noticeTitle"></h2>
   <div class="sub" id="noticeMeta" style="text-align:center"></div>
   <div style="overflow-x:auto;margin-bottom:14px"><table id="noticeSum"></table></div>
   <div class="grid">
    <div style="overflow-x:auto"><div class="tt" style="background:#c81e2b;color:#fff">ขาออก</div><table id="nOut"></table></div>
    <div style="overflow-x:auto"><div class="tt" style="background:#fde4e6;color:#000;border:1px solid #f2c2c6;border-bottom:0">ขาเข้า</div><table id="nIn"></table></div>
   </div>
  </div>
 </div>
</div>

<div id="viewQuota" class="hide">
 <div class="card">
  <div class="row" style="align-items:center;justify-content:space-between;margin-bottom:8px">
   <div>
    <b style="font-size:15px;color:#000">สรุปการคำนวณแคร่ต่อผู้ประกอบการ</b>
    <div class="sub" style="margin:2px 0 0">คำนวณตามวันที่และจำนวนขบวนที่เลือกไว้ในหน้าจองแคร่</div>
   </div>
   <div class="row" style="gap:6px">
    <button class="alt sm" id="editSumBtn" type="button">✏️ แก้ไข</button>
    <button class="ok-btn sm hide" id="saveSumBtn" type="button">บันทึก &amp; จัดขบวนใหม่</button>
    <button class="alt sm hide" id="cancelSumBtn" type="button">ยกเลิก</button>
    <button class="alt sm hide" id="resetSumBtn" type="button">รีเซ็ตตามสูตร</button>
   </div>
  </div>
  <div style="overflow-x:auto"><table id="sum"></table></div>
  <div id="sumMsg"></div>
 </div>
 <div class="card">
  <b style="font-size:15px;color:#000">โควตามาตรฐานรายวัน (แก้ไขได้)</b>
  <div class="sub" style="margin:2px 0 10px">ปรับโควตารวม 525 บทต./วัน (15 ขบวน) ระบบจะนำไปคำนวณในหน้าจองแคร่ทันที</div>
  <div style="overflow-x:auto"><table id="qt"></table></div>
 </div>
</div>

<div id="viewStats" class="hide">
 <div class="card">
  <div class="row" style="align-items:flex-end;justify-content:space-between">
   <div class="row" style="align-items:flex-end">
    <label>เลือกเดือน<input type="month" id="statMonth"></label>
    <label style="flex-direction:row;align-items:center;gap:6px;padding:7px 0;color:var(--ink);cursor:pointer">
     <input type="checkbox" id="statAll" style="width:auto"> ดูรวมทุกเดือน
    </label>
   </div>
   <div class="row">
    <button class="alt sm" id="statXlsx" type="button">ส่งออกสถิติ Excel</button>
    <button class="alt sm" id="exportJson" type="button">สำรองข้อมูล (.json)</button>
    <button class="alt sm" id="importJsonBtn" type="button">นำเข้าข้อมูล</button>
    <input type="file" id="importJson" accept="application/json" class="hide">
   </div>
  </div>
  <div class="kpis" id="statKpis"></div>
  <b style="font-size:14px">สรุปยอดจอง vs บรรทุกจริง แยกตามบริษัท</b>
  <div style="overflow-x:auto;margin-top:8px"><table id="statSum"></table></div>
 </div>

 <div class="card">
  <b style="font-size:14px">รายการใบจองที่บันทึกไว้ (ดูย้อนหลัง)</b>
  <div class="sub" style="margin:2px 0 8px">กด "เปิดดู / แก้ไข" เพื่อโหลดตารางวันนั้นกลับมาดู พิมพ์ หรือแก้ไขข้อมูลย้อนหลัง</div>
  <div style="overflow-x:auto"><table id="statList"></table></div>
 </div>
</div>
</main>

<script>
"use strict";
const OPS=["SSS","ESCO","ECTT","NICD"];
const DAYS=["อาทิตย์","จันทร์","อังคาร","พุธ","พฤหัสบดี","ศุกร์","เสาร์"];
const MONTHS=["มกราคม","กุมภาพันธ์","มีนาคม","เมษายน","พฤษภาคม","มิถุนายน","กรกฎาคม","สิงหาคม","กันยายน","ตุลาคม","พฤศจิกายน","ธันวาคม"];
const Q={"จันทร์":[155,158,104,108],"อังคาร":[167,164,98,96],"พุธ":[179,157,90,99],"พฤหัสบดี":[160,157,105,103],"ศุกร์":[166,144,107,108],"เสาร์":[176,155,99,95],"อาทิตย์":[159,158,95,113]};
const $=id=>document.getElementById(id);
const el=(t,txt,cls)=>{const e=document.createElement(t);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e};
const sum=a=>a.reduce((x,y)=>x+y,0);
let running=new Set();

/* ---------- allocation ---------- */
function alloc(q,n){
  const fl=q.map(x=>Math.floor(x*n/15)), fr=q.map(x=>(x*n)%15);
  let need=n*35-sum(fl);
  const idx=[0,1,2,3].sort((a,b)=>fr[b]-fr[a]||a-b);
  const res=fl.slice();
  for(let i=0;i<idx.length&&need>0;i++,need--) res[idx[i]]++;
  return {res,raw:q.map(x=>x*n/15),need};
}
function perms(a){if(a.length<2)return[a];const o=[];a.forEach((x,i)=>perms(a.filter((_,j)=>j!==i)).forEach(p=>o.push([x,...p])));return o}
function combos(b){const o=[];(function g(s,left,cur){if(!left){o.push(cur);return}for(let i=s;i<4;i++)g(i,left-1,[...cur,i])})(0,b,[]);return o}

function pour(r2,order){
  const trains=[];let cur=[],cap=35;
  for(const op of order){let amt=r2[op];
    while(amt>0){const t=Math.min(amt,cap);cur.push([op,t]);amt-=t;cap-=t;if(!cap){trains.push({parts:cur});cur=[];cap=35}}}
  return trains;
}
const opsOf=t=>t.parts.map(p=>p[0]);
const isFull=t=>t.parts.length===1&&t.parts[0][1]===35;

function scoreSeq(seq){
  let seenMix=false, inv=0, prefix=0, inPrefix=true;
  for(const t of seq){
    if(isFull(t)){if(inPrefix)prefix++;if(seenMix)inv++;}
    else{seenMix=true;inPrefix=false;}
  }
  return {inv, prefix};
}

function findFullSeq(fulls, first, forbidLastSet){
  const order=[0,1,2,3].map(i=>(first+i)%4);
  const tot=fulls.reduce((a,b)=>a+b,0);
  if(tot===0)return [];
  const fr=fulls.slice(), seq=[];
  if(fr[first]===0)return null;
  function okPigeon(prevOp, left){
    for(let o=0;o<4;o++){
      const maxAllow=o===prevOp?Math.floor(left/2):Math.ceil(left/2);
      if(fr[o]>maxAllow)return false;
    }
    return true;
  }
  function dfs(prevOp){
    const left=tot-seq.length;
    if(left===0)return !forbidLastSet.has(prevOp);
    if(!okPigeon(prevOp,left))return false;
    let cands=[];
    if(seq.length===0)cands=[first];
    else{
      const start=(order.indexOf(prevOp)+1)%4;
      for(let k=0;k<4;k++){const o=order[(start+k)%4];if(o!==prevOp&&fr[o]>0)cands.push(o)}
    }
    for(const o of cands){
      if(left===1&&forbidLastSet.has(o))continue;
      fr[o]--;seq.push({parts:[[o,35]]});
      if(dfs(o))return true;
      seq.pop();fr[o]++;
    }
    return false;
  }
  return dfs(-1)?seq:null;
}

function validMixedSuffixes(mixed, order1){
  if(mixed.length===0)return [[]];
  const res=[], used=mixed.map(()=>false), seq=[];
  function dfs(prev){
    if(seq.length===mixed.length){
      const l=seq[seq.length-1];
      if(isFull(l)&&l.parts[0][0]===order1)return;
      res.push(seq.slice());return;
    }
    for(let i=0;i<mixed.length;i++){
      if(used[i])continue;
      const os=opsOf(mixed[i]);
      if(os.some(o=>prev.includes(o)))continue;
      used[i]=true;seq.push(mixed[i]);dfs(os);seq.pop();used[i]=false;
    }
  }
  dfs([]);return res;
}

function sequence(fulls,mixed,m,first,relax){
  const order=[0,1,2,3].map(i=>(first+i)%4);
  const used=mixed.map(()=>false),fr=fulls.slice(),seq=[];let nodes=0;
  function dfs(prev,lastFull){
    if(++nodes>25000)return false;
    if(seq.length===m){
      if(relax)return true;
      const l=seq[m-1];return !(isFull(l)&&l.parts[0][0]===order[1]);
    }
    const start=lastFull<0?0:(order.indexOf(lastFull)+1)%4;
    const cands=[];
    for(let k=0;k<4;k++){const op=order[(start+k)%4];if(fr[op]>0)cands.push({f:op})}
    mixed.forEach((t,i)=>{if(!used[i])cands.push({m:i})});
    for(const c of cands){
      const t=c.f!=null?{parts:[[c.f,35]]}:mixed[c.m], os=opsOf(t);
      if(!relax){
        if(os.some(o=>prev.includes(o)))continue;
        if(seq.length===0&&!os.includes(first))continue;
      }
      if(c.f!=null)fr[c.f]--;else used[c.m]=true;
      seq.push(t);
      if(dfs(os,c.f!=null?c.f:lastFull))return true;
      seq.pop();if(c.f!=null)fr[c.f]++;else used[c.m]=false;
    }
    return false;
  }
  return dfs([],-1)?seq.slice():null;
}

function build(a,m,first){
  const order1=(first+1)%4;
  const f=a.map(x=>Math.floor(x/35)), r=a.map(x=>x%35);
  const configs=[], seen=new Set();
  for(let b=0;b<=3;b++){
    for(const cb of combos(b)){
      const f2=f.slice(), r2=r.slice();
      cb.forEach(o=>{f2[o]--;r2[o]+=35});
      if(f2.some(x=>x<0))continue;
      const ops=[0,1,2,3].filter(o=>r2[o]>0);
      for(const p of perms(ops)){
        const rawMixed=pour(r2,p);
        if(rawMixed.some(t=>opsOf(t).length>3))continue;
        const f3=f2.slice(), mixed=[];
        for(const t of rawMixed){
          if(isFull(t))f3[t.parts[0][0]]++;
          else mixed.push(t);
        }
        const key=f3.join(",")+"|"+mixed.map(t=>t.parts.map(x=>x.join(":")).join(",")).sort().join(";");
        if(seen.has(key))continue;
        seen.add(key);
        configs.push({f3,mixed,b});
        const fSum=f3.reduce((x,y)=>x+y,0);
        if(fSum===0){
          const ms=validMixedSuffixes(mixed,order1).filter(s=>opsOf(s[0]).includes(first));
          if(ms.length)return {seq:ms[0],relaxed:false};
        }else{
          const ms=validMixedSuffixes(mixed,order1);
          for(const sfx of ms){
            const forbid=sfx.length?new Set(opsOf(sfx[0])):new Set([order1]);
            const pfx=findFullSeq(f3,first,forbid);
            if(pfx)return {seq:pfx.concat(sfx),relaxed:false};
          }
        }
      }
    }
  }
  let best=null, bestScore=null;
  for(const {f3,mixed,b} of configs){
    const s=sequence(f3,mixed,m,first,false);
    if(!s)continue;
    const sc=scoreSeq(s);
    if(!best || sc.inv<bestScore.inv || (sc.inv===bestScore.inv && sc.prefix>bestScore.prefix) || (sc.inv===bestScore.inv && sc.prefix===bestScore.prefix && b<bestScore.b)){
      best=s; bestScore={...sc,b};
      if(sc.inv===0)break;
    }
  }
  if(best)return {seq:best,relaxed:false};
  const mixed=pour(r,[0,1,2,3].filter(o=>r[o]>0));
  return {seq:sequence(f,mixed,m,first,true)||[],relaxed:true};
}

/* ---------- UI ---------- */
const outNo=i=>4431+2*i;
function readQuota(day){return[0,1,2,3].map(i=>Math.max(0,parseInt(document.getElementById("q_"+day+"_"+i).value)||0))}

function setRunningDefault(n){running=new Set();for(let i=15-n;i<15;i++)running.add(i)}
function drawChips(){
  const c=$("chips");c.textContent="";
  for(let i=0;i<15;i++){
    const b=el("span",String(outNo(i)),"chip"+(running.has(i)?" on":""));
    b.onclick=()=>{running.has(i)?running.delete(i):running.add(i);$("cnt").value=String(running.size||1);render()};
    c.appendChild(b);
  }
}
const actuals={}, notes={}, matchBook={};
const actKey=(no,k)=>no+"_"+k;
const getAct=(no,k)=>actuals[actKey(no,k)]||{comp:"",qty:""};
const setAct=(no,k,field,val)=>{const key=actKey(no,k);actuals[key]={...getAct(no,k),[field]:val}};
const getNote=no=>notes[no]||"";
const setNote=(no,val)=>{notes[no]=val};
function syncTrainActualFromBook(r){
  if(!r||r.off)return;
  for(let k=0;k<3;k++){
    const p=r.parts[k]||{op:null,qty:null};
    actuals[actKey(r.trainNo,k)]={
      comp:p.op!=null?OPS[p.op]:"",
      qty:p.qty!=null&&!isNaN(p.qty)?String(p.qty):""
    };
  }
}
function syncDomActuals(no){
  const synced=!!matchBook[no];
  [$("tOut"),$("tIn")].forEach(tb=>{
    if(!tb)return;
    tb.querySelectorAll('input[data-train="'+no+'"]').forEach(inp=>{
      const ac=getAct(no,+inp.dataset.k);
      inp.value=ac[inp.dataset.field];
      inp.readOnly=synced;
      if(inp.parentElement)inp.parentElement.classList.toggle("synced",synced);
    });
  });
}
function makeActInput(no,k,field,ph,list){
  const inp=el("input",null,"tbl-in");
  inp.type="text";inp.placeholder=ph;inp.value=getAct(no,k)[field];
  inp.dataset.train=String(no);inp.dataset.k=String(k);inp.dataset.field=field;
  inp.readOnly=!!matchBook[no];
  if(list)inp.setAttribute("list",list);
  inp.oninput=()=>{if(!inp.readOnly)setAct(no,k,field,inp.value)};
  return inp;
}
function makeNoteInput(no){
  const ta=el("textarea",null,"tbl-in note");
  ta.placeholder="";ta.value=getNote(no);
  ta.oninput=()=>setNote(no,ta.value);
  return ta;
}
function makeBookSelect(row,k){
  const sel=el("select",null,"op-sel");
  const opt0=el("option","");opt0.value="";sel.appendChild(opt0);
  OPS.forEach((o,i)=>{const op=el("option",o);op.value=String(i);sel.appendChild(op)});
  const syncCls=()=>{
    const cur=row.parts[k].op;
    sel.className="op-sel"+(cur==null?" empty":" op-"+cur);
  };
  sel.value=row.parts[k].op==null?"":String(row.parts[k].op);
  syncCls();
  sel.onchange=()=>{
    row.parts[k].op=sel.value===""?null:+sel.value;
    syncCls();
    if(matchBook[row.trainNo]){syncTrainActualFromBook(row);syncDomActuals(row.trainNo)}
    validateAll();
  };
  return sel;
}
function makeBookQty(row,k){
  const inp=el("input",null,"tbl-in");
  inp.type="text";inp.inputMode="numeric";
  inp.value=row.parts[k].qty===null?"":String(row.parts[k].qty);
  inp.oninput=()=>{
    const v=inp.value.trim();
    row.parts[k].qty=v===""?null:Number(v);
    if(matchBook[row.trainNo]){syncTrainActualFromBook(row);syncDomActuals(row.trainNo)}
    validateAll();
  };
  return inp;
}
function fillTable(tb,rows){
  tb.textContent="";
  const cg=el("colgroup");
  ["12%","16%","13%","16%","13%","30%"].forEach(w=>{const c=el("col");c.style.width=w;cg.appendChild(c)});
  tb.appendChild(cg);
  const h1=el("tr"), h2=el("tr");
  const thNo=el("th","ขบวนที่");thNo.rowSpan=2;h1.appendChild(thNo);
  const thBk=el("th","จอง","bk-hd");thBk.colSpan=2;h1.appendChild(thBk);
  const thAc=el("th","บรรทุกจริง","ac-hd");thAc.colSpan=2;h1.appendChild(thAc);
  const thNt=el("th","หมายเหตุ");thNt.rowSpan=2;h1.appendChild(thNt);
  ["บริษัท","บทต."].forEach(t=>h2.appendChild(el("th",t,"bk-hd")));
  ["บริษัท","บทต."].forEach(t=>h2.appendChild(el("th",t,"ac-hd")));
  tb.appendChild(h1);tb.appendChild(h2);

  rows.forEach((r,idx)=>{
    if(r.off){
      const tr=el("tr",null,"blk-end");
      const tdNo=el("td",String(r.trainNo));tdNo.rowSpan=3;tr.appendChild(tdNo);
      const tdOff=el("td","งดเดิน","off");tdOff.colSpan=4;tdOff.rowSpan=3;tr.appendChild(tdOff);
      const tdNt=el("td",null,"in-cell");tdNt.rowSpan=3;tdNt.appendChild(makeNoteInput(r.trainNo));tr.appendChild(tdNt);
      tb.appendChild(tr);
      tb.appendChild(el("tr",null,"sub-row"));
      tb.appendChild(el("tr",null,"sub-row blk-end"));
      return;
    }
    const synced=!!matchBook[r.trainNo];
    for(let k=0;k<3;k++){
      const tr=el("tr",null,(k>0?"sub-row":"")+(k===2?" blk-end":""));
      if(k===0){
        const tdNo=el("td");tdNo.rowSpan=3;
        tdNo.appendChild(el("div",String(r.trainNo)));
        const tog=el("button",synced?"✓ ตามจอง":"✎ แก้เอง","sync-btn noprint"+(synced?" on":""));
        tog.type="button";
        tog.title="สลับโหมดบรรทุกจริง: ตามยอดจอง / กรอกแก้ไขเอง";
        tog.onclick=()=>{
          const next=!matchBook[r.trainNo];
          matchBook[r.trainNo]=next;
          if(next)syncTrainActualFromBook(r);
          tog.className="sync-btn noprint"+(next?" on":"");
          tog.textContent=next?"✓ ตามจอง":"✎ แก้เอง";
          syncDomActuals(r.trainNo);
        };
        tdNo.appendChild(tog);
        tr.appendChild(tdNo);
      }
      const b1=el("td",null,"bk in-cell"), b2=el("td",null,"bk in-cell");
      b1.dataset.slot=String(idx);b2.dataset.slot=String(idx);
      b1.appendChild(makeBookSelect(r,k));
      b2.appendChild(makeBookQty(r,k));
      const a1=el("td",null,"ac in-cell"+(synced?" synced":"")), a2=el("td",null,"ac in-cell"+(synced?" synced":""));
      a1.appendChild(makeActInput(r.trainNo,k,"comp","","opsList"));
      a2.appendChild(makeActInput(r.trainNo,k,"qty",""));
      tr.appendChild(b1);tr.appendChild(b2);tr.appendChild(a1);tr.appendChild(a2);
      if(k===0){const tdNt=el("td",null,"in-cell");tdNt.rowSpan=3;tdNt.appendChild(makeNoteInput(r.trainNo));tr.appendChild(tdNt)}
      tb.appendChild(tr);
    }
  });
}
let outRows=[], inRows=[], lastExpected=[], lastBaseWarns=[];
function toSideRows(seq,offset){
  let k=0;
  return Array.from({length:15},(_,i)=>{
    const trainNo=outNo(i)+offset;
    if(!running.has(i))return {no:i,trainNo,off:true};
    const tr=seq[k];
    const parts=[0,1,2].map(j=>{
      const p=tr&&tr.parts[j];
      return p?{op:p[0],qty:p[1]}:{op:null,qty:null};
    });
    k++;
    return {no:i,trainNo,parts};
  });
}
function validateSide(label,sideRows,first,expectedRes){
  const w=[], badSlots=new Set(), order1=(first+1)%4;
  const active=sideRows.filter(r=>!r.off);
  const totals=[0,0,0,0];
  active.forEach((r,i)=>{
    let sumQ=0, hasBadPart=false;
    const seenOps=new Set();
    r.parts.forEach(p=>{
      const hasOp=p.op!==null, hasQ=p.qty!==null&&!isNaN(p.qty)&&p.qty>0;
      if(p.qty!==null&&(isNaN(p.qty)||p.qty<0)){hasBadPart=true}
      if((hasOp&&!hasQ)||(!hasOp&&hasQ)){hasBadPart=true}
      if(hasOp&&hasQ){
        sumQ+=p.qty;
        totals[p.op]+=p.qty;
        if(seenOps.has(p.op)){w.push(`${label} ขบวน ${r.trainNo}: มีบริษัท ${OPS[p.op]} ซ้ำในขบวน`);badSlots.add(r.no)}
        seenOps.add(p.op);
      }
    });
    if(hasBadPart){w.push(`${label} ขบวน ${r.trainNo}: ระบุบริษัทและจำนวน บทต. ให้ถูกต้อง`);badSlots.add(r.no)}
    if(sumQ!==35){w.push(`${label} ขบวน ${r.trainNo}: รวม ${sumQ} บทต. (${sumQ>35?"เกิน":"ไม่ครบ"} 35 บทต.)`);badSlots.add(r.no)}
    if(i>0){
      const prev=active[i-1];
      const prevOps=new Set(prev.parts.filter(p=>p.op!==null&&p.qty>0).map(p=>p.op));
      const dup=[...seenOps].filter(o=>prevOps.has(o));
      if(dup.length){
        w.push(`${label} ขบวน ${prev.trainNo} และ ${r.trainNo}: ${dup.map(o=>OPS[o]).join(", ")} ยกขนติดกัน`);
        badSlots.add(prev.no);badSlots.add(r.no);
      }
    }
  });
  if(active.length){
    const fOps=active[0].parts.filter(p=>p.op!==null&&p.qty>0).map(p=>p.op);
    if(!fOps.includes(first)){w.push(`${label} ขบวนแรก (${active[0].trainNo}) ไม่ใช่ ${OPS[first]}`);badSlots.add(active[0].no)}
    const l=active[active.length-1];
    const lActive=l.parts.filter(p=>p.op!==null&&p.qty>0);
    if(lActive.length===1&&lActive[0].op===order1&&lActive[0].qty===35){
      w.push(`${label} ขบวนสุดท้าย (${l.trainNo}) เป็นขบวนเต็มของ ${OPS[order1]} ซึ่งต้องเป็นรายแรกของวันถัดไป`);
      badSlots.add(l.no);
    }
  }
  if(expectedRes.length===4){
    const diffs=[0,1,2,3].filter(o=>totals[o]!==expectedRes[o]).map(o=>`${OPS[o]} ${totals[o]}/${expectedRes[o]}`);
    if(diffs.length)w.push(`${label} ยอดรวมไม่ตรงโควตา (${diffs.join(", ")})`);
  }
  return {w,badSlots};
}
function markTableErrors(tb,badSlots){
  tb.querySelectorAll("td.bk").forEach(td=>{
    td.classList.toggle("bk-err",badSlots.has(+td.dataset.slot));
  });
}
function validateAll(){
  const n=running.size, first=+$("first").value, msg=$("msg");
  if(!n)return;
  const outRes=validateSide("ขาออก",outRows,first,lastExpected);
  const inRes=validateSide("ขาเข้า",inRows,first,lastExpected);
  markTableErrors($("tOut"),outRes.badSlots);
  markTableErrors($("tIn"),inRes.badSlots);
  const warns=[...lastBaseWarns,...outRes.w,...inRes.w];
  if(warns.length){msg.className="msg warn";msg.textContent="ข้อควรตรวจสอบ: "+warns.join(" | ")}
  else{msg.className="msg ok";msg.textContent="ผ่านเงื่อนไขทั้งหมด (รวม "+n*35+" บทต. จาก "+n+" ขบวน)"}
}
const manualAlloc={};
let sumEditing=false;
const allocKey=()=>($("date").value||"")+"_"+running.size;
function updateSumMsg(usedRes,n,hasOv){
  const smsg=$("sumMsg");smsg.textContent="";smsg.className="";
  if(n===0)return;
  const need=n*35, got=sum(usedRes);
  if(sumEditing){
    const bad=got!==need;
    $("saveSumBtn").disabled=bad;
    smsg.className="msg "+(bad?"warn":"ok");
    smsg.textContent=bad?"ยอดรวม "+got+" บทต. — ต้องปรับให้รวมเท่ากับ "+need+" บทต. ("+n+" ขบวน × 35)":"ยอดรวมพอดี "+need+" บทต. กด \"บันทึก & จัดขบวนใหม่\" เพื่อนำไปใช้";
  }else if(hasOv){
    smsg.className="msg ok";
    smsg.textContent="กำลังใช้ค่าที่แก้ไขเอง (รวม "+got+" บทต.)";
  }
}
function renderHeaderAndSummary(day,n){
  const q=readQuota(day);
  const sm=$("sum");sm.textContent="";
  const h=el("tr");["ผู้ประกอบการ","โควตาวันนั้น","โควตา÷15×ขบวน","ได้รับ (บทต.)"].forEach(x=>h.appendChild(el("th",x)));sm.appendChild(h);
  const hasOv=Boolean(manualAlloc[allocKey()]);
  $("editSumBtn").classList.toggle("hide",sumEditing||n===0);
  $("saveSumBtn").classList.toggle("hide",!sumEditing||n===0);
  $("cancelSumBtn").classList.toggle("hide",!sumEditing||n===0);
  $("resetSumBtn").classList.toggle("hide",sumEditing||!hasOv||n===0);
  if(n===0){$("sumMsg").textContent="";$("sumMsg").className="";return {q,A:null}}
  const A=alloc(q,n);
  const usedRes=(manualAlloc[allocKey()]||A.res).slice();
  if(sum(usedRes)!==n*35&&!sumEditing){
    delete manualAlloc[allocKey()];
  }
  const activeRes=manualAlloc[allocKey()]?manualAlloc[allocKey()].slice():A.res;
  OPS.forEach((o,i)=>{
    const tr=el("tr");
    const t=el("td",o);t.style.background="var(--"+o+")";tr.appendChild(t);
    tr.appendChild(el("td",String(q[i])));
    tr.appendChild(el("td",A.raw[i].toFixed(2)));
    const tdRes=el("td");
    if(sumEditing){
      const inp=el("input");inp.type="number";inp.min="0";inp.id="sum_ed_"+i;inp.value=String(activeRes[i]);
      inp.oninput=()=>{
        const cur=[0,1,2,3].map(j=>Math.max(0,parseInt($("sum_ed_"+j).value)||0));
        $("sumEdTot").textContent=String(sum(cur));
        updateSumMsg(cur,n,hasOv);
      };
      tdRes.appendChild(inp);
    }else{
      tdRes.textContent=String(activeRes[i]);
    }
    tr.appendChild(tdRes);
    sm.appendChild(tr);
  });
  const tot=el("tr");
  tot.appendChild(el("th","รวม"));
  tot.appendChild(el("th",String(sum(q))));
  tot.appendChild(el("th",A.raw.reduce((x,y)=>x+y,0).toFixed(2)));
  const thTot=el("th",String(sum(activeRes)));thTot.id="sumEdTot";tot.appendChild(thTot);
  sm.appendChild(tot);
  updateSumMsg(activeRes,n,Boolean(manualAlloc[allocKey()]));
  return {q,A:{...A,res:activeRes}};
}
function render(){
  sumEditing=false;
  const v=$("date").value;
  if(!v){$("day").textContent="-";$("title").textContent="กรุณาเลือกวันที่";updateSaveState();return}
  const [y,mo,d]=v.split("-").map(Number);
  const day=DAYS[new Date(y,mo-1,d).getDay()];
  $("day").textContent="วัน"+day;
  $("title").textContent="ตารางการจองแคร่ประจำวัน ("+day+") ที่ "+d+" เดือน "+MONTHS[mo-1]+" พ.ศ. "+(y+543);
  drawChips();
  const run=[...running].sort((a,b)=>a-b),n=run.length,first=+$("first").value;
  const msg=$("msg");msg.textContent="";msg.className="";
  const {q,A}=renderHeaderAndSummary(day,n);
  if(n===0){outRows=[];inRows=[];fillTable($("tOut"),[]);fillTable($("tIn"),[]);msg.textContent="กรุณาเลือกขบวนที่เดินอย่างน้อย 1 ขบวน";msg.className="msg warn";updateSaveState();return}
  lastBaseWarns=[];
  if(sum(q)!==525)lastBaseWarns.push("โควตารวมของวันนี้ไม่เท่ากับ 525 บทต. ยอดที่ได้อาจไม่พอดี");
  const {seq}=build(A.res,n,first);
  lastExpected=A.res;
  outRows=toSideRows(seq,0);
  inRows=toSideRows(seq,1);
  [...outRows,...inRows].forEach(r=>{if(!r.off&&matchBook[r.trainNo])syncTrainActualFromBook(r)});
  fillTable($("tOut"),outRows);
  fillTable($("tIn"),inRows);
  validateAll();
  updateSaveState();
}

/* ---------- Storage & Monthly Stats ---------- */
const STORE_KEY="rail_booking_records_v1";
let memStore={};
function loadStore(){
  try{const raw=localStorage.getItem(STORE_KEY);return raw?JSON.parse(raw):{}}
  catch{return memStore}
}
function saveStore(db){
  memStore=db;
  try{localStorage.setItem(STORE_KEY,JSON.stringify(db))}catch{}
}
const fmtThaiDate=iso=>{
  const [y,m,d]=iso.split("-").map(Number);
  return d+" "+MONTHS[m-1]+" "+(y+543);
};
const dayOfIso=iso=>{const [y,m,d]=iso.split("-").map(Number);return DAYS[new Date(y,m-1,d).getDay()]};
function renderSidebarRecords(db){
  const box=$("navRecords");box.textContent="";
  const list=Object.values(db).sort((a,b)=>b.date.localeCompare(a.date));
  const curDate=$("date").value;
  if(!list.length){
    const emp=el("div","ยังไม่มีบันทึก — กด \"บันทึกสถิติ\" เพื่อเก็บ","nav-sec");
    emp.style.fontWeight="normal";box.appendChild(emp);return;
  }
  list.forEach(rec=>{
    const cnt=(rec.running||[]).length;
    const btn=el("button",null,"nav-rec"+(rec.date===curDate?" cur":""));
    btn.type="button";
    btn.appendChild(el("span","📄 "+fmtThaiDate(rec.date)));
    btn.appendChild(el("small",cnt+" ขบวน"));
    btn.onclick=()=>{openNotice(rec.date);toggleDrawer(false)};
    box.appendChild(btn);
  });
}
function updateSaveState(){
  const db=loadStore(), keys=Object.keys(db);
  $("recCnt").textContent=String(keys.length);
  $("homeSavedCnt").textContent=keys.length+" วัน";
  const v=$("date").value, rec=v?db[v]:null;
  $("homeCurDate").textContent=v?fmtThaiDate(v):"-";
  renderSidebarRecords(db);
  $("loadRec").classList.toggle("hide",!rec);
  $("openNoticeBtn").classList.toggle("hide",!rec);
  if(rec&&rec.savedAt){
    const dt=new Date(rec.savedAt);
    const tm=dt.toLocaleTimeString("th-TH",{hour:"2-digit",minute:"2-digit"});
    $("saveStatus").textContent="บันทึกไว้แล้ว ("+fmtThaiDate(v)+" "+tm+")";
  }else{
    $("saveStatus").textContent="";
  }
}
function saveCurrentRecord(){
  const v=$("date").value;
  if(!v){alert("กรุณาเลือกวันที่ก่อนบันทึก");return}
  const db=loadStore();
  if(db[v]&&!confirm("วันที่ "+fmtThaiDate(v)+" บันทึกไว้แล้ว ต้องการบันทึกทับข้อมูลเดิมหรือไม่?"))return;
  const day=dayOfIso(v);
  const actSnap={}, noteSnap={}, matchSnap={};
  [...outRows,...inRows].forEach(r=>{
    const no=r.trainNo;
    if(!r.off&&matchBook[no])matchSnap[no]=true;
    const nt=getNote(no);if(nt!=="")noteSnap[no]=nt;
    for(let k=0;k<3;k++){
      const ac=getAct(no,k);
      if(ac.comp!==""||ac.qty!=="")actSnap[actKey(no,k)]={...ac};
    }
  });
  db[v]={
    date:v,
    savedAt:new Date().toISOString(),
    first:+$("first").value,
    running:[...running].sort((a,b)=>a-b),
    quota:readQuota(day),
    expected:lastExpected.slice(),
    outRows:JSON.parse(JSON.stringify(outRows)),
    inRows:JSON.parse(JSON.stringify(inRows)),
    actuals:actSnap,
    notes:noteSnap,
    matchBook:matchSnap
  };
  saveStore(db);
  updateSaveState();
  const btn=$("saveRec");btn.textContent="บันทึกแล้ว ✓";
  setTimeout(()=>{btn.textContent="บันทึกสถิติ"},1500);
  if(!$("viewStats").classList.contains("hide"))renderStats();
}
function loadRecordToEditor(dateStr){
  const rec=loadStore()[dateStr];
  if(!rec)return;
  $("date").value=rec.date;
  $("first").value=String(rec.first??0);
  running=new Set(rec.running||[]);
  $("cnt").value=String(running.size||1);
  for(let i=0;i<15;i++){
    [0,1].forEach(side=>{
      const no=outNo(i)+side;
      delete notes[no];
      delete matchBook[no];
      for(let k=0;k<3;k++)delete actuals[actKey(no,k)];
    });
  }
  Object.entries(rec.actuals||{}).forEach(([k,val])=>{actuals[k]={...val}});
  Object.entries(rec.notes||{}).forEach(([k,val])=>{notes[k]=val});
  Object.entries(rec.matchBook||{}).forEach(([k,val])=>{if(val)matchBook[k]=true});
  const [y,mo,d]=rec.date.split("-").map(Number);
  const day=DAYS[new Date(y,mo-1,d).getDay()];
  $("day").textContent="วัน"+day;
  $("title").textContent="ตารางการจองแคร่ประจำวัน ("+day+") ที่ "+d+" เดือน "+MONTHS[mo-1]+" พ.ศ. "+(y+543);
  drawChips();
  renderHeaderAndSummary(day,running.size);
  lastBaseWarns=[];
  if(sum(rec.quota||readQuota(day))!==525)lastBaseWarns.push("โควตารวมของวันนี้ไม่เท่ากับ 525 บทต. ยอดที่ได้อาจไม่พอดี");
  lastExpected=(rec.expected||[]).slice();
  outRows=JSON.parse(JSON.stringify(rec.outRows||[]));
  inRows=JSON.parse(JSON.stringify(rec.inRows||[]));
  fillTable($("tOut"),outRows);
  fillTable($("tIn"),inRows);
  validateAll();
  updateSaveState();
  switchTab("book");
}
function calcSideSummary(sideRows, recActuals){
  const book=[0,0,0,0], act=[0,0,0,0];
  let trains=0, bookTot=0, actTot=0;
  (sideRows||[]).forEach(r=>{
    if(r.off)return;
    trains++;
    (r.parts||[]).forEach(p=>{
      if(p&&p.op!==null&&p.qty>0){book[p.op]+=p.qty;bookTot+=p.qty}
    });
    for(let k=0;k<3;k++){
      const ac=(recActuals||{})[actKey(r.trainNo,k)];
      if(ac&&ac.qty!==""){
        const q=Number(ac.qty);
        if(!isNaN(q)&&q>0){
          actTot+=q;
          const idx=OPS.indexOf((ac.comp||"").trim().toUpperCase());
          if(idx>=0)act[idx]+=q;
        }
      }
    }
  });
  return {trains,book,act,bookTot,actTot};
}
function getFilteredRecords(){
  const db=loadStore(), all=$("statAll").checked, m=$("statMonth").value;
  return Object.values(db)
    .filter(r=>all||!m||r.date.startsWith(m))
    .sort((a,b)=>b.date.localeCompare(a.date));
}
let lastStatAgg=null;
function renderStats(){
  const list=getFilteredRecords();
  const agg={
    days:list.length, outTrains:0, inTrains:0,
    exp:[0,0,0,0], outB:[0,0,0,0], outA:[0,0,0,0], inB:[0,0,0,0], inA:[0,0,0,0],
    outBTot:0, outATot:0, inBTot:0, inATot:0, rows:[]
  };
  list.forEach(rec=>{
    const so=calcSideSummary(rec.outRows,rec.actuals);
    const si=calcSideSummary(rec.inRows,rec.actuals);
    agg.outTrains+=so.trains; agg.inTrains+=si.trains;
    agg.outBTot+=so.bookTot; agg.outATot+=so.actTot;
    agg.inBTot+=si.bookTot; agg.inATot+=si.actTot;
    for(let i=0;i<4;i++){
      agg.exp[i]+=(rec.expected&&rec.expected[i])||0;
      agg.outB[i]+=so.book[i]; agg.outA[i]+=so.act[i];
      agg.inB[i]+=si.book[i]; agg.inA[i]+=si.act[i];
    }
    agg.rows.push({rec,so,si});
  });
  lastStatAgg=agg;

  const kpis=$("statKpis");kpis.textContent="";
  [
    ["จำนวนวันที่บันทึก",agg.days+" วัน"],
    ["ขบวนเปิดเดินรวม",agg.outTrains+" เที่ยวไป / "+agg.inTrains+" เที่ยวกลับ"],
    ["ยอดจองรวม (บทต.)",agg.outBTot+" / "+agg.inBTot],
    ["บรรทุกจริงรวม (บทต.)",agg.outATot+" / "+agg.inATot]
  ].forEach(([l,v])=>{
    const card=el("div",null,"kpi");
    card.appendChild(el("div",l,"k-lbl"));
    card.appendChild(el("div",v,"k-val"));
    kpis.appendChild(card);
  });

  const ss=$("statSum");ss.textContent="";
  const h=el("tr");
  ["บริษัท","โควตาที่จัดสรร","จองขาออก","บรรทุกจริงขาออก","ส่วนต่างขาออก","จองขาเข้า","บรรทุกจริงขาเข้า","ส่วนต่างขาเข้า"].forEach(t=>h.appendChild(el("th",t)));
  ss.appendChild(h);
  const diffCell=d=>{
    const td=el("td",(d>0?"+":"")+d);
    if(d>0)td.className="pos";else if(d<0)td.className="neg";
    return td;
  };
  OPS.forEach((o,i)=>{
    const tr=el("tr");
    const tdO=el("td",o);tdO.style.background="var(--"+o+")";tdO.style.fontWeight="bold";tr.appendChild(tdO);
    tr.appendChild(el("td",String(agg.exp[i])));
    tr.appendChild(el("td",String(agg.outB[i])));
    tr.appendChild(el("td",String(agg.outA[i])));
    tr.appendChild(diffCell(agg.outA[i]-agg.outB[i]));
    tr.appendChild(el("td",String(agg.inB[i])));
    tr.appendChild(el("td",String(agg.inA[i])));
    tr.appendChild(diffCell(agg.inA[i]-agg.inB[i]));
    ss.appendChild(tr);
  });
  const tot=el("tr");
  tot.appendChild(el("th","รวม"));
  tot.appendChild(el("th",String(sum(agg.exp))));
  tot.appendChild(el("th",String(agg.outBTot)));
  tot.appendChild(el("th",String(agg.outATot)));
  tot.appendChild(el("th",String((agg.outATot-agg.outBTot>0?"+":"")+(agg.outATot-agg.outBTot))));
  tot.appendChild(el("th",String(agg.inBTot)));
  tot.appendChild(el("th",String(agg.inATot)));
  tot.appendChild(el("th",String((agg.inATot-agg.inBTot>0?"+":"")+(agg.inATot-agg.inBTot))));
  ss.appendChild(tot);

  const sl=$("statList");sl.textContent="";
  const lh=el("tr");
  ["วันที่","วัน","ขบวนเดิน","จอง (ออก/เข้า)","บรรทุกจริง (ออก/เข้า)","ยอดจองขาออกแยกบริษัท","จัดการ"].forEach(t=>lh.appendChild(el("th",t)));
  sl.appendChild(lh);
  if(!agg.rows.length){
    const tr=el("tr"),td=el("td","ยังไม่มีข้อมูลที่บันทึกไว้ในเดือนนี้ — กดปุ่ม \"บันทึกสถิติ\" ในหน้าจองแคร่เพื่อเก็บข้อมูล");
    td.colSpan=7;td.style.color="var(--mut)";td.style.padding="16px";tr.appendChild(td);sl.appendChild(tr);
    return;
  }
  agg.rows.forEach(({rec,so,si})=>{
    const tr=el("tr");
    tr.appendChild(el("td",fmtThaiDate(rec.date)));
    tr.appendChild(el("td",dayOfIso(rec.date)));
    tr.appendChild(el("td",String(so.trains)));
    tr.appendChild(el("td",so.bookTot+" / "+si.bookTot));
    tr.appendChild(el("td",so.actTot+" / "+si.actTot));
    const bd=el("td");
    OPS.forEach((o,i)=>{
      const sp=el("span",o+": "+so.book[i],"op-tag");
      sp.style.background="var(--"+o+")";sp.style.margin="1px 2px";
      bd.appendChild(sp);
    });
    tr.appendChild(bd);
    const actTd=el("td");
    const bOpen=el("button","ดูสรุปแจ้งแคร่","alt sm");
    bOpen.type="button";bOpen.style.marginRight="4px";
    bOpen.onclick=()=>openNotice(rec.date);
    const bDel=el("button","ลบ","danger sm");
    bDel.type="button";
    bDel.onclick=()=>{
      if(!confirm("ต้องการลบสถิติวันที่ "+fmtThaiDate(rec.date)+" ใช่หรือไม่?"))return;
      const db=loadStore();delete db[rec.date];saveStore(db);updateSaveState();renderStats();
    };
    actTd.appendChild(bOpen);actTd.appendChild(bDel);tr.appendChild(actTd);
    sl.appendChild(tr);
  });
}
function fillReadOnlyTable(tb,rows,recActuals,recNotes){
  tb.textContent="";
  const cg=el("colgroup");
  ["12%","16%","13%","16%","13%","30%"].forEach(w=>{const c=el("col");c.style.width=w;cg.appendChild(c)});
  tb.appendChild(cg);
  const h1=el("tr"), h2=el("tr");
  const thNo=el("th","ขบวนที่");thNo.rowSpan=2;h1.appendChild(thNo);
  const thBk=el("th","จอง","bk-hd");thBk.colSpan=2;h1.appendChild(thBk);
  const thAc=el("th","บรรทุกจริง","ac-hd");thAc.colSpan=2;h1.appendChild(thAc);
  const thNt=el("th","หมายเหตุ");thNt.rowSpan=2;h1.appendChild(thNt);
  ["บริษัท","บทต."].forEach(t=>h2.appendChild(el("th",t,"bk-hd")));
  ["บริษัท","บทต."].forEach(t=>h2.appendChild(el("th",t,"ac-hd")));
  tb.appendChild(h1);tb.appendChild(h2);

  (rows||[]).forEach(r=>{
    const nt=(recNotes||{})[r.trainNo]||"";
    if(r.off){
      const tr=el("tr",null,"blk-end");
      const tdNo=el("td",String(r.trainNo));tdNo.rowSpan=3;tr.appendChild(tdNo);
      const tdOff=el("td","งดเดิน","off");tdOff.colSpan=4;tdOff.rowSpan=3;tr.appendChild(tdOff);
      const tdNt=el("td",nt,"nt-cell");tdNt.rowSpan=3;tr.appendChild(tdNt);
      tb.appendChild(tr);
      tb.appendChild(el("tr",null,"sub-row"));
      tb.appendChild(el("tr",null,"sub-row blk-end"));
      return;
    }
    for(let k=0;k<3;k++){
      const tr=el("tr",null,(k>0?"sub-row":"")+(k===2?" blk-end":""));
      if(k===0){const tdNo=el("td",String(r.trainNo));tdNo.rowSpan=3;tr.appendChild(tdNo)}
      const p=(r.parts&&r.parts[k])||{op:null,qty:null};
      const b1=el("td",null,"bk"), b2=el("td",p.qty!=null&&!isNaN(p.qty)?String(p.qty):"","bk");
      if(p.op!==null){
        const sp=el("span",OPS[p.op],"op-tag");sp.style.background="var(--"+OPS[p.op]+")";
        const d1=el("div",null,"sub-h");d1.appendChild(sp);b1.appendChild(d1);
      }else{
        b1.appendChild(el("div","\u00a0","sub-h"));
      }
      const ac=(recActuals||{})[actKey(r.trainNo,k)]||{comp:"",qty:""};
      const a1=el("td",null,"ac"), a2=el("td",ac.qty||"","ac");
      const compUp=(ac.comp||"").trim().toUpperCase(), cIdx=OPS.indexOf(compUp);
      if(cIdx>=0){
        const sp=el("span",OPS[cIdx],"op-tag");sp.style.background="var(--"+OPS[cIdx]+")";
        const d1=el("div",null,"sub-h");d1.appendChild(sp);a1.appendChild(d1);
      }else{
        a1.appendChild(el("div",ac.comp||"\u00a0","sub-h"));
      }
      tr.appendChild(b1);tr.appendChild(b2);tr.appendChild(a1);tr.appendChild(a2);
      if(k===0){const tdNt=el("td",nt,"nt-cell");tdNt.rowSpan=3;tr.appendChild(tdNt)}
      tb.appendChild(tr);
    }
  });
}
let currentNoticeRec=null;
function renderNotice(preferDate){
  const db=loadStore();
  const dates=Object.keys(db).sort((a,b)=>b.localeCompare(a));
  const sel=$("noticeDate");
  const cur=preferDate||sel.value||$("date").value;
  sel.textContent="";
  dates.forEach(dt=>{
    const rec=db[dt], cnt=(rec.running||[]).length;
    const opt=el("option",fmtThaiDate(dt)+" ("+dayOfIso(dt)+") - "+cnt+" ขบวน");
    opt.value=dt;sel.appendChild(opt);
  });
  const has=dates.length>0;
  $("noticeEmpty").classList.toggle("hide",has);
  $("noticeBody").classList.toggle("hide",!has);
  $("noticeXlsx").disabled=!has;$("noticeCopy").disabled=!has;
  if(!has){currentNoticeRec=null;return}
  const chosen=db[cur]?cur:dates[0];
  sel.value=chosen;
  const rec=db[chosen];
  currentNoticeRec=rec;
  const [y,mo,d]=rec.date.split("-").map(Number), day=DAYS[new Date(y,mo-1,d).getDay()];
  $("noticeTitle").textContent="สรุปการแจ้งแคร่ประจำวัน ("+day+") ที่ "+d+" เดือน "+MONTHS[mo-1]+" พ.ศ. "+(y+543);
  const so=calcSideSummary(rec.outRows,rec.actuals), si=calcSideSummary(rec.inRows,rec.actuals);
  const tm=rec.savedAt?new Date(rec.savedAt).toLocaleString("th-TH",{dateStyle:"short",timeStyle:"short"}):"-";
  $("noticeMeta").textContent="ขบวนเดิน "+so.trains+" ขบวน ("+so.bookTot+" บทต.) | รายแรก: "+OPS[rec.first??0]+" | บันทึกเมื่อ: "+tm;

  const ns=$("noticeSum");ns.textContent="";
  const h=el("tr");
  ["บริษัท","โควตาที่จัดสรร","จองขาออก","บรรทุกจริงขาออก","จองขาเข้า","บรรทุกจริงขาเข้า"].forEach(t=>h.appendChild(el("th",t)));
  ns.appendChild(h);
  OPS.forEach((o,i)=>{
    const tr=el("tr");
    const tdO=el("td",o);tdO.style.background="var(--"+o+")";tdO.style.fontWeight="bold";tr.appendChild(tdO);
    tr.appendChild(el("td",String((rec.expected&&rec.expected[i])||0)));
    tr.appendChild(el("td",String(so.book[i])));
    tr.appendChild(el("td",String(so.act[i])));
    tr.appendChild(el("td",String(si.book[i])));
    tr.appendChild(el("td",String(si.act[i])));
    ns.appendChild(tr);
  });
  const tot=el("tr");
  tot.appendChild(el("th","รวม"));
  tot.appendChild(el("th",String(sum(rec.expected||[]))));
  tot.appendChild(el("th",String(so.bookTot)));
  tot.appendChild(el("th",String(so.actTot)));
  tot.appendChild(el("th",String(si.bookTot)));
  tot.appendChild(el("th",String(si.actTot)));
  ns.appendChild(tot);

  fillReadOnlyTable($("nOut"),rec.outRows,rec.actuals,rec.notes);
  fillReadOnlyTable($("nIn"),rec.inRows,rec.actuals,rec.notes);
}
function openNotice(dateStr){
  renderNotice(dateStr);
  switchTab("notice");
}
function toggleDrawer(open){
  const d=$("drawer"), b=$("backdrop");
  const next=open==null?!d.classList.contains("open"):open;
  d.classList.toggle("open",next);
  b.classList.toggle("open",next);
}
function switchTab(which){
  $("tabHome").classList.toggle("on",which==="home");
  $("tabBook").classList.toggle("on",which==="book");
  $("tabNotice").classList.toggle("on",which==="notice");
  $("tabStats").classList.toggle("on",which==="stats");
  $("tabQuota").classList.toggle("on",which==="quota");
  $("viewHome").classList.toggle("hide",which!=="home");
  $("viewBook").classList.toggle("hide",which!=="book");
  $("viewNotice").classList.toggle("hide",which!=="notice");
  $("viewStats").classList.toggle("hide",which!=="stats");
  $("viewQuota").classList.toggle("hide",which!=="quota");
  if(which==="stats")renderStats();
  if(which==="notice")renderNotice();
}
function makeStatXlsx(agg,label){
  const L="ABCDEFGHI",grid={},merges=["A1:H1","A8:H8"];
  const put=(r,c,xml)=>{(grid[r]=grid[r]||{})[c]=xml};
  const S=(r,c,s,t)=>put(r,c,`<c r="${L[c]}${r}" s="${s}" t="inlineStr"><is><t>${esc(t)}</t></is></c>`);
  const N=(r,c,s,v)=>put(r,c,`<c r="${L[c]}${r}" s="${s}"><v>${v}</v></c>`);
  const E=(r,c,s)=>put(r,c,`<c r="${L[c]}${r}" s="${s}"/>`);
  S(1,0,1,"สรุปสถิติการจองแคร่ ("+label+")");for(let c=1;c<=7;c++)E(1,c,1);
  ["บริษัท","โควตาที่จัดสรร","จองขาออก","บรรทุกจริงขาออก","ส่วนต่างขาออก","จองขาเข้า","บรรทุกจริงขาเข้า","ส่วนต่างขาเข้า"].forEach((h,i)=>S(2,i,2,h));
  OPS.forEach((o,i)=>{const r=3+i;S(r,0,5+i,o);N(r,1,3,agg.exp[i]);N(r,2,3,agg.outB[i]);N(r,3,3,agg.outA[i]);N(r,4,3,agg.outA[i]-agg.outB[i]);N(r,5,3,agg.inB[i]);N(r,6,3,agg.inA[i]);N(r,7,3,agg.inA[i]-agg.inB[i])});
  S(7,0,2,"รวม");N(7,1,2,sum(agg.exp));N(7,2,2,agg.outBTot);N(7,3,2,agg.outATot);N(7,4,2,agg.outATot-agg.outBTot);N(7,5,2,agg.inBTot);N(7,6,2,agg.inATot);N(7,7,2,agg.inATot-agg.inBTot);
  S(8,0,1,"รายละเอียดรายวัน");for(let c=1;c<=7;c++)E(8,c,1);
  ["วันที่","วัน","ขบวนเดิน","จองขาออก","บรรทุกจริงขาออก","จองขาเข้า","บรรทุกจริงขาเข้า","หมายเหตุ"].forEach((h,i)=>S(9,i,2,h));
  agg.rows.forEach(({rec,so,si},idx)=>{
    const r=10+idx;
    S(r,0,3,fmtThaiDate(rec.date));S(r,1,3,dayOfIso(rec.date));N(r,2,3,so.trains);
    N(r,3,3,so.bookTot);N(r,4,3,so.actTot);N(r,5,3,si.bookTot);N(r,6,3,si.actTot);
    const nts=Object.values(rec.notes||{}).filter(Boolean).join(" | ");
    S(r,7,3,nts);
  });
  const sd=Object.keys(grid).map(Number).sort((a,b)=>a-b).map(r=>`<row r="${r}">`+Object.keys(grid[r]).map(Number).sort((a,b)=>a-b).map(c=>grid[r][c]).join("")+"</row>").join("");
  const W=[18,12,12,14,16,14,16,28];
  const sheet=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols>${W.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${sd}</sheetData><mergeCells count="${merges.length}">${merges.map(m=>`<mergeCell ref="${m}"/>`).join("")}</mergeCells></worksheet>`;
  const fill=c=>`<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`;
  const xf=(f,fi,b)=>`<xf numFmtId="0" fontId="${f}" fillId="${fi}" borderId="${b}" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>`;
  const styles=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="3"><font><sz val="13"/><name val="TH Sarabun PSK"/></font><font><b/><sz val="15"/><color rgb="FF000000"/><name val="TH Sarabun PSK"/></font><font><b/><sz val="13"/><color rgb="FF000000"/><name val="TH Sarabun PSK"/></font></fonts><fills count="8"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${["FDE2E4","FADADD","D6E6F5","FFE0B8","D9F0DC","F9DCE4"].map(fill).join("")}</fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFE6C2C6"/></left><right style="thin"><color rgb="FFE6C2C6"/></right><top style="thin"><color rgb="FFE6C2C6"/></top><bottom style="thin"><color rgb="FFE6C2C6"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="9">${[xf(0,0,0),xf(1,0,0),xf(2,2,1),xf(0,0,1),xf(2,3,1),xf(0,4,1),xf(0,5,1),xf(0,6,1),xf(0,7,1)].join("")}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  const X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  return zipStore([
    ["[Content_Types].xml",X+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
    ["_rels/.rels",X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ["xl/workbook.xml",X+'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="สถิติรายเดือน" sheetId="1" r:id="rId1"/></sheets></workbook>'],
    ["xl/_rels/workbook.xml.rels",X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
    ["xl/styles.xml",styles],
    ["xl/worksheets/sheet1.xml",sheet]
  ]);
}

/* ---------- Excel export (xlsx เขียนเอง ไม่ต้องใช้ไลบรารี) ---------- */
const MIME="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
function crc32(b){let crc=-1;for(let i=0;i<b.length;i++){crc^=b[i];for(let k=0;k<8;k++)crc=(crc>>>1)^(0xEDB88320&-(crc&1))}return(crc^-1)>>>0}
function zipStore(files){
  const enc=new TextEncoder(),parts=[],cen=[];let off=0;
  const u16=v=>[v&255,(v>>8)&255],u32=v=>[v&255,(v>>8)&255,(v>>16)&255,(v>>24)&255];
  files.forEach(([n,s])=>{
    const nb=enc.encode(n),d=enc.encode(s),c=crc32(d);
    const lh=new Uint8Array([0x50,0x4b,3,4,...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(c),...u32(d.length),...u32(d.length),...u16(nb.length),...u16(0)]);
    parts.push(lh,nb,d);
    cen.push([new Uint8Array([0x50,0x4b,1,2,...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(c),...u32(d.length),...u32(d.length),...u16(nb.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]),nb]);
    off+=lh.length+nb.length+d.length;
  });
  let csz=0;cen.forEach(([h,n])=>{parts.push(h,n);csz+=h.length+n.length});
  parts.push(new Uint8Array([0x50,0x4b,5,6,0,0,0,0,...u16(files.length),...u16(files.length),...u32(csz),...u32(off),0,0]));
  return new Blob(parts,{type:MIME});
}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function makeXlsx(title,outR,inR,actMap=actuals,noteMap=notes){
  const getA=(no,k)=>actMap[actKey(no,k)]||{comp:"",qty:""};
  const getN=no=>noteMap[no]||"";
  const L="ABCDEFGHIJKLM",grid={},merges=["A1:M1","A2:F2","H2:M2","A3:A4","B3:C3","D3:E3","F3:F4","H3:H4","I3:J3","K3:L3","M3:M4"];
  const put=(r,c,xml)=>{(grid[r]=grid[r]||{})[c]=xml};
  const S=(r,c,s,t)=>put(r,c,`<c r="${L[c]}${r}" s="${s}" t="inlineStr"><is><t>${esc(t)}</t></is></c>`);
  const N=(r,c,s,v)=>put(r,c,`<c r="${L[c]}${r}" s="${s}"><v>${v}</v></c>`);
  const E=(r,c,s)=>put(r,c,`<c r="${L[c]}${r}" s="${s}"/>`);
  S(1,0,1,title);for(let c=1;c<=12;c++)E(1,c,1);
  S(2,0,9,"ขาออก");S(2,7,10,"ขาเข้า");
  for(const c of [1,2,3,4,5])E(2,c,9);for(const c of [8,9,10,11,12])E(2,c,10);
  [0,7].forEach(o=>{
    S(3,o,2,"ขบวนที่");E(4,o,2);
    S(3,o+1,12,"จอง");E(3,o+2,12);S(4,o+1,12,"บริษัท");S(4,o+2,12,"บทต.");
    S(3,o+3,13,"บรรทุกจริง");E(3,o+4,13);S(4,o+3,13,"บริษัท");S(4,o+4,13,"บทต.");
    S(3,o+5,2,"หมายเหตุ");E(4,o+5,2);
  });
  for(let i=0;i<outR.length;i++){
    const r0=5+3*i;
    [[0,outR[i]],[7,inR[i]]].forEach(([o,row])=>{
      const no=row.trainNo;
      N(r0,o,11,no);E(r0+1,o,11);E(r0+2,o,11);merges.push(`${L[o]}${r0}:${L[o]}${r0+2}`);
      if(row.off){
        S(r0,o+1,4,"งดเดิน");
        for(let k=0;k<3;k++)for(const c of [1,2,3,4])if(k||c>1)E(r0+k,o+c,4);
        merges.push(`${L[o+1]}${r0}:${L[o+4]}${r0+2}`);
      }else for(let k=0;k<3;k++){
        const p=row.parts[k];
        if(p&&p.op!==null){
          S(r0+k,o+1,5+p.op,OPS[p.op]);
          if(p.qty!==null&&!isNaN(p.qty))N(r0+k,o+2,5+p.op,p.qty);else E(r0+k,o+2,5+p.op);
        }else{
          E(r0+k,o+1,14);
          if(p&&p.qty!==null&&!isNaN(p.qty))N(r0+k,o+2,14,p.qty);else E(r0+k,o+2,14);
        }
        const ac=getA(no,k);
        if(ac.comp.trim()!=="")S(r0+k,o+3,15,ac.comp);else E(r0+k,o+3,15);
        if(ac.qty.trim()!==""){const v=Number(ac.qty);if(!isNaN(v))N(r0+k,o+4,15,v);else S(r0+k,o+4,15,ac.qty)}else E(r0+k,o+4,15);
      }
      const nt=getN(no);
      if(nt.trim()!=="")S(r0,o+5,3,nt);else E(r0,o+5,3);
      E(r0+1,o+5,3);E(r0+2,o+5,3);merges.push(`${L[o+5]}${r0}:${L[o+5]}${r0+2}`);
    });
  }
  const sd=Object.keys(grid).map(Number).sort((a,b)=>a-b).map(r=>`<row r="${r}">`+Object.keys(grid[r]).map(Number).sort((a,b)=>a-b).map(c=>grid[r][c]).join("")+"</row>").join("");
  const W=[9,10,8,10,8,20,3,9,10,8,10,8,20];
  const sheet=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView showGridLines="0" workbookViewId="0"/></sheetViews><cols>${W.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${sd}</sheetData><mergeCells count="${merges.length}">${merges.map(m=>`<mergeCell ref="${m}"/>`).join("")}</mergeCells></worksheet>`;
  const fill=c=>`<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/><bgColor indexed="64"/></patternFill></fill>`;
  const xf=(f,fi,b)=>`<xf numFmtId="0" fontId="${f}" fillId="${fi}" borderId="${b}" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>`;
  const styles=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="6"><font><sz val="13"/><name val="TH Sarabun PSK"/></font><font><b/><sz val="16"/><color rgb="FF000000"/><name val="TH Sarabun PSK"/></font><font><b/><sz val="13"/><name val="TH Sarabun PSK"/></font><font><b/><sz val="13"/><color rgb="FFC81E2B"/><name val="TH Sarabun PSK"/></font><font><b/><sz val="13"/><color rgb="FFFFFFFF"/><name val="TH Sarabun PSK"/></font><font><b/><sz val="13"/><color rgb="FF000000"/><name val="TH Sarabun PSK"/></font></fonts><fills count="14"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${["FDE2E4","FADADD","D6E6F5","FFE0B8","D9F0DC","F9DCE4","C81E2B","FDE4E6","F7F7F7","FFE4E6","FFFFFF","FFF5F6"].map(fill).join("")}</fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFE6C2C6"/></left><right style="thin"><color rgb="FFE6C2C6"/></right><top style="thin"><color rgb="FFE6C2C6"/></top><bottom style="thin"><color rgb="FFE6C2C6"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="16">${[xf(0,0,0),xf(1,0,0),xf(5,2,1),xf(0,0,1),xf(3,3,1),xf(0,4,1),xf(0,5,1),xf(0,6,1),xf(0,7,1),xf(4,8,0),xf(5,9,0),xf(2,0,1),xf(5,10,1),xf(5,11,1),xf(0,12,1),xf(0,13,1)].join("")}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  const X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  return zipStore([
    ["[Content_Types].xml",X+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
    ["_rels/.rels",X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ["xl/workbook.xml",X+'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="ตารางจองแคร่" sheetId="1" r:id="rId1"/></sheets></workbook>'],
    ["xl/_rels/workbook.xml.rels",X+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
    ["xl/styles.xml",styles],
    ["xl/worksheets/sheet1.xml",sheet]
  ]);
}
function downloadXlsx(){
  if(!outRows.length)return;
  const a=document.createElement("a"),u=URL.createObjectURL(makeXlsx($("title").textContent,outRows,inRows));
  a.href=u;a.download="ตารางจองแคร่_"+$("date").value+".xlsx";document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(u),2000);
}

function copySideRows(btn,outR,inR,actMap=actuals,noteMap=notes,origLabel="คัดลอกตาราง"){
  const L=["ขบวนที่\tจอง (บริษัท)\tจอง (บทต.)\tบรรทุกจริง (บริษัท)\tบรรทุกจริง (บทต.)\tหมายเหตุ"];
  [outR,inR].forEach(sideRows=>sideRows.forEach(r=>{
    const no=r.trainNo, nt=(noteMap[no]||"").replace(/\s+/g," ");
    if(r.off){L.push(no+"\tงดเดิน\t\t\t\t"+nt)}
    else for(let k=0;k<3;k++){
      const p=r.parts[k], ac=actMap[actKey(no,k)]||{comp:"",qty:""};
      const opTxt=p&&p.op!==null?OPS[p.op]:"", qTxt=p&&p.qty!==null&&!isNaN(p.qty)?p.qty:"";
      if(!opTxt && qTxt==="" && !ac.comp && !ac.qty && k>0)continue;
      L.push((k?"":no)+"\t"+opTxt+"\t"+qTxt+"\t"+ac.comp+"\t"+ac.qty+"\t"+(k?"":nt));
    }
  }));
  navigator.clipboard.writeText(L.join("\n")).then(()=>{btn.textContent="คัดลอกแล้ว";setTimeout(()=>{btn.textContent=origLabel},1500)},()=>{btn.textContent="คัดลอกไม่สำเร็จ"});
}
function init(){
  const c=$("cnt");for(let i=1;i<=15;i++)c.appendChild(el("option",String(i)));
  c.value="10";setRunningDefault(10);
  c.onchange=()=>{setRunningDefault(+c.value);render()};
  $("date").oninput=render;$("first").onchange=render;
  const qt=$("qt"),h=el("tr");["วัน",...OPS,"รวม"].forEach(x=>h.appendChild(el("th",x)));qt.appendChild(h);
  Object.keys(Q).forEach(d=>{
    const tr=el("tr");tr.appendChild(el("td",d));
    Q[d].forEach((x,i)=>{const td=el("td"),inp=el("input");inp.type="number";inp.min="0";inp.value=x;inp.id="q_"+d+"_"+i;inp.oninput=()=>{tot.textContent=sum([0,1,2,3].map(j=>+document.getElementById("q_"+d+"_"+j).value||0));render()};td.appendChild(inp);tr.appendChild(td)});
    const tot=el("td",String(sum(Q[d])));tr.appendChild(tot);qt.appendChild(tr);
  });
  $("xlsx").onclick=downloadXlsx;
  $("copy").onclick=()=>copySideRows($("copy"),outRows,inRows);
  $("actAllBook").onclick=()=>{
    [...outRows,...inRows].forEach(r=>{
      if(r.off)return;
      matchBook[r.trainNo]=true;
      syncTrainActualFromBook(r);
    });
    fillTable($("tOut"),outRows);
    fillTable($("tIn"),inRows);
  };
  $("actAllManual").onclick=()=>{
    [...outRows,...inRows].forEach(r=>{delete matchBook[r.trainNo]});
    fillTable($("tOut"),outRows);
    fillTable($("tIn"),inRows);
  };
  $("actClearAll").onclick=()=>{
    [...outRows,...inRows].forEach(r=>{
      delete matchBook[r.trainNo];
      for(let k=0;k<3;k++)delete actuals[actKey(r.trainNo,k)];
    });
    fillTable($("tOut"),outRows);
    fillTable($("tIn"),inRows);
  };
  $("drawerOpen").onclick=()=>toggleDrawer(true);
  $("drawerClose").onclick=()=>toggleDrawer(false);
  $("backdrop").onclick=()=>toggleDrawer(false);
  document.addEventListener("keydown",e=>{if(e.key==="Escape")toggleDrawer(false)});
  $("tabHome").onclick=()=>{switchTab("home");toggleDrawer(false)};
  $("tabBook").onclick=()=>{switchTab("book");toggleDrawer(false)};
  $("tabNotice").onclick=()=>{switchTab("notice");toggleDrawer(false)};
  $("tabStats").onclick=()=>{switchTab("stats");toggleDrawer(false)};
  $("tabQuota").onclick=()=>{switchTab("quota");toggleDrawer(false)};
  $("homeGoBook").onclick=()=>switchTab("book");
  $("homeGoNotice").onclick=()=>switchTab("notice");
  $("cardGoBook").onclick=()=>switchTab("book");
  $("cardGoNotice").onclick=()=>switchTab("notice");
  $("cardGoStats").onclick=()=>switchTab("stats");
  $("cardGoQuota").onclick=()=>switchTab("quota");
  $("editSumBtn").onclick=()=>{
    const v=$("date").value;if(!v||!running.size)return;
    sumEditing=true;renderHeaderAndSummary(dayOfIso(v),running.size);
  };
  $("cancelSumBtn").onclick=()=>{
    const v=$("date").value;if(!v)return;
    sumEditing=false;renderHeaderAndSummary(dayOfIso(v),running.size);
  };
  $("saveSumBtn").onclick=()=>{
    const vals=[0,1,2,3].map(j=>Math.max(0,parseInt($("sum_ed_"+j).value)||0));
    if(sum(vals)!==running.size*35){alert("ยอดรวมต้องเท่ากับ "+running.size*35+" บทต.");return}
    manualAlloc[allocKey()]=vals;
    sumEditing=false;render();
  };
  $("resetSumBtn").onclick=()=>{
    delete manualAlloc[allocKey()];
    sumEditing=false;render();
  };
  $("saveRec").onclick=saveCurrentRecord;
  $("openNoticeBtn").onclick=()=>openNotice($("date").value);
  $("loadRec").onclick=()=>loadRecordToEditor($("date").value);
  $("noticeDate").onchange=()=>renderNotice($("noticeDate").value);
  $("noticeGoBook").onclick=()=>switchTab("book");
  $("noticeXlsx").onclick=()=>{
    if(!currentNoticeRec)return;
    const a=document.createElement("a"),u=URL.createObjectURL(makeXlsx($("noticeTitle").textContent,currentNoticeRec.outRows,currentNoticeRec.inRows,currentNoticeRec.actuals||{},currentNoticeRec.notes||{}));
    a.href=u;a.download="สรุปแจ้งแคร่_"+currentNoticeRec.date+".xlsx";document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(u),2000);
  };
  $("noticeCopy").onclick=()=>{if(currentNoticeRec)copySideRows($("noticeCopy"),currentNoticeRec.outRows,currentNoticeRec.inRows,currentNoticeRec.actuals||{},currentNoticeRec.notes||{})};
  $("statMonth").value=$("date").value.slice(0,7);
  $("statMonth").onchange=renderStats;
  $("statAll").onchange=renderStats;
  $("statXlsx").onclick=()=>{
    if(!lastStatAgg||!lastStatAgg.days){alert("ไม่มีข้อมูลสำหรับส่งออก");return}
    const lbl=$("statAll").checked?"ทั้งหมด":($("statMonth").value||"ทั้งหมด");
    const a=document.createElement("a"),u=URL.createObjectURL(makeStatXlsx(lastStatAgg,lbl));
    a.href=u;a.download="สถิติจองแคร่_"+lbl+".xlsx";document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(u),2000);
  };
  $("exportJson").onclick=()=>{
    const a=document.createElement("a"),u=URL.createObjectURL(new Blob([JSON.stringify(loadStore(),null,2)],{type:"application/json"}));
    a.href=u;a.download="backup_จองแคร่.json";document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(u),2000);
  };
  $("importJsonBtn").onclick=()=>$("importJson").click();
  $("importJson").onchange=e=>{
    const f=e.target.files[0];if(!f)return;
    f.text().then(txt=>{
      try{
        const obj=JSON.parse(txt);
        if(!obj||typeof obj!=="object")throw new Error();
        const db=loadStore();
        Object.entries(obj).forEach(([k,val])=>{if(val&&val.date&&val.outRows)db[k]=val});
        saveStore(db);updateSaveState();renderStats();
      }catch{alert("ไฟล์สำรองข้อมูลไม่ถูกต้อง")}
      e.target.value="";
    });
  };
  render();
}
init();
</script>
</body>
</html>




