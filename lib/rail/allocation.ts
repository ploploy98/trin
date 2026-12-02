import {
  MAX_TRAINS,
  WAGONS_PER_TRAIN,
  actKey,
  outNo,
} from "./constants";
import {
  OPS,
  type ActualMap,
  type AllocResult,
  type BookingRecord,
  type BuildResult,
  type SeqTrain,
  type SideSummary,
  type StatsAggregate,
  type TrainRow,
  type ValidationResult,
} from "./types";

export const sum = (arr: readonly number[]): number =>
  arr.reduce((acc, v) => acc + v, 0);

export function alloc(q: readonly number[], n: number): AllocResult {
  const fl = q.map((x) => Math.floor((x * n) / MAX_TRAINS));
  const fr = q.map((x) => (x * n) % MAX_TRAINS);
  let need = n * WAGONS_PER_TRAIN - sum(fl);
  const idx = [0, 1, 2, 3].sort((a, b) => fr[b] - fr[a] || a - b);
  const res = fl.slice();
  for (let i = 0; i < idx.length && need > 0; i++, need--) {
    res[idx[i]]++;
  }
  return {
    res,
    raw: q.map((x) => (x * n) / MAX_TRAINS),
    need,
  };
}

function perms(a: number[]): number[][] {
  if (a.length < 2) return [a];
  const out: number[][] = [];
  a.forEach((x, i) => {
    perms(a.filter((_, j) => j !== i)).forEach((p) => out.push([x, ...p]));
  });
  return out;
}

function combos(b: number): number[][] {
  const out: number[][] = [];
  function gen(start: number, left: number, cur: number[]) {
    if (!left) {
      out.push(cur);
      return;
    }
    for (let i = start; i < 4; i++) {
      gen(i, left - 1, [...cur, i]);
    }
  }
  gen(0, b, []);
  return out;
}

function pour(r2: number[], order: number[]): SeqTrain[] {
  const trains: SeqTrain[] = [];
  let cur: [number, number][] = [];
  let cap = WAGONS_PER_TRAIN;
  for (const op of order) {
    let amt = r2[op];
    while (amt > 0) {
      const take = Math.min(amt, cap);
      cur.push([op, take]);
      amt -= take;
      cap -= take;
      if (!cap) {
        trains.push({ parts: cur });
        cur = [];
        cap = WAGONS_PER_TRAIN;
      }
    }
  }
  return trains;
}

const opsOf = (t: SeqTrain): number[] => t.parts.map((p) => p[0]);
const isFull = (t: SeqTrain): boolean =>
  t.parts.length === 1 && t.parts[0][1] === WAGONS_PER_TRAIN;

function scoreSeq(seq: SeqTrain[]): { inv: number; prefix: number } {
  let seenMix = false;
  let inv = 0;
  let prefix = 0;
  let inPrefix = true;
  for (const t of seq) {
    if (isFull(t)) {
      if (inPrefix) prefix++;
      if (seenMix) inv++;
    } else {
      seenMix = true;
      inPrefix = false;
    }
  }
  return { inv, prefix };
}

function findFullSeq(
  fulls: number[],
  first: number,
  forbidLastSet: Set<number>
): SeqTrain[] | null {
  const order = [0, 1, 2, 3].map((i) => (first + i) % 4);
  const tot = sum(fulls);
  if (tot === 0) return [];
  const fr = fulls.slice();
  const seq: SeqTrain[] = [];
  if (fr[first] === 0) return null;

  function okPigeon(prevOp: number, left: number): boolean {
    for (let o = 0; o < 4; o++) {
      const maxAllow =
        o === prevOp ? Math.floor(left / 2) : Math.ceil(left / 2);
      if (fr[o] > maxAllow) return false;
    }
    return true;
  }

  function dfs(prevOp: number): boolean {
    const left = tot - seq.length;
    if (left === 0) return !forbidLastSet.has(prevOp);
    if (!okPigeon(prevOp, left)) return false;
    const cands: number[] = [];
    if (seq.length === 0) {
      cands.push(first);
    } else {
      const start = (order.indexOf(prevOp) + 1) % 4;
      for (let k = 0; k < 4; k++) {
        const o = order[(start + k) % 4];
        if (o !== prevOp && fr[o] > 0) cands.push(o);
      }
    }
    for (const o of cands) {
      if (left === 1 && forbidLastSet.has(o)) continue;
      fr[o]--;
      seq.push({ parts: [[o, WAGONS_PER_TRAIN]] });
      if (dfs(o)) return true;
      seq.pop();
      fr[o]++;
    }
    return false;
  }

  return dfs(-1) ? seq : null;
}

