import { DAYS, type DayName, type QuotaMap } from "./types";

export const MONTHS = [
  "มกราคม",
  "กุมภาพันธ์",
  "มีนาคม",
  "เมษายน",
  "พฤษภาคม",
  "มิถุนายน",
  "กรกฎาคม",
  "สิงหาคม",
  "กันยายน",
  "ตุลาคม",
  "พฤศจิกายน",
  "ธันวาคม",
] as const;

export const DEFAULT_DATE = "2026-11-27";
export const DEFAULT_TRAIN_COUNT = 10;
export const MAX_TRAINS = 15;
export const WAGONS_PER_TRAIN = 35;
export const DAILY_QUOTA_TOTAL = 525;
export const STORE_KEY = "rail_booking_records_v1";

export const DEFAULT_QUOTA: QuotaMap = {
  จันทร์: [155, 158, 104, 108],
  อังคาร: [167, 164, 98, 96],
  พุธ: [179, 157, 90, 99],
  พฤหัสบดี: [160, 157, 105, 103],
  ศุกร์: [166, 144, 107, 108],
  เสาร์: [176, 155, 99, 95],
  อาทิตย์: [159, 158, 95, 113],
};

export const QUOTA_DAY_ORDER: DayName[] = [
  "จันทร์",
  "อังคาร",
  "พุธ",
  "พฤหัสบดี",
  "ศุกร์",
  "เสาร์",
  "อาทิตย์",
];

export const outNo = (i: number): number => 4431 + 2 * i;
export const inNo = (i: number): number => 4432 + 2 * i;

export const actKey = (trainNo: number, k: number): string => `${trainNo}_${k}`;

export function fmtThaiDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${MONTHS[m - 1]} ${y + 543}`;
}

export function fmtThaiHeadingDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const day = DAYS[new Date(y, m - 1, d).getDay()];
  return `(${day}) ที่ ${d} เดือน ${MONTHS[m - 1]} พ.ศ. ${y + 543}`;
}

export function dayOfIso(iso: string): DayName {
  const [y, m, d] = iso.split("-").map(Number);
  return DAYS[new Date(y, m - 1, d).getDay()];
}

export function cloneDefaultQuota(): QuotaMap {
  return {
    จันทร์: [...DEFAULT_QUOTA["จันทร์"]],
    อังคาร: [...DEFAULT_QUOTA["อังคาร"]],
    พุธ: [...DEFAULT_QUOTA["พุธ"]],
    พฤหัสบดี: [...DEFAULT_QUOTA["พฤหัสบดี"]],
    ศุกร์: [...DEFAULT_QUOTA["ศุกร์"]],
    เสาร์: [...DEFAULT_QUOTA["เสาร์"]],
    อาทิตย์: [...DEFAULT_QUOTA["อาทิตย์"]],
  };
}

export function makeDefaultRunning(n: number): number[] {
  const res: number[] = [];
  for (let i = MAX_TRAINS - n; i < MAX_TRAINS; i++) {
    res.push(i);
  }
  return res;
}
