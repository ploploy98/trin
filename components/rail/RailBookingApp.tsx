"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  alloc,
  build,
  sum,
  toSideRows,
  validateSide,
} from "@/lib/rail/allocation";
import {
  DAILY_QUOTA_TOTAL,
  DEFAULT_DATE,
  DEFAULT_TRAIN_COUNT,
  WAGONS_PER_TRAIN,
  actKey,
  cloneDefaultQuota,
  dayOfIso,
  fmtThaiDate,
  makeDefaultRunning,
} from "@/lib/rail/constants";
import { loadStore, saveStore } from "@/lib/rail/storage";
import {
  OPS,
  type ActualMap,
  type BookingRecord,
  type DayName,
  type MatchBookMap,
  type NoteMap,
  type QuotaMap,
  type QuotaTuple,
  type RecordStore,
  type TabId,
  type TrainRow,
} from "@/lib/rail/types";
import { AppDrawer } from "./AppDrawer";
import { BookingView } from "./BookingView";
import { HomeView } from "./HomeView";
import { NoticeView } from "./NoticeView";
import { QuotaView } from "./QuotaView";
import { StatsView } from "./StatsView";

interface ScheduleSnapshot {
  outRows: TrainRow[];
  inRows: TrainRow[];
  expected: number[];
  baseWarns: string[];
}

function buildScheduleSnapshot(
  date: string,
  runningSet: Set<number>,
  firstOp: number,
  quotaMap: QuotaMap,
  manualAlloc: Record<string, QuotaTuple>
): ScheduleSnapshot {
  if (!date || runningSet.size === 0) {
    return {
      outRows: [],
      inRows: [],
      expected: [],
      baseWarns: [],
    };
  }
  const day = dayOfIso(date);
  const q = quotaMap[day];
  const n = runningSet.size;
  const key = `${date}_${n}`;
  const override = manualAlloc[key];
  const baseAlloc = alloc(q, n);
  const expected =
    override && sum(override) === n * WAGONS_PER_TRAIN
      ? override.slice()
      : baseAlloc.res;
  const { seq } = build(expected, n, firstOp);
  const baseWarns =
    sum(q) !== DAILY_QUOTA_TOTAL
      ? ["โควตารวมของวันนี้ไม่เท่ากับ 525 บทต. ยอดที่ได้อาจไม่พอดี"]
      : [];

  return {
    outRows: toSideRows(seq, runningSet, 0),
    inRows: toSideRows(seq, runningSet, 1),
    expected,
    baseWarns,
  };
}

function syncActualsForRows(
  rows: TrainRow[],
  matchBook: MatchBookMap,
  prevActuals: ActualMap
): ActualMap {
  let changed = false;
  const next = { ...prevActuals };
  rows.forEach((r) => {
    if (r.off || !matchBook[r.trainNo]) return;
    for (let k = 0; k < 3; k++) {
      const p = r.parts?.[k] || { op: null, qty: null };
      next[actKey(r.trainNo, k)] = {
        comp: p.op != null ? OPS[p.op] : "",
        qty: p.qty != null && !Number.isNaN(p.qty) ? String(p.qty) : "",
      };
      changed = true;
    }
  });
  return changed ? next : prevActuals;
}

