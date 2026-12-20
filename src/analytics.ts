/**
 * Google アナリティクス（GA4）の計測（サイトクリエイトの営業用。2026年12月20日〜）。
 * 全部の見本サイトで1つのプロパティ「見本サイト（全宿）」（測定ID G-QDW4DTM256）に送り、宿・案ごとに分けて見る。
 * - site：宿（Worker 名。mamaison-demo.sitecreate.workers.dev なら mamaison-demo）
 * - variant：案（/a＝A、/b＝B、それ以外＝C）。lang：ja / en
 * - entry：入口（?from=letter など。付いていなければ (none)）
 * - イベント：page_view（ページを開くたび）、scroll_depth（percent＝25/50/75/100）、
 *   reserve_click（予約ページへのボタン）、phone_click（電話）、language_switch（英語・日本語の切り替え。to＝切り替え先）
 * - 送らないとき：*.workers.dev 以外（ローカル・本番の独自ドメイン）、?me=1 を付けて開いたことのあるブラウザ（src/visits.ts と同じ印）、自動操作のブラウザ
 * 通知メール（src/visits.ts）とは別に動く。本番サイトにするときは、このファイルと main.tsx の trackAnalytics を外す（宿の GA を入れ直す）。
 */
type RouterLike = {
  state: { location: { pathname: string } }
  subscribe: (fn: (state: { location: { pathname: string } }) => void) => unknown
}

const GA_ID = 'G-QDW4DTM256'
const ME_KEY = 'sc_me'

type Gtag = (...args: unknown[]) => void
declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: Gtag
  }
}

function isMe(params: URLSearchParams) {
  if (params.get('me') === '1') return true
  if (params.get('me') === '0') return false
  try {
    return window.localStorage.getItem(ME_KEY) === '1'
  } catch {
    return false
  }
}

/** URL から案・言語・ページを読む（/en/b/rooms → B・en・/rooms） */
export function describePath(pathname: string) {
  let rest = pathname.replace(/\/+$/, '') || '/'
  let lang = 'ja'
  if (rest === '/en' || rest.startsWith('/en/')) {
    lang = 'en'
    rest = rest.slice(3) || '/'
  }
  let variant = 'C'
  const m = rest.match(/^\/(a|b)(\/|$)/)
  if (m) {
    variant = m[1]!.toUpperCase()
    rest = rest.slice(2) || '/'
  }
  return { lang, variant, page: rest }
}

export function trackAnalytics(router: RouterLike) {
  const params = new URLSearchParams(window.location.search)
  if (!window.location.hostname.endsWith('.workers.dev') || isMe(params) || navigator.webdriver) return

  const site = window.location.hostname.split('.')[0]!
  const entry = params.get('from') || '(none)'

  window.dataLayer = window.dataLayer || []
  const gtag: Gtag = function () {
    // gtag.js は arguments オブジェクトのまま受け取る決まり
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments)
  }
  window.gtag = gtag
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`
  document.head.appendChild(script)
  gtag('js', new Date())
  gtag('set', { site, entry })
  // ページビューはページ移動ごとにこちらで送る（GA 側の「ブラウザの履歴に基づくページの変更」は切ってある）
  gtag('config', GA_ID, { send_page_view: false })

  // --- ページビュー ---
  let last = ''
  let current = describePath(window.location.pathname)
  const sendPage = (pathname: string) => {
    if (pathname === last || pathname.startsWith('/admin')) return
    last = pathname
    current = describePath(pathname)
    resetScroll()
    gtag('set', { variant: current.variant, lang: current.lang })
    // 表示が終わってから送る（ページの題名が入ってから）
    window.setTimeout(() => {
      gtag('event', 'page_view', {
        page_location: window.location.href,
        page_path: pathname,
        page_title: document.title,
        variant: current.variant,
        lang: current.lang,
        page_kind: current.page,
      })
    }, 500)
  }

  // --- スクロールの深さ（ページごとに 25/50/75/100% を1回ずつ） ---
  const marks = [25, 50, 75, 100]
  let sent = new Set<number>()
  function resetScroll() {
    sent = new Set()
  }
  const onScroll = () => {
    const doc = document.documentElement
    const max = doc.scrollHeight - window.innerHeight
    if (max <= 0) return
    const percent = Math.min(100, Math.round(((window.scrollY || doc.scrollTop) / max) * 100))
    for (const mark of marks) {
      if (percent >= mark && !sent.has(mark)) {
        sent.add(mark)
        gtag('event', 'scroll_depth', { percent: mark, variant: current.variant, lang: current.lang, page_kind: current.page })
      }
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true })

  // --- クリック（予約ボタン・電話・言語の切り替え） ---
  document.addEventListener(
    'click',
    (e) => {
      const a = (e.target as Element | null)?.closest?.('a')
      if (!a) return
      const href = a.getAttribute('href') ?? ''
      const label = (a.textContent ?? '').trim().slice(0, 40)
      const base = { variant: current.variant, lang: current.lang, page_kind: current.page, link_text: label }
      if (a.hasAttribute('hreflang')) {
        gtag('event', 'language_switch', { ...base, to: a.getAttribute('hreflang') })
      } else if (href.startsWith('tel:')) {
        gtag('event', 'phone_click', base)
      } else if (/\/reserve(\/|$|\?|#)/.test(href)) {
        gtag('event', 'reserve_click', base)
      }
    },
    true,
  )

  sendPage(router.state.location.pathname)
  router.subscribe((state) => sendPage(state.location.pathname))
}
