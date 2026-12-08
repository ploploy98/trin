export const OPS = ["SSS", "ESCO", "ECTT", "NICD"] as const;

export type OperatorCode = (typeof OPS)[number];
export type OperatorIndex = 0 | 1 | 2 | 3;

export const DAYS = [
  "อาทิตย์",
  "จันทร์",
  "อังคาร",
  "พุธ",
  "พฤหัสบดี",
  "ศุกร์",
  "เสาร์",
] as const;

export type DayName = (typeof DAYS)[number];

export type QuotaTuple = [number, number, number, number];
export type QuotaMap = Record<DayName, QuotaTuple>;

export type TabId = "home" | "book" | "notice" | "stats" | "quota";

export interface TrainPart {
  op: number | null;
  qty: number | null;
}

export interface TrainRow {
  no: number;
  trainNo: number;
  off?: boolean;
  parts?: TrainPart[];
}

export interface ActualEntry {
  comp: string;
  qty: string;
}

export type ActualMap = Record<string, ActualEntry>;
export type NoteMap = Record<number, string>;
export type MatchBookMap = Record<number, boolean>;

export interface BookingRecord {
  date: string;
  savedAt: string;
  first: number;
  running: number[];
  runningIn?: number[];
  quota: number[];
  expected: number[];
  expectedIn?: number[];
  outRows: TrainRow[];
  inRows: TrainRow[];
  actuals: ActualMap;
  notes: NoteMap;
  matchBook: MatchBookMap;
}

export type RecordStore = Record<string, BookingRecord>;

export interface SideSummary {
  trains: number;
  book: [number, number, number, number];
  act: [number, number, number, number];
  bookTot: number;
  actTot: number;
}

export interface StatsRowItem {
  rec: BookingRecord;
  so: SideSummary;
  si: SideSummary;
}

export interface StatsAggregate {
  days: number;
  outTrains: number;
  inTrains: number;
  exp: [number, number, number, number];
  outB: [number, number, number, number];
  outA: [number, number, number, number];
  inB: [number, number, number, number];
  inA: [number, number, number, number];
  outBTot: number;
  outATot: number;
  inBTot: number;
  inATot: number;
  rows: StatsRowItem[];
}

export interface AllocResult {
  res: number[];
  raw: number[];
  need: number;
}

export interface SeqTrain {
  parts: [number, number][];
}

export interface BuildResult {
  seq: SeqTrain[];
  relaxed: boolean;
}

export interface ValidationResult {
  warnings: string[];
  badSlots: Set<number>;
}
