/**
 * データベース（D1）のテーブル。初回のアクセスで作る（すでにあれば何もしない）。
 * 既存のテーブルに列を足すときは、下の statements の最後に ALTER TABLE を追記する（書き換えない）。
 */
const statements = [
  `CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'confirmed',
    plan_id TEXT NOT NULL,
    room_type TEXT NOT NULL,
    check_in TEXT NOT NULL,
    check_out TEXT NOT NULL,
    guests INTEGER NOT NULL,
    total_price INTEGER NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    arrival TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL DEFAULT '',
    lang TEXT NOT NULL DEFAULT 'ja',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    cancelled_at TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_bookings_room_dates ON bookings (room_type, status, check_in, check_out)`,
  `CREATE TABLE IF NOT EXISTS closed_dates (date TEXT PRIMARY KEY)`,

  // 宿泊プラン（宿の方が管理画面で変える）。削除はせず active = 0 で非表示にする（過去の予約が plan_id で参照するため）
  `CREATE TABLE IF NOT EXISTS plans (
    id TEXT PRIMARY KEY,
    room_type TEXT NOT NULL,
    price INTEGER NOT NULL,
    name_ja TEXT NOT NULL, name_en TEXT, name_zh TEXT, name_ko TEXT,
    desc_ja TEXT NOT NULL DEFAULT '', desc_en TEXT, desc_zh TEXT, desc_ko TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT
  )`,
  // 最初から入れておくプラン（じゃらんの「2名 17,800円〜」を大人1名にした料金。税込。すでにあれば何もしない。宿の方が変えた内容は上書きしない）
  `INSERT OR IGNORE INTO plans (id, room_type, price, name_ja, name_en, desc_ja, desc_en, sort_order) VALUES
    ('dinner', 'twin', 8900, '伊仏創作料理のご夕食 1泊2食付き', 'Italian-French dinner and breakfast',
      'シェフの伊仏創作料理のご夕食と、ご朝食付きのプランです。料金は2名で1室をご利用の場合の大人1名の料金で、時期によって変わります。',
      'Chef''s Italian-French creative dinner, and breakfast. The price is per adult when two guests share a room and varies by season.', 10),
    ('dinner-family', 'family', 8900, '【ご家族・グループ】伊仏創作料理 1泊2食付き', 'Family room: Italian-French dinner and breakfast',
      'ベッドが3〜4台のお部屋で、ご家族やお友だちとお泊まりいただけるプランです。料金は大人1名の料金で、時期によって変わります。',
      'A room with three or four beds for families and friends. The price is per adult and varies by season.', 20)`,

  // 2026年12月23日（3役のレビュー）：料金を宿の予約システム（reserve.489ban.net）の「1泊2食 9,900円〜・朝食付き 7,900円〜」に合わせ、名前を部屋から始めた。
  // 「ご家族・グループ」（4台と3台の計5室）は、ベッド4台（4室）とベッド3台（1室）に分けた。宿の方が書き換えていない行だけを直す
  `UPDATE plans SET price = 9900, name_ja = 'ツイン・1泊2食付き', name_en = 'Twin room, dinner and breakfast',
    desc_ja = 'シェフの伊仏創作料理のご夕食と、ご朝食が付きます。今シーズンは、年末年始・週末・連休・ゴールデンウィークのご宿泊です。料金は、2名で1室をご利用の場合の、大人1名の料金です。', desc_en = 'Our chef''s Italian- and French-inspired dinner, and breakfast. This season: New Year, weekends, holidays and Golden Week. The price is per adult when two guests share a room.'
    WHERE id = 'dinner' AND price = 8900 AND name_ja = '伊仏創作料理のご夕食 1泊2食付き'`,
  `UPDATE plans SET price = 9900, name_ja = '4ベッド・1泊2食付き', name_en = 'Four-bed room, dinner and breakfast',
    desc_ja = 'シェフの伊仏創作料理のご夕食と、ご朝食が付きます。今シーズンは、年末年始・週末・連休・ゴールデンウィークのご宿泊です。料金は、3名で1室をご利用の場合の、大人1名の料金です。', desc_en = 'Our chef''s Italian- and French-inspired dinner, and breakfast. This season: New Year, weekends, holidays and Golden Week. The price is per adult when three guests share a room.'
    WHERE id = 'dinner-family' AND price = 8900 AND name_ja = '【ご家族・グループ】伊仏創作料理 1泊2食付き'`,
  `INSERT OR IGNORE INTO plans (id, room_type, price, name_ja, name_en, desc_ja, desc_en, sort_order) VALUES
    ('breakfast', 'twin', 7900, 'ツイン・朝食付き', 'Twin room, breakfast', 'ご朝食が付きます。平日のご夕食は、館内のレストランを1割引でご利用いただけます（定休日あり）。料金は、2名で1室をご利用の場合の、大人1名の料金です。', 'Breakfast is included. For weekday dinners, guests get 10% off at our in-house restaurant (closed on some days). The price is per adult when two guests share a room.', 40),
    ('breakfast-family', 'family', 7900, '4ベッド・朝食付き', 'Four-bed room, breakfast', 'ご朝食が付きます。平日のご夕食は、館内のレストランを1割引でご利用いただけます（定休日あり）。料金は、3名で1室をご利用の場合の、大人1名の料金です。', 'Breakfast is included. For weekday dinners, guests get 10% off at our in-house restaurant (closed on some days). The price is per adult when three guests share a room.', 50),
    ('dinner-triple', 'triple', 9900, '3ベッド・1泊2食付き', 'Three-bed room, dinner and breakfast', 'シェフの伊仏創作料理のご夕食と、ご朝食が付きます。今シーズンは、年末年始・週末・連休・ゴールデンウィークのご宿泊です。料金は、3名で1室をご利用の場合の、大人1名の料金です。', 'Our chef''s Italian- and French-inspired dinner, and breakfast. This season: New Year, weekends, holidays and Golden Week. The price is per adult when three guests share a room.', 30),
    ('breakfast-triple', 'triple', 7900, '3ベッド・朝食付き', 'Three-bed room, breakfast', 'ご朝食が付きます。平日のご夕食は、館内のレストランを1割引でご利用いただけます（定休日あり）。料金は、3名で1室をご利用の場合の、大人1名の料金です。', 'Breakfast is included. For weekday dinners, guests get 10% off at our in-house restaurant (closed on some days). The price is per adult when three guests share a room.', 60)`,

  // お知らせ（写真は下の images テーブルに保存し、image_key にそのキーを入れる）
  `CREATE TABLE IF NOT EXISTS news (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    title_ja TEXT NOT NULL, title_en TEXT, title_zh TEXT, title_ko TEXT,
    body_ja TEXT NOT NULL, body_en TEXT, body_zh TEXT, body_ko TEXT,
    image_key TEXT,
    published INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_news_published_date ON news (published, date)`,

  // お知らせの写真（ブラウザで縮小した WebP など。D1 の1件あたりの上限は 2MB なので、1.5MB までにしている）
  `CREATE TABLE IF NOT EXISTS images (
    key TEXT PRIMARY KEY,
    content_type TEXT NOT NULL,
    data BLOB NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
]

let ready: Promise<unknown> | null = null

export function ensureSchema(db: D1Database) {
  ready ??= db.batch(statements.map((sql) => db.prepare(sql))).catch((err) => {
    ready = null // 失敗したら次のアクセスでやり直す
    throw err
  })
  return ready
}
