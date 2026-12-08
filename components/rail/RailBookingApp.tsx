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
  expectedOut: number[];
  expectedIn: number[];
  baseWarns: string[];
}

function buildSideSchedule(
  date: string,
  runningSet: Set<number>,
  firstOp: number,
  quotaMap: QuotaMap,
  manualAlloc: Record<string, QuotaTuple>,
  offset: number
): { rows: TrainRow[]; expected: number[] } {
  const n = runningSet.size;
  if (!date || n === 0) {
    return {
      rows: toSideRows([], runningSet, offset),
      expected: [],
    };
  }
  const day = dayOfIso(date);
  const q = quotaMap[day];
  const key = `${date}_${n}`;
  const override = manualAlloc[key];
  const baseAlloc = alloc(q, n);
  const expected =
    override && sum(override) === n * WAGONS_PER_TRAIN
      ? override.slice()
      : baseAlloc.res;
  const { seq } = build(expected, n, firstOp);
  return {
    rows: toSideRows(seq, runningSet, offset),
    expected,
  };
}

function buildScheduleSnapshot(
  date: string,
  runningOut: Set<number>,
  runningIn: Set<number>,
  firstOp: number,
  quotaMap: QuotaMap,
  manualAlloc: Record<string, QuotaTuple>
): ScheduleSnapshot {
  if (!date || (runningOut.size === 0 && runningIn.size === 0)) {
    return {
      outRows: [],
      inRows: [],
      expectedOut: [],
      expectedIn: [],
      baseWarns: [],
    };
  }
  const day = dayOfIso(date);
  const q = quotaMap[day];
  const outSide = buildSideSchedule(
    date,
    runningOut,
    firstOp,
    quotaMap,
    manualAlloc,
    0
  );
  const inSide = buildSideSchedule(
    date,
    runningIn,
    firstOp,
    quotaMap,
    manualAlloc,
    1
  );
  const baseWarns =
    sum(q) !== DAILY_QUOTA_TOTAL
      ? ["โควตารวมของวันนี้ไม่เท่ากับ 525 บทต. ยอดที่ได้อาจไม่พอดี"]
      : [];

  return {
    outRows: outSide.rows,
    inRows: inSide.rows,
    expectedOut: outSide.expected,
    expectedIn: inSide.expected,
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
  const [runningOut, setRunningOut] = useState<Set<number>>(
    () => new Set(makeDefaultRunning(DEFAULT_TRAIN_COUNT))
  );
  const [runningIn, setRunningIn] = useState<Set<number>>(
    () => new Set(makeDefaultRunning(DEFAULT_TRAIN_COUNT))
  );
  const [quotaMap, setQuotaMap] = useState<QuotaMap>(() => cloneDefaultQuota());
  const [manualAlloc, setManualAlloc] = useState<Record<string, QuotaTuple>>(
    {}
  );

  const [schedule, setSchedule] = useState<ScheduleSnapshot>(() => {
    const def = new Set(makeDefaultRunning(DEFAULT_TRAIN_COUNT));
    return buildScheduleSnapshot(
      DEFAULT_DATE,
      def,
      def,
      0,
      cloneDefaultQuota(),
      {}
    );
  });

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
      nextOut: Set<number>,
      nextIn: Set<number>,
      nextFirst: number,
      nextQuota: QuotaMap,
      nextManualAlloc: Record<string, QuotaTuple>,
      curMatchBook: MatchBookMap
    ) => {
      const snap = buildScheduleSnapshot(
        nextDate,
        nextOut,
        nextIn,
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
      runningOut,
      runningIn,
      firstOp,
      quotaMap,
      manualAlloc,
      matchBook
    );
  };

  const handleTrainCountChange = (count: number) => {
    const next = makeDefaultRunning(count);
    const nextOut = new Set(next);
    const nextIn = new Set(next);
    setRunningOut(nextOut);
    setRunningIn(nextIn);
    applyRecompute(
      date,
      nextOut,
      nextIn,
      firstOp,
      quotaMap,
      manualAlloc,
      matchBook
    );
  };

  const handleToggleTrainChip = (idx: number) => {
    const turnOn = !runningOut.has(idx);
    const nextOut = new Set(runningOut);
    const nextIn = new Set(runningIn);
    if (turnOn) {
      nextOut.add(idx);
      nextIn.add(idx);
    } else {
      nextOut.delete(idx);
      nextIn.delete(idx);
    }
    setRunningOut(nextOut);
    setRunningIn(nextIn);
    applyRecompute(
      date,
      nextOut,
      nextIn,
      firstOp,
      quotaMap,
      manualAlloc,
      matchBook
    );
  };

  const handleToggleSideTrainChip = (side: "out" | "in", idx: number) => {
    const nextOut = new Set(runningOut);
    const nextIn = new Set(runningIn);
    const target = side === "out" ? nextOut : nextIn;
    if (target.has(idx)) target.delete(idx);
    else target.add(idx);
    setRunningOut(nextOut);
    setRunningIn(nextIn);
    applyRecompute(
      date,
      nextOut,
      nextIn,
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
      runningOut,
      runningIn,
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
      runningOut,
      runningIn,
      firstOp,
      nextQuota,
      manualAlloc,
      matchBook
    );
  };

  const allocKey = `${date}_${runningOut.size}`;
  const currentManualOverride = useMemo(() => {
    const ov = manualAlloc[allocKey];
    if (!ov || sum(ov) !== runningOut.size * WAGONS_PER_TRAIN) return null;
    return ov;
  }, [manualAlloc, allocKey, runningOut.size]);

  const handleSaveManualAlloc = (vals: QuotaTuple) => {
    const nextManual = { ...manualAlloc, [allocKey]: vals };
    setManualAlloc(nextManual);
    applyRecompute(
      date,
      runningOut,
      runningIn,
      firstOp,
      quotaMap,
      nextManual,
      matchBook
    );
  };

  const handleResetManualAlloc = () => {
    const nextManual = { ...manualAlloc };
    delete nextManual[allocKey];
    setManualAlloc(nextManual);
    applyRecompute(
      date,
      runningOut,
      runningIn,
      firstOp,
      quotaMap,
      nextManual,
      matchBook
    );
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
    if (runningOut.size === 0 && runningIn.size === 0) {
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
      schedule.expectedOut
    );
    const inRes = validateSide(
      "ขาเข้า",
      schedule.inRows,
      firstOp,
      schedule.expectedIn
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
    runningOut.size,
    runningIn.size,
    schedule.outRows,
    schedule.inRows,
    schedule.expectedOut,
    schedule.expectedIn,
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
      running: [...runningOut].sort((a, b) => a - b),
      runningIn: [...runningIn].sort((a, b) => a - b),
      quota: [...quotaMap[day]],
      expected: schedule.expectedOut.slice(),
      expectedIn: schedule.expectedIn.slice(),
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
    setRunningOut(new Set(rec.running || []));
    const loadedIn =
      rec.runningIn ||
      (rec.inRows
        ? rec.inRows.filter((r) => !r.off).map((r) => r.no)
        : rec.running || []);
    setRunningIn(new Set(loadedIn));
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
      expectedOut: (rec.expected || []).slice(),
      expectedIn: (rec.expectedIn || rec.expected || []).slice(),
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
            runningOut={runningOut}
            runningIn={runningIn}
            onChangeTrainCount={handleTrainCountChange}
            onToggleTrainChip={handleToggleTrainChip}
            onToggleSideTrainChip={handleToggleSideTrainChip}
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
            quota={date ? quotaMap[dayOfIso(date)] : undefined}
            expected={schedule.expectedOut}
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
            trainCount={runningOut.size}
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