function validMixedSuffixes(
  mixed: SeqTrain[],
  order1: number
): SeqTrain[][] {
  if (mixed.length === 0) return [[]];
  const res: SeqTrain[][] = [];
  const used = mixed.map(() => false);
  const seq: SeqTrain[] = [];

  function dfs(prev: number[]) {
    if (seq.length === mixed.length) {
      const last = seq[seq.length - 1];
      if (isFull(last) && last.parts[0][0] === order1) return;
      res.push(seq.slice());
      return;
    }
    for (let i = 0; i < mixed.length; i++) {
      if (used[i]) continue;
      const os = opsOf(mixed[i]);
      if (os.some((o) => prev.includes(o))) continue;
      used[i] = true;
      seq.push(mixed[i]);
      dfs(os);
      seq.pop();
      used[i] = false;
    }
  }

  dfs([]);
  return res;
}

function sequence(
  fulls: number[],
  mixed: SeqTrain[],
  m: number,
  first: number,
  relax: boolean
): SeqTrain[] | null {
  const order = [0, 1, 2, 3].map((i) => (first + i) % 4);
  const used = mixed.map(() => false);
  const fr = fulls.slice();
  const seq: SeqTrain[] = [];
  let nodes = 0;

  function dfs(prev: number[], lastFull: number): boolean {
    if (++nodes > 25000) return false;
    if (seq.length === m) {
      if (relax) return true;
      const last = seq[m - 1];
      return !(isFull(last) && last.parts[0][0] === order[1]);
    }
    const start = lastFull < 0 ? 0 : (order.indexOf(lastFull) + 1) % 4;
    const cands: Array<{ f?: number; m?: number }> = [];
    for (let k = 0; k < 4; k++) {
      const op = order[(start + k) % 4];
      if (fr[op] > 0) cands.push({ f: op });
    }
    mixed.forEach((_, i) => {
      if (!used[i]) cands.push({ m: i });
    });
    for (const c of cands) {
      const t: SeqTrain =
        c.f != null ? { parts: [[c.f, WAGONS_PER_TRAIN]] } : mixed[c.m!];
      const os = opsOf(t);
      if (!relax) {
        if (os.some((o) => prev.includes(o))) continue;
        if (seq.length === 0 && !os.includes(first)) continue;
      }
      if (c.f != null) fr[c.f]--;
      else used[c.m!] = true;
      seq.push(t);
      if (dfs(os, c.f != null ? c.f : lastFull)) return true;
      seq.pop();
      if (c.f != null) fr[c.f]++;
      else used[c.m!] = false;
    }
    return false;
  }

  return dfs([], -1) ? seq.slice() : null;
}