export function RailBookingApp() {
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [date, setDate] = useState(DEFAULT_DATE);
  const [firstOp, setFirstOp] = useState(0);
  const [running, setRunning] = useState<Set<number>>(
    () => new Set(makeDefaultRunning(DEFAULT_TRAIN_COUNT))
  );
  const [quotaMap, setQuotaMap] = useState<QuotaMap>(() => cloneDefaultQuota());
  const [manualAlloc, setManualAlloc] = useState<Record<string, QuotaTuple>>(
    {}
  );

  const [schedule, setSchedule] = useState<ScheduleSnapshot>(() =>
    buildScheduleSnapshot(
      DEFAULT_DATE,
      new Set(makeDefaultRunning(DEFAULT_TRAIN_COUNT)),
      0,
      cloneDefaultQuota(),
      {}
    )
  );

  const [actuals, setActuals] = useState<ActualMap>({});
  const [notes, setNotes] = useState<NoteMap>({});
  const [matchBook, setMatchBook] = useState<MatchBookMap>({});

  const [store, setStore] = useState<RecordStore>({});
  const [noticeDate, setNoticeDate] = useState("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStore(loadStore());
  }, []);

  const recordsList = useMemo(
    () =>
      Object.values(store).sort((a, b) => b.date.localeCompare(a.date)),
    [store]
  );

  const applyRecompute = useCallback(
    (
      nextDate: string,
      nextRunning: Set<number>,
      nextFirst: number,
      nextQuota: QuotaMap,
      nextManualAlloc: Record<string, QuotaTuple>,
      curMatchBook: MatchBookMap
    ) => {
      const snap = buildScheduleSnapshot(
        nextDate,
        nextRunning,
        nextFirst,
        nextQuota,
        nextManualAlloc
      );
      setSchedule(snap);
      setActuals((prev) =>
        syncActualsForRows(
          [...snap.outRows, ...snap.inRows],
          curMatchBook,
          prev
        )
      );
    },
    []
  );

  const handleDateChange = (nextDate: string) => {
    setDate(nextDate);
    applyRecompute(
      nextDate,
      running,
      firstOp,
      quotaMap,
      manualAlloc,
      matchBook
    );
  };

  const handleTrainCountChange = (count: number) => {
    const nextRunning = new Set(makeDefaultRunning(count));
    setRunning(nextRunning);
    applyRecompute(
      date,
      nextRunning,
      firstOp,
      quotaMap,
      manualAlloc,
      matchBook
    );
  };

  const handleToggleTrainChip = (idx: number) => {
    const nextRunning = new Set(running);
    if (nextRunning.has(idx)) nextRunning.delete(idx);
    else nextRunning.add(idx);
    setRunning(nextRunning);
    applyRecompute(
      date,
      nextRunning,
      firstOp,
      quotaMap,
      manualAlloc,
      matchBook
    );
  };

  const handleFirstOpChange = (nextFirst: number) => {
    setFirstOp(nextFirst);
    applyRecompute(
      date,
      running,
      nextFirst,
      quotaMap,
      manualAlloc,
      matchBook
    );
  };

  const handleQuotaChange = (day: DayName, opIdx: number, val: number) => {
    const nextTuple = [...quotaMap[day]] as QuotaTuple;
    nextTuple[opIdx] = val;
    const nextQuota: QuotaMap = { ...quotaMap, [day]: nextTuple };
    setQuotaMap(nextQuota);
    applyRecompute(
      date,
      running,
      firstOp,
      nextQuota,
      manualAlloc,
      matchBook
    );
  };

  const allocKey = `${date}_${running.size}`;
  const currentManualOverride = useMemo(() => {
    const ov = manualAlloc[allocKey];
    if (!ov || sum(ov) !== running.size * WAGONS_PER_TRAIN) return null;
    return ov;
  }, [manualAlloc, allocKey, running.size]);

  const handleSaveManualAlloc = (vals: QuotaTuple) => {
    const nextManual = { ...manualAlloc, [allocKey]: vals };
    setManualAlloc(nextManual);
    applyRecompute(date, running, firstOp, quotaMap, nextManual, matchBook);
  };

  const handleResetManualAlloc = () => {
    const nextManual = { ...manualAlloc };
    delete nextManual[allocKey];
    setManualAlloc(nextManual);
    applyRecompute(date, running, firstOp, quotaMap, nextManual, matchBook);
  };

  const handleChangeBookPart = (
    side: "out" | "in",
    rowIndex: number,
    partIndex: number,
    field: "op" | "qty",
    value: number | null
  ) => {
    setSchedule((prev) => {
      const targetRows = side === "out" ? prev.outRows : prev.inRows;
      const updatedRows = targetRows.map((row, idx) => {
        if (idx !== rowIndex) return row;
        const parts = (row.parts || []).map((p, k) =>
          k === partIndex ? { ...p, [field]: value } : p
        );
        return { ...row, parts };
      });
      const updatedRow = updatedRows[rowIndex];
      if (updatedRow && matchBook[updatedRow.trainNo]) {
        setActuals((prevAct) =>
          syncActualsForRows([updatedRow], matchBook, prevAct)
        );
      }
      return side === "out"
        ? { ...prev, outRows: updatedRows }
        : { ...prev, inRows: updatedRows };
    });
  };

  const handleChangeActual = (
    trainNo: number,
    k: number,
    field: "comp" | "qty",
    value: string
  ) => {
    const key = actKey(trainNo, k);
    setActuals((prev) => ({
      ...prev,
      [key]: { ...(prev[key] || { comp: "", qty: "" }), [field]: value },
    }));
  };

  const handleChangeNote = (trainNo: number, value: string) => {
    setNotes((prev) => ({ ...prev, [trainNo]: value }));
  };

  const handleToggleMatchBook = (row: TrainRow) => {
    const next = !matchBook[row.trainNo];
    const nextMatch = { ...matchBook, [row.trainNo]: next };
    if (!next) delete nextMatch[row.trainNo];
    setMatchBook(nextMatch);
    if (next) {
      setActuals((prev) => syncActualsForRows([row], nextMatch, prev));
    }
  };

  const handleAllBookActual = () => {
    const allRows = [...schedule.outRows, ...schedule.inRows];
    const nextMatch: MatchBookMap = { ...matchBook };
    allRows.forEach((r) => {
      if (!r.off) nextMatch[r.trainNo] = true;
    });
    setMatchBook(nextMatch);
    setActuals((prev) => syncActualsForRows(allRows, nextMatch, prev));
  };

  const handleAllManualActual = () => {
    const nextMatch: MatchBookMap = { ...matchBook };
    [...schedule.outRows, ...schedule.inRows].forEach((r) => {
      delete nextMatch[r.trainNo];
    });
    setMatchBook(nextMatch);
  };

  const handleClearAllActual = () => {
    const allRows = [...schedule.outRows, ...schedule.inRows];
    const nextMatch: MatchBookMap = { ...matchBook };
    const nextAct: ActualMap = { ...actuals };
    allRows.forEach((r) => {
      delete nextMatch[r.trainNo];
      for (let k = 0; k < 3; k++) {
        delete nextAct[actKey(r.trainNo, k)];
      }
    });
    setMatchBook(nextMatch);
    setActuals(nextAct);
  };

  const validation = useMemo(() => {
    if (running.size === 0) {
      return {
        outBadSlots: new Set<number>(),
        inBadSlots: new Set<number>(),
        warnings: [] as string[],
      };
    }
    const outRes = validateSide(
      "ขาออก",
      schedule.outRows,
      firstOp,
      schedule.expected
    );
    const inRes = validateSide(
      "ขาเข้า",
      schedule.inRows,
      firstOp,
      schedule.expected
    );
    return {
      outBadSlots: outRes.badSlots,
      inBadSlots: inRes.badSlots,
      warnings: [
        ...schedule.baseWarns,
        ...outRes.warnings,
        ...inRes.warnings,
      ],
    };
  }, [
    running.size,
    schedule.outRows,
    schedule.inRows,
    schedule.expected,
    schedule.baseWarns,
    firstOp,
  ]);

  const handleSaveRecord = (): boolean => {
    if (!date) {
      alert("กรุณาเลือกวันที่ก่อนบันทึก");
      return false;
    }
    if (
      store[date] &&
      !confirm(
        `วันที่ ${fmtThaiDate(date)} บันทึกไว้แล้ว ต้องการบันทึกทับข้อมูลเดิมหรือไม่?`
      )
    ) {
      return false;
    }
    const day = dayOfIso(date);
    const actSnap: ActualMap = {};
    const noteSnap: NoteMap = {};
    const matchSnap: MatchBookMap = {};

    [...schedule.outRows, ...schedule.inRows].forEach((r) => {
      const no = r.trainNo;
      if (!r.off && matchBook[no]) matchSnap[no] = true;
      const nt = notes[no] || "";
      if (nt !== "") noteSnap[no] = nt;
      for (let k = 0; k < 3; k++) {
        const ac = actuals[actKey(no, k)];
        if (ac && (ac.comp !== "" || ac.qty !== "")) {
          actSnap[actKey(no, k)] = { ...ac };
        }
      }
    });

    const record: BookingRecord = {
      date,
      savedAt: new Date().toISOString(),
      first: firstOp,
      running: [...running].sort((a, b) => a - b),
      quota: [...quotaMap[day]],
      expected: schedule.expected.slice(),
      outRows: JSON.parse(JSON.stringify(schedule.outRows)) as TrainRow[],
      inRows: JSON.parse(JSON.stringify(schedule.inRows)) as TrainRow[],
      actuals: actSnap,
      notes: noteSnap,
      matchBook: matchSnap,
    };

    const nextDb = { ...store, [date]: record };
    saveStore(nextDb);
    setStore(nextDb);
    return true;
  };

  const handleLoadRecordToEditor = (dateStr: string) => {
    const rec = store[dateStr];
    if (!rec) return;
    const day = dayOfIso(rec.date);
    setDate(rec.date);
    setFirstOp(rec.first ?? 0);
    setRunning(new Set(rec.running || []));
    setActuals({ ...(rec.actuals || {}) });
    setNotes({ ...(rec.notes || {}) });
    const nextMatch: MatchBookMap = {};
    Object.entries(rec.matchBook || {}).forEach(([k, val]) => {
      if (val) nextMatch[Number(k)] = true;
    });
    setMatchBook(nextMatch);
    const baseWarns =
      sum(rec.quota || quotaMap[day]) !== DAILY_QUOTA_TOTAL
        ? ["โควตารวมของวันนี้ไม่เท่ากับ 525 บทต. ยอดที่ได้อาจไม่พอดี"]
        : [];
    setSchedule({
      outRows: JSON.parse(JSON.stringify(rec.outRows || [])) as TrainRow[],
      inRows: JSON.parse(JSON.stringify(rec.inRows || [])) as TrainRow[],
      expected: (rec.expected || []).slice(),
      baseWarns,
    });
    setActiveTab("book");
  };

  const handleOpenNotice = (dateStr: string) => {
    setNoticeDate(dateStr);
    setActiveTab("notice");
  };

  const handleDeleteRecord = (dateStr: string) => {
    const nextDb = { ...store };
    delete nextDb[dateStr];
    saveStore(nextDb);
    setStore(nextDb);
  };

  const handleImportRecords = (imported: RecordStore) => {
    const nextDb = { ...store, ...imported };
    saveStore(nextDb);
    setStore(nextDb);
  };

  return (
    <>
      <AppDrawer
        open={drawerOpen}
        onToggle={(next) =>
          setDrawerOpen((prev) => (next == null ? !prev : next))
        }
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        records={recordsList}
        currentDate={date}
        onOpenNotice={handleOpenNotice}
      />

      <main className="rail-main">
        {activeTab === "home" && (
          <HomeView
            currentDate={date}
            savedCount={recordsList.length}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === "book" && (
          <BookingView
            date={date}
            onChangeDate={handleDateChange}
            running={running}
            onChangeTrainCount={handleTrainCountChange}
            onToggleTrainChip={handleToggleTrainChip}
            firstOp={firstOp}
            onChangeFirstOp={handleFirstOpChange}
            outRows={schedule.outRows}
            inRows={schedule.inRows}
            actuals={actuals}
            notes={notes}
            matchBook={matchBook}
            outBadSlots={validation.outBadSlots}
            inBadSlots={validation.inBadSlots}
            warnings={validation.warnings}
            savedRecord={date ? store[date] || null : null}
            onChangeBookPart={handleChangeBookPart}
            onChangeActual={handleChangeActual}
            onChangeNote={handleChangeNote}
            onToggleMatchBook={handleToggleMatchBook}
            onAllBookActual={handleAllBookActual}
            onAllManualActual={handleAllManualActual}
            onClearAllActual={handleClearAllActual}
            onSaveRecord={handleSaveRecord}
            onOpenNotice={handleOpenNotice}
            onLoadRecord={handleLoadRecordToEditor}
          />
        )}

        {activeTab === "notice" && (
          <NoticeView
            records={recordsList}
            selectedDate={noticeDate || date}
            onSelectDate={setNoticeDate}
            onGoBook={() => setActiveTab("book")}
          />
        )}

        {activeTab === "stats" && (
          <StatsView
            records={recordsList}
            store={store}
            defaultMonth={date.slice(0, 7)}
            onOpenNotice={handleOpenNotice}
            onLoadRecordToEditor={handleLoadRecordToEditor}
            onDeleteRecord={handleDeleteRecord}
            onImportRecords={handleImportRecords}
          />
        )}

        {activeTab === "quota" && (
          <QuotaView
            date={date}
            trainCount={running.size}
            quotaMap={quotaMap}
            onChangeQuota={handleQuotaChange}
            manualOverride={currentManualOverride}
            onSaveManualAlloc={handleSaveManualAlloc}
            onResetManualAlloc={handleResetManualAlloc}
          />
        )}
      </main>
    </>
  );
}
