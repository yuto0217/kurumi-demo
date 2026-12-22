/**
 * A案（/a）・B案（/b）で共通の部品。中身（文章・写真）は C案（/）と同じ src/i18n/ と src/assets/photos/ を使う。
 * A案・B案だけの言葉は Content の variants と、下の words（画面の短い言葉）
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { photos as P } from '../assets/photos'
import { Icon, Phrases, InnName } from '../components/ui'
import { contents, languages, sitePages, type LangCode, type SitePage } from '../i18n'

export type Variant = 'a' | 'b'

/** 別案のページの URL：/a・/a/rooms・/en/a・/en/a/rooms（予約は /a/reserve） */
export function variantPath(lang: LangCode, v: Variant, page?: SitePage | 'reserve', hash?: string) {
  const base = languages.find((l) => l.code === lang)!.path
  return `${base === '/' ? '' : base}/${v}${page ? `/${page}` : ''}${hash ? `#${hash}` : ''}`
}

/** A案のタブ（星のや軽井沢の並び：食事・ストーリー・楽しみ・客室・アクセス・基本情報）。この宿にないページは出さない */
export const pagesA = (['cuisine', 'onsen', 'story', 'sightseeing', 'rooms', 'access', 'guide'] as const).filter(
  (p) => p === 'guide' || p === 'access' || sitePages.includes(p),
) as SitePage[]

/** B案のメニュー（アマン東京の並び：客室・ダイニング・エクスペリエンス・ウェルネス・アクセスとお問い合わせ。アマンのメニューにストーリーはない） */
export const pagesB = (['rooms', 'cuisine', 'sightseeing', 'onsen', 'access'] as const).filter(
  (p) => p === 'access' || sitePages.includes(p),
) as SitePage[]

/**
 * C案のメニューとトップのカードの並び（里山十帖：お食事・客室・施設・温泉・周辺・ご案内・交通・Q&A・十の物語・journal）。
 * コンセプト（物語）は里山十帖と同じく後ろに置く
 */
export const orderC = (['cuisine', 'rooms', 'plans', 'facilities', 'onsen', 'sightseeing', 'guide', 'access', 'faq', 'story', 'news'] as const).filter(
  (p) => (sitePages as readonly string[]).includes(p) || p === 'news',
) as (SitePage | 'news')[]

/** 画面の短い言葉（日本語・英語）。英語の見出しやラベルは日本語のページには出さない */
const W = {
  guideA: ['基本情報', 'Information'],
  sightseeingA: ['周辺の楽しみ', 'Things to do'],
  sightseeingB: ['過ごし方', 'Experiences'],
  accessB: ['アクセス・お問い合わせ', 'Access & contact'],
  details: ['詳細', 'Details'],
  sightseeingMoreA: ['周辺の楽しみを見る', 'See things to do nearby'],
  accessMoreA: ['交通のご案内を見る', 'How to get here'],
  guideMoreA: ['基本情報をすべて見る', 'See all information'],
  close: ['閉じる', 'Close'],
  photos: ['写真', 'Photos'],
  prev: ['前の写真', 'Previous photo'],
  next: ['次の写真', 'Next photo'],
  roomBook: ['このお部屋の空室を見る', 'Check availability for this room'],
  roomsAll: ['部屋一覧を見る', 'See all rooms'],
  roomsOne: ['客室のご案内を見る', 'About the room'],
  check: ['このお部屋の空室を見る', 'Check availability for this room'],
  searchBand: ['ご希望の日の空き状況をご覧いただけます。', 'See which dates are available.'],
  phoneBand: ['お電話でもご予約いただけます。', 'You can also book by phone.'],
  address: ['所在地', 'Address'],
  phone: ['お電話', 'Phone'],
  directions: ['行き方を見る', 'Get directions'],
  room: ['客室', 'Room'],
  facilitiesHead: ['館内で過ごす', 'At the inn'],
  spotsHead: ['周辺で過ごす', 'Around the inn'],
  nearby: ['周辺の見どころ', 'Nearby'],
  gallery: ['フォトギャラリー', 'Photo gallery'],
  basicInfo: ['基本情報', 'Information'],
  imageNote: ['写真はすべてイメージです。', 'All photos are sample images.'],
  bookB: ['空室を見る', 'Check availability'],
  phoneBook: ['お電話でのご予約', 'Book by phone'],
  home: ['トップ', 'Home'],
  story: ['コンセプト', 'Story'],
  roomsAllB: ['全ての客室を見る', 'View all rooms'],
  reserveB: ['空室を見る', 'Check availability'],
  reserveLabelB: ['ご予約', 'Reservations'],
  moreB: ['を見る', 'Discover more'],
  bookHereB: ['空室を見る', 'Check availability'],
  plansB: ['宿泊プラン', 'Offers'],
  plansText: ['ご希望の日の空き状況と、料金をご覧いただけます。', 'See available dates and rates.'],
  mapLink: ['Google マップで開く', 'Open in Google Maps'],
  accessTo: ['へのアクセス', 'Getting to '],
  more: ['もっと見る', 'View more'],
  dining: ['お食事', 'Dining'],
  experience: ['過ごし方', 'Experiences'],
  guideLeadA: ['チェックインの時間など、お泊まりの前に知っておいていただきたいことです。', 'Check-in times, payment and other basic information.'],
  stay: ['宿泊', 'Stay'],
} as const

