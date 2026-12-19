/**
 * 見本サイトが開かれたかを記録する（POST /api/visit）。サイトクリエイト（Yuto）が営業の反応を知るためのもの。
 *
 * - 画面（src/visits.ts）がページを開くたびに送る。JavaScript を動かさない検索エンジンなどのロボットは送らない
 * - 記録は見本サイトで共有の D1（yokohamaya-demo-db、バインディング VISITS_DB）の site_visits テーブル（全見本で1つ。site 列で分ける）
 * - 開き始め（同じ人の30分ぶりのアクセス）ごとに、Yuto へ通知メールを送る（バインディング SEND_EMAIL）
 * - Yuto 自身のアクセスは記録しない：見本を ?me=1 を付けて一度開くと、その端末のブラウザでは送らなくなる（?me=0 で元に戻す）
 * - プレビュー（DB_PREFIX が …_preview の版）では記録しない（wrangler の決まりでプレビューにも同じバインディングを書いている）
 * - 本番サイトにするときは、このファイル・src/visits.ts・wrangler.jsonc の VISITS_DB と SEND_EMAIL を外す
 */
import { EmailMessage } from 'cloudflare:email'
import { json } from './http.ts'

const NOTIFY_FROM = 'info@sitecreate-web.com'
const NOTIFY_FROM_NAME = 'サイトクリエイト 見本サイト'
const NOTIFY_TO = 'takayu2236@outlook.jp'
/** 同じ人のアクセスが、この時間あいたら「新しく開いた」として通知する */
const SESSION_MINUTES = 30
/** 1つの見本で1日に送る通知メールの上限（ロボットなどで大量に送らないため） */
const DAILY_MAIL_LIMIT = 20

/** JavaScript を動かすロボット・確認用の道具（人のアクセスではないもの） */
const BOT_RE =
  /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|gtmetrix|google-inspectiontool|facebookexternalhit|bingpreview|playwright|puppeteer|phantomjs|selenium|python|curl|wget/i

type VisitEnv = { VISITS_DB?: D1Database; SEND_EMAIL?: SendEmail }

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS site_visits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    site TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    visitor TEXT NOT NULL,
    path TEXT NOT NULL,
    title TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL DEFAULT '',
    referrer TEXT NOT NULL DEFAULT '',
    country TEXT NOT NULL DEFAULT '',
    region TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT '',
    network TEXT NOT NULL DEFAULT '',
    device TEXT NOT NULL DEFAULT '',
    user_agent TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE INDEX IF NOT EXISTS site_visits_site_time ON site_visits (site, created_at)`,
]
let ready: Promise<unknown> | null = null

function ensureVisitSchema(db: D1Database) {
  ready ??= db.batch(SCHEMA.map((sql) => db.prepare(sql))).catch((err) => {
    ready = null
    throw err
  })
  return ready
}

/** 同じサイトの画面から送られたものだけ受け付ける（Origin がないブラウザは Referer で確かめる） */
function fromSameSite(request: Request) {
  const self = new URL(request.url).origin
  const origin = request.headers.get('Origin')
  if (origin) return origin === self
  const referer = request.headers.get('Referer')
  return referer !== null && referer.startsWith(`${self}/`)
}

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '')

/** 端末のおおまかな種類（メールで読みやすくするため） */
function deviceOf(ua: string) {
  const os = /iPhone/.test(ua)
    ? 'iPhone'
    : /iPad/.test(ua)
      ? 'iPad'
      : /Android/.test(ua)
        ? /Mobile/.test(ua)
          ? 'Android スマホ'
          : 'Android タブレット'
        : /Windows/.test(ua)
          ? 'Windows パソコン'
          : /Macintosh/.test(ua)
            ? 'Mac'
            : 'その他'
  const app = / Line\//.test(ua)
    ? 'LINE のブラウザ'
    : /FBAN|FBAV|Instagram/.test(ua)
      ? 'SNS アプリのブラウザ'
      : /Edg\//.test(ua)
        ? 'Edge'
        : /CriOS|Chrome\//.test(ua)
          ? 'Chrome'
          : /Safari\//.test(ua)
            ? 'Safari'
            : /Firefox\//.test(ua)
              ? 'Firefox'
              : ''
  return app ? `${os}（${app}）` : os
}

export async function recordVisit(request: Request, rawEnv: Env, ctx: ExecutionContext) {
  const env = rawEnv as unknown as VisitEnv
  // プレビュー（Workers Builds の確認用の版。DB_PREFIX が …_preview）は記録しない
  if (String((rawEnv as unknown as { DB_PREFIX?: string }).DB_PREFIX ?? '').endsWith('_preview')) return json({ ok: true })
  if (!fromSameSite(request)) return json({ ok: false, error: 'forbidden' }, 403)
  const ua = request.headers.get('User-Agent') ?? ''
  if (!env.VISITS_DB || BOT_RE.test(ua)) return json({ ok: true })

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
  const visitor = text(body?.visitor, 40)
  const path = text(body?.path, 300)
  if (!visitor || !path.startsWith('/') || path.startsWith('/admin')) return json({ ok: false, error: 'bad_request' }, 400)

  const url = new URL(request.url)
  const cf = (request.cf ?? {}) as Record<string, unknown>
  const visit = {
    site: url.hostname.split('.')[0],
    visitor,
    path,
    title: text(body?.title, 120),
    source: text(body?.source, 60),
    referrer: text(body?.referrer, 300),
    country: text(cf.country, 10),
    region: text(cf.region, 60),
    city: text(cf.city, 60),
    network: text(cf.asOrganization, 120),
    device: deviceOf(ua),
    user_agent: ua.slice(0, 400),
  }

  const db = env.VISITS_DB
  await ensureVisitSchema(db)
  const [recent, mailedToday] = await db.batch<{ n: number }>([
    db.prepare(
      `SELECT COUNT(*) AS n FROM site_visits WHERE site = ? AND visitor = ? AND created_at >= datetime('now', ?)`,
    ).bind(visit.site, visit.visitor, `-${SESSION_MINUTES} minutes`),
    // 今日（日本時間）の「開き始め」の数 ≒ 送った通知メールの数
    db.prepare(
      `SELECT COUNT(DISTINCT visitor) AS n FROM site_visits WHERE site = ? AND created_at >= datetime(date('now', '+9 hours'), '-9 hours')`,
    ).bind(visit.site),
  ])
  await db
    .prepare(
      `INSERT INTO site_visits (site, visitor, path, title, source, referrer, country, region, city, network, device, user_agent)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(...Object.values(visit))
    .run()

  const isNewSession = (recent.results[0]?.n ?? 0) === 0
  if (isNewSession && env.SEND_EMAIL && (mailedToday.results[0]?.n ?? 0) < DAILY_MAIL_LIMIT) {
    ctx.waitUntil(notify(env.SEND_EMAIL, visit, url.origin).catch((err) => console.error('visit mail error:', err)))
  }
  return json({ ok: true })
}

