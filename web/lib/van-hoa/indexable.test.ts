import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ALL_CAN_CHI, canChiSlug } from "../tuoi";
import { LE_HOI } from "./data/le-hoi";
import { ECLIPSES, ECLIPSE_LIST_PATH, eclipsePath } from "./eclipses";
import { isEclipseIndexable, isNamIndexable, vanHoaRobots } from "./indexable";
import { MONTHS, leHoiMonthPath, leHoiOfMonth, leHoiPath } from "./le-hoi";
import { vanHoaSubPaths } from "./paths";

beforeAll(() => {
  process.env.MOCK_NOW = "2026-12-25T12:00:00+07:00";
});
afterAll(() => {
  delete process.env.MOCK_NOW;
});

const today = { day: 25, month: 12, year: 2026 };
const emptyYears = ALL_CAN_CHI.filter((c) => !isNamIndexable(c)).map(canChiSlug);
const pastEclipses = ECLIPSES.filter((e) => !isEclipseIndexable(e, today));

describe("trang văn hoá được lập chỉ mục", () => {
  it("nhật/nguyệt thực năm đã qua bị loại, năm nay và về sau thì giữ", () => {
    const of = (year: number) => ECLIPSES.find((e) => e.date.year === year)!;
    expect(isEclipseIndexable(of(2025), today)).toBe(false);
    expect(isEclipseIndexable(of(2026), today)).toBe(true);
    expect(isEclipseIndexable(of(2027), today)).toBe(true);
    expect([ECLIPSES.length, pastEclipses.length]).toEqual([71, 26]);
  });

  it("chỉ hai năm can chi chưa có dấu mốc", () => {
    expect([...emptyYears].sort()).toEqual(["canh-than", "giap-dan"]);
  });

  it("sitemap bỏ trang yếu, giữ danh sách nhật nguyệt thực và mọi trang lễ hội", () => {
    const paths = vanHoaSubPaths();
    for (const e of pastEclipses) expect(paths).not.toContain(eclipsePath(e));
    for (const slug of emptyYears) expect(paths).not.toContain(`/van-hoa/nam/${slug}/`);
    for (const e of ECLIPSES.filter((x) => isEclipseIndexable(x, today))) expect(paths).toContain(eclipsePath(e));
    expect(paths).toContain(ECLIPSE_LIST_PATH);
    for (const x of LE_HOI) expect(paths).toContain(leHoiPath(x.slug));
    for (const m of MONTHS.filter((m) => leHoiOfMonth(m).length > 0)) expect(paths).toContain(leHoiMonthPath(m));
  });

  it("robots: mục tắt thì noindex, nofollow; trang yếu vẫn follow", () => {
    expect(vanHoaRobots(false, true)).toEqual({ index: false, follow: false });
    expect(vanHoaRobots(false, false)).toEqual({ index: false, follow: false });
    expect(vanHoaRobots(true, false)).toEqual({ index: false, follow: true });
    expect(vanHoaRobots(true, true)).toEqual({ index: true, follow: true });
  });
});
