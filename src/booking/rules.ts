/**
 * 予約のきまり（画面とサーバー＝worker/ の両方から使う。DOM や Node.js の機能は使わない）
 * 部屋数・定員・予約できる期間を変えるときは、ここだけを直す。
 * 宿泊プランと料金は宿の方が管理画面で変えるので、データベース（plans テーブル）にある。
 */

/**
 * 客室の種類。inventory はその種類の部屋数
 * くるみは洋室9室（ツイン4室、ベッド4台のお部屋4室・トリプル1室。じゃらん）
 */
export const roomTypes = {
  twin: { inventory: 4, minGuests: 1, maxGuests: 2 },
  family: { inventory: 5, minGuests: 1, maxGuests: 4 },
} as const
export type RoomType = keyof typeof roomTypes

export const isRoomType = (v: unknown): v is RoomType => typeof v === 'string' && v in roomTypes

/** 管理画面に出す部屋の種類の名前 */
export const roomLabels: Record<RoomType, string> = { twin: 'ツイン', family: 'ご家族・グループ' }

/** プランに部屋の種類がないときなどに使う、最初の部屋の種類 */
export const defaultRoomType = Object.keys(roomTypes)[0] as RoomType

/** 一度に予約できる最大の泊数 */
export const maxNights = 7
/** 何日先まで予約できるか（今日から数えて） */
export const bookableDays = 180
/** 残り部屋数がこの数以下なら「残りわずか」 */
export const fewRoomsThreshold = 1
/** 到着予定時刻の選択肢 */
// 到着予定時刻の選択肢（最終の時刻は公開情報にないため仮）
export const arrivalTimes = ['15:00', '16:00', '17:00', '18:00']

/** 合計金額（price は 1名1泊あたりの料金） */
export function totalPrice(price: number, guests: number, nights: number) {
  return price * guests * nights
}

/* ---------- 日付（"YYYY-MM-DD" の文字列で扱う。宿の場所＝日本時間で考える） ---------- */

const DAY = 24 * 60 * 60 * 1000

/** 日本時間の今日 */
export function todayJst(now = Date.now()): string {
  return new Date(now + 9 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10)
}

export function diffDays(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY)
}

export function isDateString(v: unknown): v is string {
  return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && addDays(v, 0) === v
}

/** チェックイン日からチェックアウト日の前日までの「泊まる夜」の一覧 */
export function nightsOf(checkIn: string, checkOut: string): string[] {
  const n = diffDays(checkIn, checkOut)
  return Array.from({ length: Math.max(n, 0) }, (_, i) => addDays(checkIn, i))
}

/** 予約できる最初の日（明日）と最後の日 */
export function bookableRange(now = Date.now()) {
  const today = todayJst(now)
  return { first: addDays(today, 1), last: addDays(today, bookableDays) }
}