/** B案の「〜を見る」のリンク（行き先の名前を入れる。英語は Discover more） */
export function seeMore(lang: LangCode, label: string) {
  return lang === 'ja' ? `${label}${W.moreB[0]}` : W.moreB[1]
}

export function w(lang: LangCode, key: keyof typeof W) {
  return W[key][lang === 'ja' ? 0 : 1]
}

/** タブ・メニューに出す名前 */
export function navName(lang: LangCode, v: Variant, page: SitePage) {
  if (v === 'a' && page === 'guide') return w(lang, 'guideA')
  if (v === 'a' && page === 'sightseeing') return w(lang, 'sightseeingA')
  if (v === 'a' && page === 'story') return w(lang, 'story')
  if (v === 'a' && page === 'access') return lang === 'ja' ? 'アクセス' : 'Access'
  if (v === 'b' && page === 'sightseeing') return w(lang, 'sightseeingB')
  if (v === 'b' && page === 'access') return w(lang, 'accessB')
  return contents[lang].nav[page]
}

/** ページの上の写真（B案）・カードの写真 */
export const pagePhotos: Partial<Record<SitePage, string>> = {
  cuisine: P.meal2,
  rooms: P.room2,
  onsen: P.bath1,
  facilities: P.lounge,
  sightseeing: P.spot2,
  story: P.exterior,
  access: P.spot1,
  guide: P.exterior,
}

/** トップの大きな写真。3案が手紙で並んだときに見分けやすいよう、C案（外観 hero）とは別の写真にする（A案は景色、B案は館内） */
export const heroA = P.spot2
export const heroB = P.welcome

/**
 * A案のコンセプトの小見出し3つに合わせる写真。見出しと文の言葉から選ぶ（部屋→客室、湯→温泉、食→料理、ほかは景色）。
 * 同じ写真が続かないよう、使った写真は次の候補に回す
 */
export function pointPhotos(points: { title: string; body: string }[]) {
  const rules: [RegExp, (string | undefined)[]][] = [
    // 土地・景色の見出し（「北アルプスのふもと、…」）は、温泉の字があっても景色の写真にする
    [/ふもと|麓|山々|アルプス|高原|森|景色|風景|海辺|湖畔|集落|village|foot of|mountains/i, [P.spot1, P.exterior]],
    [/客室|和室|洋室|部屋|ロフト|コテージ|寝室|ベッド|room/i, [P.room1, P.room2]],
    [/温泉|湯|風呂|露天|bath|onsen|spring/i, [P.bath1, P.bath2, P.welcome]],
    [/料理|食|朝ごはん|夕べ|夕食|朝食|牛|魚|肉|野菜|米|ご飯|ディナー|パン|dinner|meal|breakfast|cuisine|food/i, [P.meal1, P.meal2]],
    [/暖炉|ラウンジ|談話|図書|ライブラリ|館内|lounge/i, [P.lounge, P.welcome]],
  ]
  const used = new Set<string>()
  const fallback = [P.spot1, P.spot2, P.welcome, P.exterior, P.lounge, P.food]
  return points.map((pt) => {
    const text = `${pt.title} ${pt.body}`
    const hit = rules.find(([re]) => re.test(pt.title)) ?? rules.find(([re]) => re.test(text))
    const pick = [...(hit?.[1] ?? []), ...fallback].find((x): x is string => Boolean(x) && !used.has(x!))
    if (pick) used.add(pick)
    return pick
  })
}