export function build(a: readonly number[], m: number, first: number): BuildResult {
  const order1 = (first + 1) % 4;
  const f = a.map((x) => Math.floor(x / WAGONS_PER_TRAIN));
  const r = a.map((x) => x % WAGONS_PER_TRAIN);
  const configs: Array<{ f3: number[]; mixed: SeqTrain[]; b: number }> = [];
  const seen = new Set<string>();

  for (let b = 0; b <= 3; b++) {
    for (const cb of combos(b)) {
      const f2 = f.slice();
      const r2 = r.slice();
      cb.forEach((o) => {
        f2[o]--;
        r2[o] += WAGONS_PER_TRAIN;
      });
      if (f2.some((x) => x < 0)) continue;
      const ops = [0, 1, 2, 3].filter((o) => r2[o] > 0);
      for (const p of perms(ops)) {
        const rawMixed = pour(r2, p);
        if (rawMixed.some((t) => opsOf(t).length > 3)) continue;
        const f3 = f2.slice();
        const mixed: SeqTrain[] = [];
        for (const t of rawMixed) {
          if (isFull(t)) f3[t.parts[0][0]]++;
          else mixed.push(t);
        }
        const key =
          f3.join(",") +
          "|" +
          mixed
            .map((t) => t.parts.map((x) => x.join(":")).join(","))
            .sort()
            .join(";");
        if (seen.has(key)) continue;
        seen.add(key);
        configs.push({ f3, mixed, b });

        const fSum = sum(f3);
        if (fSum === 0) {
          const ms = validMixedSuffixes(mixed, order1).filter((s) =>
            s.length > 0 && opsOf(s[0]).includes(first)
          );
          if (ms.length) return { seq: ms[0], relaxed: false };
        } else {
          const ms = validMixedSuffixes(mixed, order1);
          for (const sfx of ms) {
            const forbid = sfx.length
              ? new Set(opsOf(sfx[0]))
              : new Set([order1]);
            const pfx = findFullSeq(f3, first, forbid);
            if (pfx) return { seq: pfx.concat(sfx), relaxed: false };
          }
        }
      }
    }
  }

  let best: SeqTrain[] | null = null;
  let bestScore: { inv: number; prefix: number; b: number } | null = null;
  for (const { f3, mixed, b } of configs) {
    const s = sequence(f3, mixed, m, first, false);
    if (!s) continue;
    const sc = scoreSeq(s);
    if (
      !best ||
      !bestScore ||
      sc.inv < bestScore.inv ||
      (sc.inv === bestScore.inv && sc.prefix > bestScore.prefix) ||
      (sc.inv === bestScore.inv && sc.prefix === bestScore.prefix && b < bestScore.b)
    ) {
      best = s;
      bestScore = { ...sc, b };
      if (sc.inv === 0) break;
    }
  }

  if (best) return { seq: best, relaxed: false };
  const mixed = pour(
    r,
    [0, 1, 2, 3].filter((o) => r[o] > 0)
  );
  return { seq: sequence(f, mixed, m, first, true) || [], relaxed: true };
}

export function toSideRows(
  seq: SeqTrain[],
  runningSet: Set<number>,
  offset: number
): TrainRow[] {
  let k = 0;
  return Array.from({ length: MAX_TRAINS }, (_, i) => {
    const trainNo = outNo(i) + offset;
    if (!runningSet.has(i)) return { no: i, trainNo, off: true };
    const tr = seq[k];
    const parts = [0, 1, 2].map((j) => {
      const p = tr && tr.parts[j];
      return p ? { op: p[0], qty: p[1] } : { op: null, qty: null };
    });
    k++;
    return { no: i, trainNo, parts };
  });
}

export function validateSide(
  label: string,
  sideRows: TrainRow[],
  first: number,
  expectedRes: readonly number[]
): ValidationResult {
  const warnings: string[] = [];
  const badSlots = new Set<number>();
  const order1 = (first + 1) % 4;
  const active = sideRows.filter((r) => !r.off);
  const totals = [0, 0, 0, 0];

  active.forEach((r, i) => {
    let sumQ = 0;
    let hasBadPart = false;
    const seenOps = new Set<number>();

    (r.parts || []).forEach((p) => {
      const hasOp = p.op !== null;
      const hasQ = p.qty !== null && !Number.isNaN(p.qty) && p.qty > 0;
      if (p.qty !== null && (Number.isNaN(p.qty) || p.qty < 0)) {
        hasBadPart = true;
      }
      if ((hasOp && !hasQ) || (!hasOp && hasQ)) {
        hasBadPart = true;
      }
      if (hasOp && hasQ && p.op !== null && p.qty !== null) {
        sumQ += p.qty;
        totals[p.op] += p.qty;
        if (seenOps.has(p.op)) {
          warnings.push(
            `${label} ขบวน ${r.trainNo}: มีบริษัท ${OPS[p.op]} ซ้ำในขบวน`
          );
          badSlots.add(r.no);
        }
        seenOps.add(p.op);
      }
    });

    if (hasBadPart) {
      warnings.push(
        `${label} ขบวน ${r.trainNo}: ระบุบริษัทและจำนวน บทต. ให้ถูกต้อง`
      );
      badSlots.add(r.no);
    }
    if (sumQ !== WAGONS_PER_TRAIN) {
      warnings.push(
        `${label} ขบวน ${r.trainNo}: รวม ${sumQ} บทต. (${
          sumQ > WAGONS_PER_TRAIN ? "เกิน" : "ไม่ครบ"
        } ${WAGONS_PER_TRAIN} บทต.)`
      );
      badSlots.add(r.no);
    }

    if (i > 0) {
      const prev = active[i - 1];
      const prevOps = new Set(
        (prev.parts || [])
          .filter((p) => p.op !== null && p.qty !== null && p.qty > 0)
          .map((p) => p.op as number)
      );
      const dup = [...seenOps].filter((o) => prevOps.has(o));
      if (dup.length) {
        warnings.push(
          `${label} ขบวน ${prev.trainNo} และ ${r.trainNo}: ${dup
            .map((o) => OPS[o])
            .join(", ")} ยกขนติดกัน`
        );
        badSlots.add(prev.no);
        badSlots.add(r.no);
      }
    }
  });

  if (active.length) {
    const fOps = (active[0].parts || [])
      .filter((p) => p.op !== null && p.qty !== null && p.qty > 0)
      .map((p) => p.op as number);
    if (!fOps.includes(first)) {
      warnings.push(
        `${label} ขบวนแรก (${active[0].trainNo}) ไม่ใช่ ${OPS[first]}`
      );
      badSlots.add(active[0].no);
    }
    const last = active[active.length - 1];
    const lActive = (last.parts || []).filter(
      (p) => p.op !== null && p.qty !== null && p.qty > 0
    );
    if (
      lActive.length === 1 &&
      lActive[0].op === order1 &&
      lActive[0].qty === WAGONS_PER_TRAIN
    ) {
      warnings.push(
        `${label} ขบวนสุดท้าย (${last.trainNo}) เป็นขบวนเต็มของ ${OPS[order1]} ซึ่งต้องเป็นรายแรกของวันถัดไป`
      );
      badSlots.add(last.no);
    }
  }

  if (expectedRes.length === 4) {
    const diffs = [0, 1, 2, 3]
      .filter((o) => totals[o] !== expectedRes[o])
      .map((o) => `${OPS[o]} ${totals[o]}/${expectedRes[o]}`);
    if (diffs.length) {
      warnings.push(`${label} ยอดรวมไม่ตรงโควตา (${diffs.join(", ")})`);
    }
  }

  return { warnings, badSlots };
}

