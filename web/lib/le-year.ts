/**
 * Năm hiển thị cạnh tên ngày lễ. `LeYearRow.year` là năm HÀNG (năm âm lịch với lễ âm lịch): lễ tháng 11–12 âm có thể
 * rơi sang năm dương kế tiếp, nên mọi chỗ ghép năm với tên lễ phải dùng năm của ngày dương (`solar.year`).
 */
import { type SolarDate, canChiOfYear, solarToLunar } from "@licham/core";
import { WEEKDAY_LONG, pad2 } from "./format";
import { LE_LIST, type LePage } from "./le";
import { type LeYearRow, nextOccurrence } from "./le-date-engine";

export const MONTH_AM = ["Giêng", "Hai", "Ba", "Tư", "Năm", "Sáu", "Bảy", "Tám", "Chín", "Mười", "Mười một", "Chạp"];

/** Mô tả meta của /le/[slug]: trả lời ngay ngày dương, ngày âm, rồi tới câu mô tả sẵn có. */
export function leMetaDescription(page: LePage, today: SolarDate): string {
  const { solar, weekday } = nextOccurrence(page, today);
  const am = solarToLunar(solar.day, solar.month, solar.year);
  const ngayAm = `${am.day <= 10 ? "mùng " : ""}${am.day} tháng ${MONTH_AM[am.month - 1]}${am.isLeapMonth ? " nhuận" : ""}`;
  return `${page.tieuDe} ${solar.year} rơi vào ${WEEKDAY_LONG[weekday]}, ${pad2(solar.day)}/${pad2(solar.month)}/${solar.year} dương lịch (${ngayAm} âm lịch). ${page.moTa}`;
}

/** Nhãn cột "Năm" của bảng nhiều năm: năm dương, can chi năm âm, và ghi rõ khi ngày lễ khép lại năm âm đó. */
export function leRowLabel(page: LePage, row: LeYearRow): string {
  const am = solarToLunar(row.solar.day, row.solar.month, row.solar.year);
  if (am.month !== 12) return `${row.solar.year} · ${row.canChi}`;
  const giaoThua = page.lich === "am-cuoi-thang" ? ` (giao thừa Tết ${canChiOfYear(am.year + 1).name})` : "";
  return `${row.solar.year} · cuối năm ${row.canChi}${giaoThua}`;
}

/**
 * Năm trên tiêu đề /van-khan/[slug] khi bài khấn thuộc một ngày lễ (nhóm "Lễ tết" và có trang lễ dẫn tới):
 * năm dương của lần lễ kế tiếp. Trả null với bài khấn khác.
 */
export function vanKhanLeYear(bai: { slug: string; nhom: string }, today: SolarDate): number | null {
  if (bai.nhom !== "Lễ tết") return null;
  const dates = LE_LIST.filter((p) => p.vanKhan.includes(bai.slug)).map((p) => nextOccurrence(p, today).solar);
  if (dates.length === 0) return null;
  return Math.min(...dates.map((d) => d.year));
}