/** 一定より下にスクロールしたか（B案のヘッダーを写真の上の透明から白に変える） */
export function useScrolled(offset = 40) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > offset)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [offset])
  return scrolled
}

/** すべての写真（ギャラリー）。同じ写真は1回だけ */
export const allPhotos = [...new Set(Object.values(P).filter((x): x is string => Boolean(x)))]

/** 客室の写真（前から room1・room2。3つ目からは写真なし） */
export const roomPhotos = [P.room1, P.room2]

/** ページを開いたら一番上へ（#の場所を指すときは除く）、<html lang> を合わせる */
export function usePageSetup(lang: LangCode) {
  const { pathname, hash } = useLocation()
  useLayoutEffect(() => {
    if (!hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname, hash])
  useEffect(() => {
    document.documentElement.lang = languages.find((l) => l.code === lang)!.htmlLang
  }, [lang])
}

/** 見本サイトであることの表示（すべてのページで必ず出す） */
export function DemoNotice({ lang }: { lang: LangCode }) {
  return (
    <p className="bg-ink px-5 py-2 text-center text-xs leading-relaxed text-ink-foreground/90">
      <Phrases text={`${contents[lang].demo.notice}${lang === 'ja' ? '' : ' '}${w(lang, 'imageNote')}`} />
    </p>
  )
}

/** もう一方の言語の同じページへのリンク */
export function LangLink({ lang, v, page, className, short }: { lang: LangCode; v: Variant; page?: SitePage | 'reserve'; className: string; short?: boolean }) {
  const other = languages.find((l) => l.code !== lang)
  if (!other) return null
  return (
    <Link to={variantPath(other.code, v, page)} hrefLang={other.htmlLang} aria-label="Language" className={className}>
      <Icon name="globe" className="size-4" />
      {short ? (
        <>
          <span className="md:hidden">{other.code.toUpperCase()}</span>
          {/* 英語の「Language」ではなく、切り替え先の言葉の名前を出す（日本語のページでは English） */}
          <span className="hidden md:inline">{other.label}</span>
        </>
      ) : (
        other.label
      )}
    </Link>
  )
}

/**
 * スマホの画面下に、どのページでも出す電話と予約のボタン（営業の約束：予約ボタンが常に見える）
 *   A案（星のや）：白い帯の左にお電話の番号、右に差し色の「空室を見る」
 *   B案（アマン）：画面の幅いっぱいの落ち着いた色の帯に「宿泊予約」、左に電話のアイコン
 */
export function MobileBar({ lang, v }: { lang: LangCode; v: Variant }) {
  const t = contents[lang]
  if (v === 'b')
    return (
      <div className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-[4.5rem_1fr] pb-[env(safe-area-inset-bottom)] md:hidden">
        <a href={`tel:${t.reserve.phone}`} aria-label={t.ui.call} className="flex h-14 flex-col items-center justify-center gap-0.5 bg-[color-mix(in_oklab,var(--color-foreground)_80%,var(--color-background))] text-xs text-background">
          <Icon name="phone" className="size-[18px]" />
          {lang === 'ja' ? '電話' : 'Call'}
        </a>
        <Link to={variantPath(lang, v, 'reserve')} className="flex h-14 items-center justify-center bg-foreground text-[13px] tracking-[0.3em] text-background">
          {w(lang, 'bookB')}
        </Link>
      </div>
    )
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 bg-background px-4 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] shadow-[0_-1px_0_var(--color-border),0_-10px_30px_-14px_rgb(0_0_0/0.2)] md:hidden">
      <a href={`tel:${t.reserve.phone}`} className="min-w-0 flex-1 leading-tight">
        <span className="block text-xs tracking-[0.08em] text-muted-foreground">{w(lang, 'phoneBook')}</span>
        {/* 英語のページは +81 から始まり長いので、字を小さく・字間を詰めて番号が切れないようにする */}
        <span className={`mt-0.5 flex items-center gap-1.5 font-display whitespace-nowrap ${lang === 'ja' ? 'text-[17px] tracking-[0.06em]' : 'text-[14px] tracking-normal'}`}>
          <Icon name="phone" className="size-3.5 shrink-0" />
          {t.reserve.phone}
        </span>
      </a>
      <Link
        to={variantPath(lang, v, 'reserve')}
        className={`flex h-12 shrink-0 items-center justify-center gap-2 rounded-sm bg-accent text-sm font-bold text-accent-foreground active:brightness-95 ${lang === 'ja' ? 'px-6 tracking-[0.1em]' : 'px-4 tracking-normal'}`}
      >
        <Icon name="search" className="size-4" />
        {t.ui.reserveCta}
      </Link>
    </div>
  )
}