type Visit = { site: string; path: string; title: string; source: string; referrer: string } & Record<string, string>

async function notify(mailer: SendEmail, v: Visit, origin: string) {
  const time = new Date().toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo', dateStyle: 'medium', timeStyle: 'short' })
  const place = [v.region, v.city].filter(Boolean).join(' ')
  const entry = v.source
    ? `?from=${v.source}（手紙の QR コードなど）`
    : v.referrer
      ? `リンクから（${v.referrer}）`
      : 'URL を直接入力・ブックマーク・メールのリンクなど'
  const body = [
    `${v.title || v.site} の見本サイトが開かれました。`,
    '',
    `日時：${time}（日本時間）`,
    `最初に開いたページ：${origin}${v.path}`,
    `入口：${entry}`,
    `場所（おおまか）：${place || '不明'}${v.country && v.country !== 'JP' ? `（${v.country}）` : ''}`,
    `回線：${v.network || '不明'}`,
    `端末：${v.device}`,
    '',
    '※ 場所と回線はインターネットの接続元から推定したもので、ずれることがあります。',
    '※ 30分以内に同じ端末で続けて見たページは、通知せずに記録だけしています。',
    '※ 自分で見るときは、見本の URL の最後に ?me=1 を付けて一度開くと、その端末では記録されなくなります。',
  ].join('\n')

  const subject = `【見本サイトが開かれました】${v.title || v.site}`
  await mailer.send(new EmailMessage(NOTIFY_FROM, NOTIFY_TO, buildMimeMessage(subject, body)))
}

/** UTF-8 のテキストメールを組み立てる（MyHomepage の worker/contact.ts と同じ形） */
function buildMimeMessage(subject: string, body: string) {
  const b64 = (s: string) => {
    let bin = ''
    for (const b of new TextEncoder().encode(s)) bin += String.fromCharCode(b)
    return btoa(bin)
  }
  const encWord = (s: string) => `=?UTF-8?B?${b64(s)}?=`
  return [
    `From: ${encWord(NOTIFY_FROM_NAME)} <${NOTIFY_FROM}>`,
    `To: ${NOTIFY_TO}`,
    `Subject: ${encWord(subject)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@sitecreate-web.com>`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    b64(body).match(/.{1,76}/g)?.join('\r\n') ?? '',
  ].join('\r\n')
}
