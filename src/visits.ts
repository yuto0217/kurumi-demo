/**
 * 見本サイトが開かれたかを記録する（サイトクリエイトの営業用。サーバー側は worker/visits.ts）。
 * ページを開くたび（ページ移動を含む）に /api/visit へ送る。
 * - ?me=1 を付けて開くと、このブラウザでは送らなくなる（Yuto 自身のアクセスを除くため。?me=0 で元に戻す）
 * - ?from=letter のように from を付けて開くと、入口として記録する（手紙の QR コードなど）
 * 本番サイトにするときは、このファイルと main.tsx の trackVisits を外す。
 */
type RouterLike = {
  state: { location: { pathname: string } }
  subscribe: (fn: (state: { location: { pathname: string } }) => void) => unknown
}

const ME_KEY = 'sc_me'
const VISITOR_KEY = 'sc_visitor'

function storage(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function trackVisits(router: RouterLike) {
  const params = new URLSearchParams(window.location.search)
  const store = storage()
  if (params.get('me') === '1') store?.setItem(ME_KEY, '1')
  if (params.get('me') === '0') store?.removeItem(ME_KEY)
  if (store?.getItem(ME_KEY) === '1' || navigator.webdriver) return

  let visitor = store?.getItem(VISITOR_KEY) ?? ''
  if (!visitor) {
    visitor = crypto.randomUUID()
    store?.setItem(VISITOR_KEY, visitor)
  }
  const source = params.get('from') ?? ''
  const referrer = document.referrer && !document.referrer.startsWith(window.location.origin) ? document.referrer : ''

  let last = ''
  const send = (pathname: string) => {
    if (pathname === last || pathname.startsWith('/admin')) return
    last = pathname
    // 表示が終わってから送る（ページの題名が入ってから）
    window.setTimeout(() => {
      fetch('/api/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitor, path: pathname, title: document.title, source, referrer }),
        keepalive: true,
      }).catch(() => {})
    }, 500)
  }
  send(router.state.location.pathname)
  router.subscribe((state) => send(state.location.pathname))
}
