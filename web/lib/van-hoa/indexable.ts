/** Trang /van-hoa/ nào được Google lập chỉ mục. Dùng chung cho metadata và sitemap (chỉ import tương đối: sitemap chạy ngoài Next). */
import { type SolarDate, vietnamDateOf } from "@licham/core";
import { currentTime } from "../clock";
import type { CanChi } from "../tuoi";
import { NAM_SU_KIEN } from "./data/nam-su-kien";
import type { Eclipse } from "./eclipses";
import { eventsOfCanChi } from "./logic";

/** Nhật/nguyệt thực của các năm đã qua không còn được lập chỉ mục (trang vẫn mở và vẫn có liên kết). */
export function isEclipseIndexable(e: Pick<Eclipse, "date">, today: SolarDate = vietnamDateOf(currentTime())): boolean {
  return e.date.year >= today.year;
}

/** Trang /van-hoa/nam/ chưa có dấu mốc nào thì không lập chỉ mục. */
export function isNamIndexable(canChi: CanChi): boolean {
  return eventsOfCanChi(canChi, NAM_SU_KIEN).length > 0;
}

/** Mục Văn hoá tắt: noindex, nofollow. Đang bật mà trang yếu: noindex nhưng vẫn follow liên kết. */
export function vanHoaRobots(isPublic: boolean, indexable: boolean): { index: boolean; follow: boolean } {
  if (!isPublic) return { index: false, follow: false };
  return { index: indexable, follow: true };
}