/**
 * ハンバーガーボタンで開く、画面いっぱいのメニュー（3つの参考サイトとも、スマホのメニューはこの形）
 * links の先頭はトップ。下に予約ボタン・電話・言語の切り替え
 */
export function MenuSheet({
  lang,
  open,
  onClose,
  links,
  reserveTo,
  langTo,
  tone = 'light',
  quietReserve = false,
}: {
  lang: LangCode
  open: boolean
  onClose: () => void
  links: { to: string; label: string }[]
  reserveTo: string
  langTo?: string
  tone?: 'light' | 'dark'
  /** B案：予約のボタンを差し色ではなく、画面下の帯と同じ落ち着いた色にする */
  quietReserve?: boolean
}) {
  const t = contents[lang]
  const other = languages.find((l) => l.code !== lang)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])
  if (!open) return null
  const dark = tone === 'dark'
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.ui.menu}
      className={`menu-in fixed inset-0 z-50 flex flex-col overflow-y-auto ${dark ? 'on-dark bg-ink text-ink-foreground' : 'bg-background text-foreground'}`}
    >
      <div className="flex h-14 shrink-0 items-center justify-between px-2 md:h-20 md:px-6">
        <button type="button" onClick={onClose} aria-label={w(lang, 'close')} className="flex size-12 items-center justify-center">
          <Icon name="close" className="size-6" />
        </button>
        <span className="font-serif text-[15px] tracking-[0.2em]"><InnName name={t.innName} /></span>
        <span className="size-12" aria-hidden="true" />
      </div>
      <nav className="mx-auto w-full max-w-md flex-1 px-8 pt-6 pb-10">
        <ul className={`border-t ${dark ? 'border-ink-foreground/15' : ''}`}>
          {links.map((l, i) => (
            <li key={l.to} className={`menu-item border-b ${dark ? 'border-ink-foreground/15' : ''}`} style={{ ['--i' as string]: i }}>
              <Link to={l.to} onClick={onClose} className="flex h-14 items-center justify-between font-serif text-[17px] tracking-[0.14em]">
                {l.label}
                <Icon name="chevronRight" className="size-4 opacity-50" />
              </Link>
            </li>
          ))}
        </ul>
        <Link
          to={reserveTo}
          onClick={onClose}
          className={`mt-10 flex h-13 items-center justify-center gap-2 text-sm font-bold tracking-[0.14em] ${quietReserve ? 'bg-foreground text-background' : 'bg-accent text-accent-foreground'}`}
        >
          <Icon name="search" className="size-4" />
          {t.ui.reserveCta}
        </Link>
        <a href={`tel:${t.reserve.phone}`} className={`mt-3 flex h-13 items-center justify-center gap-2 border text-sm tracking-[0.1em] ${dark ? 'border-ink-foreground/30' : 'border-foreground/20'}`}>
          <Icon name="phone" className="size-4" />
          {lang === 'ja' ? 'お電話' : 'TEL'} {t.reserve.phone}
        </a>
        {other && langTo && (
          <Link to={langTo} onClick={onClose} hrefLang={other.htmlLang} className="mt-8 flex items-center justify-center gap-2 text-sm tracking-[0.12em] opacity-80">
            <Icon name="globe" className="size-4" />
            {other.label}
          </Link>
        )}
      </nav>
    </div>
  )
}

