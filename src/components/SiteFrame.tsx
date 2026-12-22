import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { pick } from '../booking/content'
import { useNews } from '../booking/useContent'
import { contents, creatorUrl, extraPages, languages, pagePath, sitePages, type LangCode, type PageKind, type SitePage } from '../i18n'
import { Icon, Phrases, Lines, InnName } from './ui'
import { MenuButton, MenuSheet, orderC, useScrolled } from '../variants/shared'

/**
 * すべてのページに共通の枠（里山十帖のサイトの構成を参考にした。マ・メゾンC案、2026年12月15日）
 *   見本の表示 → ヘッダー（メニュー・枠で囲んだ宿名・言語。トップは写真の上に重ねる。Yuto の指示「構成はそっくりあわせて」、2026年12月17日）
 *   → ページの中身 → 日々の便り（お知らせの新しい3件）→ フッター（住所・電話・サイトマップ）→ スマホの画面下の予約ボタン
 * 里山十帖にはスマホの画面下の予約ボタンはないが、営業の約束（予約ボタンが常に見える）のため付けている
 */
export function SiteFrame({
  lang,
  page,
  title,
  description,
  children,
}: {
  lang: LangCode
  page: PageKind
  title: string
  description: string
  children: ReactNode
}) {
  const t = contents[lang]
  const current = languages.find((l) => l.code === lang)!
  const other = languages.find((l) => l.code !== lang)
  const showReserve = page !== 'reserve'
  const reserve = pagePath(lang, 'reserve')
  const [menu, setMenu] = useState(false)
  // トップだけ、ヘッダーを大きな写真の上に重ねる
  const overlay = page === 'home'
  const scrolled = useScrolled(typeof window === 'undefined' ? 600 : window.innerHeight * 0.8)
  const clear = overlay && !scrolled

  // ページを移ったら、一番上から表示する（#dinner のようにページ内の場所を指すときは除く）
  const { pathname, hash } = useLocation()
  useLayoutEffect(() => {
    if (!hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname, hash])

  // <html lang> をページの言語に合わせる（読み上げソフトや書体の切り替えに使う）
  useEffect(() => {
    document.documentElement.lang = current.htmlLang
  }, [current.htmlLang])

  return (
    <div id="top" className={showReserve ? 'pb-20 md:pb-0' : ''}>
      <title>{title}</title>
      <meta name="description" content={description} />
      {languages.length > 1 &&
        languages.map((l) => <link key={l.code} rel="alternate" hrefLang={l.htmlLang} href={pagePath(l.code, page)} />)}

      <a
        href="#main"
        className="sr-only z-[60] bg-primary px-4 py-3 text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {t.ui.skip}
      </a>

      {/* 見本サイトであることの表示（すべての言語・すべてのページで必ず出す） */}
      <p className="bg-ink px-5 py-2 text-center text-xs leading-relaxed text-ink-foreground/90">
        <Phrases text={`${t.demo.notice}${lang === 'ja' ? '写真はすべてイメージです。' : ' All photos are sample images.'}`} />
      </p>

      {/*
        ヘッダー（里山十帖のスマホの形）：左にメニュー、中央に枠で囲んだ宿名、右に言語。タブは置かない
        トップだけ写真の上に重ねる（透明・白い文字）。写真を過ぎたら白い地で上からすべり込む
      */}
      <header
        className={`z-40 ${overlay ? (scrolled ? 'header-in fixed inset-x-0 top-0' : 'absolute inset-x-0') : 'sticky top-0'} ${
          clear ? 'on-dark text-ink-foreground before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-36 before:bg-linear-to-b before:from-ink/75 before:via-ink/35 before:to-transparent' : 'bg-background/95 text-foreground shadow-[0_1px_0_var(--color-border)] backdrop-blur'
        }`}
      >
        <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between px-1 md:h-20 md:px-6">
          <MenuButton lang={lang} onClick={() => setMenu(true)} className="relative z-10" />
          <Link
            to={pagePath(lang)}
            className={`absolute left-1/2 max-w-[58%] -translate-x-1/2 border px-3 py-1.5 text-center leading-tight ${clear ? 'border-ink-foreground/70 bg-ink/35' : 'border-foreground/60'}`}
          >
            {/* 宿名が長い宿（10字以上）は、スマホで「…」と切れないよう、字を小さくし字間を詰める */}
            <span className={`block truncate font-serif font-bold md:text-lg md:tracking-[0.16em] ${t.innName.length >= 12 ? 'text-[12px] tracking-[0.04em]' : t.innName.length >= 10 ? 'text-[13px] tracking-[0.08em]' : 'text-[14px] tracking-[0.16em]'}`}>{t.innName}</span>
            <span className="block truncate text-[10px] tracking-[0.12em] uppercase">{t.area}</span>
          </Link>
          <div className="relative z-10 flex shrink-0 items-center gap-2 pr-2">
            {other && (
              <Link to={pagePath(other.code, page)} hrefLang={other.htmlLang} className="inline-flex h-10 items-center gap-1.5 text-xs tracking-[0.1em] whitespace-nowrap">
                <Icon name="globe" className="size-4" />
                <span className="md:hidden">{other.code.toUpperCase()}</span>
                <span className="hidden md:inline">{other.label}</span>
              </Link>
            )}
            <Link
              to={reserve}
              className="hidden h-10 items-center gap-1.5 bg-accent px-6 text-sm font-bold whitespace-nowrap text-accent-foreground transition hover:brightness-110 md:inline-flex"
            >
              <Icon name="calendar" className="size-4" />
              {t.ui.reserveCta}
            </Link>
          </div>
        </div>
      </header>
      <MenuSheet
        lang={lang}
        open={menu}
        onClose={() => setMenu(false)}
        tone="dark"
        links={(['home', ...orderC] as const).map((p) => ({ to: pagePath(lang, p), label: p === 'home' ? t.nav.home : t.nav[p] }))}
        reserveTo={reserve}
        langTo={other ? pagePath(other.code, page) : undefined}
      />

      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>

      {page !== 'news' && page !== 'reserve' && <JournalBand lang={lang} />}

      <footer className="on-dark bg-ink px-5 pt-14 pb-10 text-ink-foreground">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1fr_2fr]">
          <div>
            <p className="font-serif text-xl tracking-[0.15em]"><InnName name={t.innName} /></p>
            <p className="mt-3 text-sm leading-relaxed text-ink-foreground/70">
              <Address text={t.access.address} />
            </p>
            <p className="mt-1 text-xs text-ink-foreground/70">
              {t.reserve.phoneLabel} {t.reserve.phone}
            </p>
          </div>
          <nav aria-label={t.footer.sitemap}>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
              {(['home', ...sitePages, ...extraPages, 'reserve'] as const).map((p) => (
                <li key={p}>
                  <Link to={pagePath(lang, p)} className="text-ink-foreground/80 hover:text-ink-foreground">
                    {p === 'reserve' ? t.ui.reserveCta : t.nav[p]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mx-auto mt-10 flex max-w-6xl flex-col gap-2 border-t border-ink-foreground/15 pt-6 text-xs text-ink-foreground/60 sm:flex-row sm:justify-between">
          <a href={creatorUrl} className="underline underline-offset-2 hover:text-ink-foreground">
            {t.footer.credit}
          </a>
          <p>© 2026 {t.innName}</p>
        </div>
      </footer>

      {/* スマホでは、どのページでも画面下に電話と「空室を見る」を出す */}
      {showReserve && (
        <div className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-[auto_1fr] gap-2 bg-background/90 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-1px_0_var(--color-border),0_-12px_32px_-16px_rgb(0_0_0/0.18)] backdrop-blur-md md:hidden">
          <a
            href={`tel:${t.reserve.phone}`}
            aria-label={t.ui.call}
            className="flex h-12 w-14 flex-col items-center justify-center gap-0.5 border border-foreground/15 bg-background text-xs tracking-[0.05em] text-foreground/80 active:bg-secondary"
          >
            <Icon name="phone" className="size-[18px]" />
            {lang === 'ja' ? '電話' : 'Call'}
          </a>
          <Link
            to={reserve}
            className="flex h-12 items-center justify-center gap-2 bg-accent text-sm font-bold tracking-[0.12em] text-accent-foreground shadow-sm active:brightness-95"
          >
            <Icon name="calendar" className="size-4" />
            {t.ui.reserveCta}
          </Link>
        </div>
      )}
    </div>
  )
}

/** 日々の便り（里山十帖の journal の位置）。管理画面のお知らせを新しい順に3件。どのページの下にも出す（お知らせが1件もない間は出さない） */
function JournalBand({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  const news = useNews(3)
  if (!news.data?.length) return null
  return (
    <section className="border-t bg-secondary py-14 md:py-20">
      <div className="mx-auto max-w-5xl px-5">
        <HeadC title={t.nav.news} />
        <p className="mt-4 text-base leading-loose text-muted-foreground">
          <Phrases text={t.news.lead} />
        </p>
        <div className="mt-8">
          <JournalList lang={lang} limit={3} />
        </div>
        <Link
          to={pagePath(lang, 'news')}
          className="mt-8 inline-flex items-center gap-1 text-sm text-primary underline underline-offset-4"
        >
          {t.news.more}
          <Icon name="arrowRight" className="size-4" />
        </Link>
      </div>
    </section>
  )
}

/** お知らせの一覧（日付・題名・本文）。full のときは本文を全部と写真を出す（日々の便りのページ） */
export function JournalList({ lang, limit, full = false }: { lang: LangCode; limit?: number; full?: boolean }) {
  const t = contents[lang]
  const news = useNews(limit)
  const { hash } = useLocation()
  // トップなどから来たとき（/news#news-3）、読み込みが終わってからそのお知らせへ移動する
  useEffect(() => {
    if (full && news.data && hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [full, news.data, hash])
  if (news.error) return <p className="text-sm text-muted-foreground">{t.news.loadFailed}</p>
  if (!news.data) return <p className="text-sm text-muted-foreground">…</p>
  if (news.data.length === 0) return <p className="text-sm text-muted-foreground">{t.news.empty}</p>
  return (
    <ul className="divide-y border-y">
      {news.data.map((n) => (
        <li key={n.id} id={`news-${n.id}`} className="grid scroll-mt-32 gap-1 py-5 md:grid-cols-[8rem_1fr] md:gap-6">
          <time dateTime={n.date} className="text-xs tracking-[0.1em] text-muted-foreground">
            {n.date.replaceAll('-', '.')}
          </time>
          <div>
            {full ? (
              <h2 className="font-serif text-lg font-medium">
                <Lines text={pick(n.title, lang)} />
              </h2>
            ) : (
              <Link to={`${pagePath(lang, 'news')}#news-${n.id}`} className="font-serif text-base font-medium hover:text-primary">
                <Phrases text={pick(n.title, lang)} />
              </Link>
            )}
            {full && n.image && <img src={n.image} alt="" loading="lazy" className="mt-4 aspect-[16/9] w-full max-w-2xl object-cover" />}
            {/* 本文は文字としてだけ表示する（改行はそのまま） */}
            <p className={`mt-2 text-sm leading-relaxed text-muted-foreground ${full ? 'whitespace-pre-line' : 'line-clamp-2'}`}>
              {pick(n.body, lang)}
            </p>
          </div>
        </li>
      ))}
    </ul>
  )
}

/** 各ページの上：写真（あれば）→ パンくず → 見出し → ひとこと説明 → ページ内の目次など（children） */
export function PageTitle({
  lang,
  page,
  image,
  position = 'center',
  children,
}: {
  lang: LangCode
  page: SitePage
  image?: string
  position?: string
  children?: ReactNode
}) {
  const t = contents[lang]
  const { title, lead } = t.pages[page]
  return (
    <>
      {image && (
        <img
          src={image}
          alt=""
          fetchPriority="high"
          className="aspect-[16/9] max-h-[60svh] w-full object-cover md:aspect-[21/9]"
          style={{ objectPosition: position }}
        />
      )}
      <section className="pt-10 pb-10 md:pt-16 md:pb-14">
        {/* 下の本文（max-w-5xl px-5）と左の端をそろえる */}
        <div className="mx-auto max-w-5xl px-5">
          <p className="text-xs text-muted-foreground">
            <Link to={pagePath(lang)} className="hover:text-primary">
              {t.nav.home}
            </Link>
            <span className="mx-2">/</span>
            {title}
          </p>
          {/* 英語の大きな見出し（Dining など）は出さない（Yuto の指示、2026年12月15日） */}
          <h1 className="hero-in mt-6 font-serif text-[30px] tracking-[0.16em] text-primary [--d:0ms] md:text-5xl">
            <Lines text={title} />
          </h1>
          {lead && (
            <p className="mt-6 max-w-3xl text-base leading-loose text-muted-foreground">
              <Phrases text={lead} />
            </p>
          )}
          {children}
        </div>
      </section>
    </>
  )
}

/** 区切りの見出し。英語の小さなラベルは出さない（Yuto の指示、2026年12月15日） */
export function HeadC({ title, id, as: Tag = 'h2' }: { title: string; id?: string; as?: 'h2' | 'h3' }) {
  return (
    <div id={id} className="scroll-mt-32">
      <Tag className={`font-serif tracking-[0.1em] ${Tag === 'h2' ? 'text-[22px] md:text-3xl' : 'text-lg md:text-xl'}`}>
        <Lines text={title} />
      </Tag>
    </div>
  )
}

/** ページ内の目次（里山十帖の Floor guide・「さて、どこに出かけますか？」のページ内リンク） */
export function IndexC({ items }: { items: { id: string; label: string; count?: number }[] }) {
  return (
    <ul className="mt-8 flex flex-wrap gap-2">
      {items.map((i) => (
        <li key={i.id}>
          <a
            href={`#${i.id}`}
            className="inline-flex min-h-10 items-center gap-1.5 border bg-background px-4 py-2 text-sm transition hover:border-primary hover:text-primary"
          >
            <Phrases text={i.label} />
            {i.count != null && <span className="text-xs text-muted-foreground">({i.count})</span>}
            <Icon name="chevronDown" className="size-3.5 text-muted-foreground" />
          </a>
        </li>
      ))}
    </ul>
  )
}

/** 「くわしく見る →」（里山十帖の more のリンク） */
export function More({ to, children }: { to: string; children: string }) {
  return (
    <Link
      to={to}
      className="mt-6 inline-flex h-11 items-center gap-2 border-b border-primary/60 text-sm tracking-[0.1em] text-primary transition-all hover:gap-3.5 hover:border-primary"
    >
      {children}
      <Icon name="arrowRight" className="size-4" />
    </Link>
  )
}

/** 「項目：内容」の表（Room data・お食事の時間・駐車場など）。内容が空欄の行は出さない */
export function KeyTable({ rows, labelWidth = '9rem' }: { rows: { label: string; value: string }[]; labelWidth?: string }) {
  const shown = rows.filter((r) => r.value)
  if (shown.length === 0) return null
  return (
    <dl className="divide-y border-y text-sm">
      {shown.map((row) => (
        <div
          key={row.label}
          className="grid gap-1 py-3 sm:grid-cols-[var(--lw)_1fr] sm:gap-4"
          style={{ ['--lw' as string]: labelWidth }}
        >
          <dt className="font-medium text-primary">
            <Phrases text={row.label} />
          </dt>
          <dd className="leading-relaxed">
            <Phrases text={row.value} />
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** 住所。空白のところでだけ折り返す（郵便番号・市町村・番地の途中で改行しない）。住所は区切りたいところに空白を入れて書く */
export function Address({ text }: { text: string }) {
  return (
    <>
      {text.split(/\s+/).map((part, i) => (
        <span key={i} className="inline-block whitespace-nowrap">
          {part}
          {' '}
        </span>
      ))}
    </>
  )
}

/** Google マップの埋め込み（API キーの要らない形。住所で検索する）と、Google マップで開くリンク */
export function MapBlock({ lang, className = 'aspect-[4/3]' }: { lang: LangCode; className?: string }) {
  const a = contents[lang].access
  return (
    <div>
      <iframe
        title={a.map}
        src={`https://maps.google.com/maps?q=${encodeURIComponent(a.mapQuery)}&z=14&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className={`w-full border ${className}`}
      />
      <a
        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.mapQuery)}`}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-flex items-center gap-1 text-sm text-primary underline underline-offset-4"
      >
        <Icon name="mapPin" className="size-4" />
        {lang === 'ja' ? 'Google マップで開く' : 'Open in Google Maps'}
      </a>
    </div>
  )
}

/** スマホだけ \n で改行する見出し（広い画面は1行） */
export function MobileBreaks({ text }: { text: string }) {
  return (
    <>
      {text.split('\n').map((part, i) => (
        <span key={part}>
          {i > 0 && <br className="md:hidden" />}
          <Phrases text={part} />
        </span>
      ))}
    </>
  )
}