export function calcSideSummary(
  sideRows: TrainRow[] | undefined,
  recActuals: ActualMap | undefined
): SideSummary {
  const book: [number, number, number, number] = [0, 0, 0, 0];
  const act: [number, number, number, number] = [0, 0, 0, 0];
  let trains = 0;
  let bookTot = 0;
  let actTot = 0;

  (sideRows || []).forEach((r) => {
    if (r.off) return;
    trains++;
    (r.parts || []).forEach((p) => {
      if (p && p.op !== null && p.qty !== null && p.qty > 0) {
        book[p.op] += p.qty;
        bookTot += p.qty;
      }
    });
    for (let k = 0; k < 3; k++) {
      const ac = (recActuals || {})[actKey(r.trainNo, k)];
      if (ac && ac.qty !== "") {
        const q = Number(ac.qty);
        if (!Number.isNaN(q) && q > 0) {
          actTot += q;
          const idx = OPS.indexOf(
            (ac.comp || "").trim().toUpperCase() as (typeof OPS)[number]
          );
          if (idx >= 0) act[idx] += q;
        }
      }
    }
  });

  return { trains, book, act, bookTot, actTot };
}

export function aggregateStats(records: BookingRecord[]): StatsAggregate {
  const agg: StatsAggregate = {
    days: records.length,
    outTrains: 0,
    inTrains: 0,
    exp: [0, 0, 0, 0],
    outB: [0, 0, 0, 0],
    outA: [0, 0, 0, 0],
    inB: [0, 0, 0, 0],
    inA: [0, 0, 0, 0],
    outBTot: 0,
    outATot: 0,
    inBTot: 0,
    inATot: 0,
    rows: [],
  };

  records.forEach((rec) => {
    const so = calcSideSummary(rec.outRows, rec.actuals);
    const si = calcSideSummary(rec.inRows, rec.actuals);
    agg.outTrains += so.trains;
    agg.inTrains += si.trains;
    agg.outBTot += so.bookTot;
    agg.outATot += so.actTot;
    agg.inBTot += si.bookTot;
    agg.inATot += si.actTot;
    for (let i = 0; i < 4; i++) {
      agg.exp[i] += (rec.expected && rec.expected[i]) || 0;
      agg.outB[i] += so.book[i];
      agg.outA[i] += so.act[i];
      agg.inB[i] += si.book[i];
      agg.inA[i] += si.act[i];
    }
    agg.rows.push({ rec, so, si });
  });

  return agg;
}