/**
 * 写真を横にスワイプして送る枠（下に点。星のやのコンセプト・客室の写真の形）
 * 写真が1枚なら点は出さない
 */
export function PhotoSlider({ images, className = '', dotsClassName = '' }: { images: string[]; className?: string; dotsClassName?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onScroll = () => setI(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)))
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <div>
      <div ref={ref} className={`no-scrollbar flex snap-x snap-mandatory overflow-x-auto ${className}`}>
        {images.map((src) => (
          <img key={src} src={src} alt="" loading="lazy" decoding="async" className="size-full shrink-0 snap-center object-cover" />
        ))}
      </div>
      {images.length > 1 && (
        <ol aria-hidden="true" className={`mt-4 flex justify-center gap-2 ${dotsClassName}`}>
          {images.map((src, n) => (
            <li key={src} className={`size-1.5 rounded-full bg-current transition-opacity ${n === i ? 'opacity-90' : 'opacity-25'}`} />
          ))}
        </ol>
      )}
    </div>
  )
}

/** ハンバーガーボタン */
export function MenuButton({ lang, onClick, className = '' }: { lang: LangCode; onClick: () => void; className?: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={contents[lang].ui.menu} className={`flex size-12 items-center justify-center ${className}`}>
      <Icon name="menu" className="size-6" />
    </button>
  )
}

/** 写真を大きく見る（前後の写真へ。Esc・矢印キーでも動く） */
export function Lightbox({ lang, images, start, onClose }: { lang: LangCode; images: string[]; start: number; onClose: () => void }) {
  const [i, setI] = useState(start)
  const n = images.length
  const touchX = useRef<number | null>(null)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setI((x) => (x + 1) % n)
      if (e.key === 'ArrowLeft') setI((x) => (x - 1 + n) % n)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [n, onClose])
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex flex-col bg-ink/97 text-ink-foreground backdrop-blur">
      <div className="flex items-center justify-between p-4 text-sm">
        <span className="font-display text-base tracking-[0.2em]">
          {String(i + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
        </span>
        <button type="button" onClick={onClose} aria-label={w(lang, 'close')} className="flex size-10 items-center justify-center">
          <Icon name="close" className="size-6" />
        </button>
      </div>
      {/* スマホでは左右にスワイプして写真を送る */}
      <div
        className="flex min-h-0 flex-1 touch-pan-y items-center justify-center px-2"
        onTouchStart={(e) => (touchX.current = e.touches[0]?.clientX ?? null)}
        onTouchEnd={(e) => {
          const x0 = touchX.current
          const x1 = e.changedTouches[0]?.clientX
          touchX.current = null
          if (x0 == null || x1 == null || Math.abs(x1 - x0) < 40) return
          setI((x) => (x1 < x0 ? (x + 1) % n : (x - 1 + n) % n))
        }}
      >
        <img key={i} src={images[i]} alt="" className="hero-in max-h-full max-w-full object-contain [--d:0ms] [animation-duration:600ms]" />
      </div>
      <div className="flex justify-center gap-6 p-5">
        <button type="button" onClick={() => setI((x) => (x - 1 + n) % n)} aria-label={w(lang, 'prev')} className="flex size-12 items-center justify-center border border-ink-foreground/30">
          <Icon name="arrowRight" className="size-5 rotate-180" />
        </button>
        <button type="button" onClick={() => setI((x) => (x + 1) % n)} aria-label={w(lang, 'next')} className="flex size-12 items-center justify-center border border-ink-foreground/30">
          <Icon name="arrowRight" className="size-5" />
        </button>
      </div>
    </div>
  )
}
