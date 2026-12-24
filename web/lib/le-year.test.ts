import { describe, expect, it } from "vitest";
import { countdownBySlug, countdownState } from "./countdown";
import { LE_LIST, leBySlug } from "./le";
import { nextOccurrence, tenYearTable } from "./le-date-engine";
import { leMetaDescription, leRowLabel, vanKhanLeYear } from "./le-year";
import { vanKhanBySlug } from "./van-khan";

const d = (day: number, month: number, year: number) => ({ day, month, year });
const next = (slug: string, today: ReturnType<typeof d>) => nextOccurrence(leBySlug(slug)!, today).solar;

describe("năm hiển thị của ngày lễ", () => {
  // [hôm nay, ông Táo, giao thừa, rằm tháng Chạp, Tết, Giáng sinh, giỗ Trần Nhân Tông (1/11 âm)]
  const cases = [
    [d(25, 12, 2026), d(30, 1, 2027), d(5, 2, 2027), d(22, 1, 2027), d(6, 2, 2027), d(25, 12, 2026), d(28, 11, 2027)],
    [d(29, 1, 2027), d(30, 1, 2027), d(5, 2, 2027), d(11, 1, 2028), d(6, 2, 2027), d(25, 12, 2027), d(28, 11, 2027)],
    [d(31, 1, 2027), d(19, 1, 2028), d(5, 2, 2027), d(11, 1, 2028), d(6, 2, 2027), d(25, 12, 2027), d(28, 11, 2027)],
    [d(6, 2, 2027), d(19, 1, 2028), d(25, 1, 2028), d(11, 1, 2028), d(6, 2, 2027), d(25, 12, 2027), d(28, 11, 2027)],
    [d(7, 2, 2027), d(19, 1, 2028), d(25, 1, 2028), d(11, 1, 2028), d(26, 1, 2028), d(25, 12, 2027), d(28, 11, 2027)],
  ];
  const slugs = ["ong-cong-ong-tao", "giao-thua", "ram-thang-chap", "tet-nguyen-dan", "giang-sinh", "gio-tran-nhan-tong"];

  it.each(cases)("hôm nay %o", (today, ...expected) => {
    slugs.forEach((slug, i) => {
      const solar = next(slug, today);
      expect(solar, slug).toEqual(expected[i]);
      expect(leMetaDescription(leBySlug(slug)!, today)).toContain(`${leBySlug(slug)!.tieuDe} ${solar.year} rơi vào`);
    });
  });

  it("mô tả meta trả lời trước, giữ câu mô tả cũ", () => {
    const page = leBySlug("ong-cong-ong-tao")!;
    expect(leMetaDescription(page, d(25, 12, 2026))).toBe(
      `${page.tieuDe} 2027 rơi vào Thứ bảy, 30/01/2027 dương lịch (23 tháng Chạp âm lịch). ${page.moTa}`,
    );
  });

  it("bảng nhiều năm gắn năm dương và năm âm được khép lại", () => {
    const row = (slug: string) => leRowLabel(leBySlug(slug)!, tenYearTable(leBySlug(slug)!, 2026, 2026)[0]!);
    expect(row("ong-cong-ong-tao")).toBe("2027 · cuối năm Bính Ngọ");
    expect(row("giao-thua")).toBe("2027 · cuối năm Bính Ngọ (giao thừa Tết Đinh Mùi)");
    expect(row("tet-nguyen-dan")).toBe("2026 · Bính Ngọ");
  });

  it("không trang lễ nào có hai hàng trùng nhãn", () => {
    for (const page of LE_LIST) {
      const labels = tenYearTable(page, 2000, 2060).map((r) => leRowLabel(page, r));
      expect(new Set(labels).size, page.slug).toBe(labels.length);
    }
  });

  it("đếm ngược dùng cùng ngày dương", () => {
    expect(countdownState(countdownBySlug("ong-tao")!, d(25, 12, 2026)).target.year).toBe(2027);
  });

  it("văn khấn thuộc ngày lễ lấy năm dương của lần lễ kế tiếp", () => {
    const year = (slug: string) => vanKhanLeYear(vanKhanBySlug(slug)!, d(25, 12, 2026));
    expect(year("ong-cong-ong-tao")).toBe(2027);
    expect(year("giao-thua-trong-nha")).toBe(2027);
    expect(year("cung-ram-thang-chap")).toBe(2027);
    expect(year("mung-mot-tet")).toBe(2027);
    expect(year("di-chua")).toBeNull();
    expect(year("mung-mot-ngay-ram")).toBeNull();
  });
});
