/**
 * B案（/b）：アマン東京の公式サイトの構造を参考にした案（構造だけ。色・書体・文章・写真は写さない）
 *   スマホのトップの並びをアマン東京にそろえた（Yuto の指示「構成はそっくりあわせて」、2026年12月17日）
 *   温かい白の地。ヘッダー：メニュー・中央に宿名・言語。タブは置かない
 *   トップ：余白をとった写真 → 地名・宿名・紹介 → 大きさの違う写真の帯 → 客室（矢印で送る）→ 全ての客室を見る・宿泊予約
 *     → 少し濃い地に正方形の写真の記事（お食事・温泉）→ さらに濃い地の幅の広い記事（過ごし方）→ アクセス → 締めの写真と言葉・ご予約はこちら
 *   フッター：連絡先（住所・電話・ご予約・マップへ）。スマホの画面下：幅いっぱいの「宿泊予約」
 *   英語の見出し・ラベルは日本語のページには出さない（Yuto の指示、2026年12月15日）
 * 中身は C案（/）と同じ src/i18n/。B案だけの言葉は Content の variants.b
 */
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { photos as P } from '../assets/photos'
import { Address, KeyTable, MapBlock } from '../components/SiteFrame'
import { Icon, Phrases, Photo, Reveal, Lines, InnName } from '../components/ui'
import { contents, creatorUrl, languages, sitePages, type LangCode, type SitePage } from '../i18n'
import { ReservePage } from '../ReservePage'
import { allPhotos, DemoNotice, heroB, LangLink, MenuButton, MenuSheet, MobileBar, navName, pagePhotos, pagesB, pointPhotos, roomPhotos, usePageSetup, variantPath, seeMore, w } from './shared'

const to = (lang: LangCode, page?: SitePage | 'reserve', hash?: string) => variantPath(lang, 'b', page, hash)

/* ================= 枠 ================= */

/**
 * 枠（アマン東京のスマホの形）：温かい白の地。ヘッダーは左にメニュー、中央に宿名、右に言語。タブは置かない
 * フッターは連絡先（住所・電話・ご予約・マップへ）、画面下は幅いっぱいの「宿泊予約」
 */
function FrameB({ lang, page, title, children }: { lang: LangCode; page?: SitePage | 'reserve'; title?: string; overlay?: boolean; children: ReactNode }) {
  usePageSetup(lang)
  const t = contents[lang]
  const [menu, setMenu] = useState(false)
  const other = languages.find((l) => l.code !== lang)
  return (
    <div className={`theme-b ${page === 'reserve' ? '' : 'pb-14 md:pb-0'}`}>
      <title>{`${title ? `${title}｜` : ''}${t.innName}（B案）`}</title>
      <meta name="description" content={t.meta.description} />
      <DemoNotice lang={lang} />
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md">
        <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between px-1 md:h-20 md:px-6">
          <MenuButton lang={lang} onClick={() => setMenu(true)} className="relative z-10" />
          <Link to={to(lang)} className={`absolute left-1/2 max-w-[60%] -translate-x-1/2 truncate text-center font-serif md:text-xl md:tracking-[0.3em] ${t.innName.length >= 12 ? 'text-[13px] tracking-[0.06em]' : t.innName.length >= 9 ? 'text-[14px] tracking-[0.12em]' : 'text-[17px] tracking-[0.3em]'}`}>
            {t.innName}
          </Link>
          <div className="relative z-10 flex items-center gap-3 pr-2">
            <LangLink lang={lang} v="b" page={page} short className="inline-flex h-10 items-center gap-1.5 text-xs tracking-[0.12em]" />
            <Link
              to={to(lang, 'reserve')}
              className="hidden h-10 items-center bg-foreground px-6 text-xs tracking-[0.24em] text-background transition hover:opacity-85 md:inline-flex"
            >
              {w(lang, 'reserveB')}
            </Link>
          </div>
        </div>
      </header>
      <MenuSheet
        lang={lang}
        open={menu}
        onClose={() => setMenu(false)}
        links={[{ to: to(lang), label: w(lang, 'home') }, ...pagesB.map((p) => ({ to: to(lang, p), label: navName(lang, 'b', p) }))]}
        reserveTo={to(lang, 'reserve')}
        langTo={other ? variantPath(other.code, 'b', page) : undefined}
        quietReserve
      />

      <main id="main">{children}</main>

      {/* フッター：宿名と連絡先（住所・電話・ご予約・マップへ）、メニュー */}
      <footer className="tone-3 px-6 pt-16 pb-10">
        <div className="mx-auto max-w-5xl text-center">
          <p className="font-serif text-lg tracking-[0.3em]"><InnName name={t.innName} /></p>
          <dl className="mx-auto mt-10 max-w-sm space-y-6 text-base leading-relaxed">
            <div>
              <dt className="text-xs tracking-[0.2em] text-muted-foreground">{w(lang, 'address')}</dt>
              <dd className="mt-1.5">
                <Address text={t.access.address} />
              </dd>
            </div>
            <div>
              <dt className="text-xs tracking-[0.2em] text-muted-foreground">{w(lang, 'phone')}</dt>
              <dd className="mt-1.5">
                <a href={`tel:${t.reserve.phone}`} className="underline underline-offset-4">
                  {t.reserve.phone}
                </a>
                {t.reserve.hours && <span className="mt-1 block text-xs text-muted-foreground">{t.reserve.hours}</span>}
              </dd>
            </div>
            <div>
              <dt className="text-xs tracking-[0.2em] text-muted-foreground">{w(lang, 'reserveLabelB')}</dt>
              <dd className="mt-1.5">
                <Link to={to(lang, 'reserve')} className="underline underline-offset-4">
                  {t.ui.reserveCta}
                </Link>
              </dd>
            </div>
          </dl>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(t.access.mapQuery)}`}
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-flex items-center gap-1.5 text-sm underline underline-offset-4"
          >
            <Icon name="mapPin" className="size-4" />
            {w(lang, 'mapLink')}
          </a>
          <ul className="mx-auto mt-12 flex max-w-3xl flex-wrap justify-center gap-x-6 gap-y-3 border-t pt-8 text-xs tracking-[0.1em]">
            {pagesB.map((p) => (
              <li key={p}>
                <Link to={to(lang, p)} className="text-foreground/75 hover:text-foreground">
                  {navName(lang, 'b', p)}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:justify-between">
            <a href={creatorUrl} className="underline underline-offset-2 hover:text-foreground">
              {t.footer.credit}
            </a>
            <p>© 2026 {t.innName}</p>
          </div>
        </div>
      </footer>

      {page !== 'reserve' && <MobileBar lang={lang} v="b" />}
    </div>
  )
}

/** ページの上：画面いっぱいの写真 → ページ名 → 短い紹介 */
function TitleB({ lang, page, image }: { lang: LangCode; page: SitePage; image?: string }) {
  const lead = contents[lang].pages[page].lead
  return (
    <>
      {image && (
        <div className="relative h-[46svh] overflow-hidden md:h-[66svh]">
          <img src={image} alt="" fetchPriority="high" className="slow-zoom size-full object-cover" />
        </div>
      )}
      <section className="px-5 pt-16 pb-6 text-center md:pt-24">
        <h1 className="hero-in font-serif text-[26px] tracking-[0.24em] [--d:100ms] md:text-4xl"><Lines text={navName(lang, 'b', page)} /></h1>
        <span aria-hidden="true" className="mx-auto mt-7 block h-px w-10 bg-foreground/30" />
        {lead && (
          <p className="hero-in mx-auto mt-7 max-w-2xl font-serif text-[15px] leading-[2.2] text-muted-foreground [--d:400ms] md:text-base">
            <Lines text={lead} />
          </p>
        )}
      </section>
    </>
  )
}

/** 小さな分類と名前 */
function LabelB({ label, children, as: Tag = 'h2' }: { label?: string; children: string; as?: 'h2' | 'h3' }) {
  return (
    <div>
      {label && (
        <p className="mb-4 flex items-center gap-3 text-xs tracking-[0.25em] text-primary">
          <span aria-hidden="true" className="block h-px w-6 bg-current" />
          {label}
        </p>
      )}
      <Tag className="font-serif text-[23px] leading-relaxed tracking-[0.1em] md:text-3xl">
        <Lines text={children} />
      </Tag>
    </div>
  )
}

function CheckB({ lang, room }: { lang: LangCode; room: string }) {
  return (
    <Link to={`${to(lang, 'reserve')}?room=${room}`} className="inline-flex h-12 items-center bg-foreground px-10 text-sm tracking-[0.2em] text-background transition hover:opacity-90">
      {w(lang, 'check')}
    </Link>
  )
}

/** 写真と文を並べる区切り（写真は左右交互。スマホは写真を画面の端まで広げる） */
function FeatureB({ img, flip, children }: { img?: string; flip?: boolean; children: ReactNode }) {
  return (
    <article className={`grid items-center gap-9 ${img && flip ? 'md:grid-cols-[2fr_3fr]' : 'md:grid-cols-[3fr_2fr]'} md:gap-20`}>
      {img && <Photo src={img} className={`-mx-5 aspect-[4/5] md:mx-0 md:aspect-[3/2] ${flip ? 'md:order-2' : ''}`} />}
      <Reveal className={img ? 'pt-1 md:pt-0' : 'md:col-span-2'}>{children}</Reveal>
    </article>
  )
}

/* ================= トップ ================= */

/** 下線のリンク（アマンの「全ての客室を見る」「詳細はこちら」の形） */
function UnderLink({ to: href, children, className = '' }: { to: string; children: ReactNode; className?: string }) {
  return (
    <Link to={href} className={`inline-block border-b border-foreground/70 pb-1 text-[13px] tracking-[0.16em] transition hover:border-foreground/30 ${className}`}>
      {children}
    </Link>
  )
}

/** 小さな分類（アマンの見出しの上の小さな文字） */
function Small({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`text-xs tracking-[0.28em] text-muted-foreground ${className}`}>{children}</p>
}

export function HomeB({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  const b = t.variants.b
  // お食事と、温泉（温泉のない宿は館内）
  const features = (['cuisine', sitePages.includes('onsen') ? 'onsen' : 'facilities'] as const).filter((p) => sitePages.includes(p))
  const featureLabel: Partial<Record<SitePage, string>> = { cuisine: w(lang, 'dining'), onsen: t.nav.onsen, facilities: t.nav.facilities }
  const wide = pagesB.includes('sightseeing') ? 'sightseeing' : undefined
  const [room, setRoom] = useState(0)
  const roomList = t.rooms.items.slice(0, 3)
  // 客室：部屋が1つの宿は、その部屋の写真を送る
  const slides = roomList.length > 1 ? roomList.map((_, i) => ({ i, img: roomPhotos[i] ?? roomPhotos[0] })) : roomPhotos.filter(Boolean).map((img) => ({ i: 0, img }))
  const cur = slides[room % slides.length]!
  const r = roomList[cur.i]!
  const featureTitle = (p: SitePage) => (p === 'cuisine' ? t.cuisine.meals[0]?.name : p === 'onsen' ? t.onsen?.baths[0]?.name : t.facilities.items[0]?.name) ?? t.pages[p].title
  // 館内は B案にページがないので、館内の話も載せた「過ごし方」へ（温泉・お食事はそれぞれのページへ）
  const featureTo = (p: SitePage): SitePage => (pagesB.includes(p) ? p : pagesB.includes('sightseeing') ? 'sightseeing' : 'access')
  const featurePhoto: Partial<Record<SitePage, string>> = { cuisine: P.meal1, onsen: P.bath2 ?? P.bath1, facilities: P.lounge }
  // 写真の帯：大きさを変えて並べる（アマンのトップの写真の帯）
  const strip = allPhotos.filter((x) => x !== heroB && x !== P.hero).slice(0, 7)
  const sizes = ['w-[72%] aspect-[3/4]', 'w-[56%] aspect-square self-end', 'w-[80%] aspect-[4/3]', 'w-[60%] aspect-[3/4] self-center']

  return (
    <FrameB lang={lang}>
      {/* 1. 左右に余白をとった写真 → 地名 → 宿名 → 紹介の文 */}
      <section className="px-4 pt-1 md:px-10">
        <div className="relative mx-auto aspect-[4/5] max-w-6xl overflow-hidden md:aspect-[16/8]">
          <img src={heroB} alt="" fetchPriority="high" className="slow-zoom absolute inset-0 size-full object-cover" />
        </div>
      </section>
      <section className="px-7 pt-14 pb-20 text-center md:pt-20 md:pb-28">
        <Small className="hero-in [--d:200ms]">{t.home.location.heading}</Small>
        <h1 className="hero-in mt-4 font-serif text-[26px] tracking-[0.24em] [--d:400ms] md:text-4xl"><InnName name={t.innName} /></h1>
        {/* 4行を超える文は中央そろえにせず、左そろえで流す（中央そろえは3行まで） */}
        <p className="hero-in mx-auto mt-8 max-w-xl text-left text-base leading-[2.2] text-foreground/80 [--d:700ms]">
          <Phrases text={b.intro} />
        </p>
      </section>

      {/* 2. 大きさの違う写真の帯（横にスワイプ） */}
      <section className="pb-24 md:pb-32">
        <ul className="no-scrollbar flex items-start gap-3 overflow-x-auto px-4 md:gap-5 md:px-10">
          {strip.map((src, i) => (
            <li key={src} className={`flex shrink-0 md:w-[30%]! ${sizes[i % sizes.length]}`}>
              <img src={src} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
            </li>
          ))}
        </ul>
      </section>

      {/* 3. 客室：写真の下の右に前・次の矢印 → 小さな分類 → 名前 → 文 → 全ての客室を見る・宿泊予約 */}
      <section className="px-4 pb-24 md:px-10 md:pb-32">
        <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-[3fr_2fr] md:items-center md:gap-16">
          <div>
            <div className="relative aspect-[5/4] overflow-hidden">
              <img key={cur.img} src={cur.img} alt="" loading="lazy" className="hero-in absolute inset-0 size-full object-cover [--d:0ms] [animation-duration:900ms]" />
            </div>
            {slides.length > 1 && (
              <div className="mt-3 flex items-center justify-end gap-1">
                {/* 部屋が1つの宿は、同じ部屋の写真を送るだけなので「1 / 2」は出さない（部屋の数に見えるため） */}
                {roomList.length > 1 && (
                  <span className="mr-3 font-display text-sm tracking-[0.2em] text-muted-foreground">
                    {(room % slides.length) + 1} / {slides.length}
                  </span>
                )}
                <button type="button" onClick={() => setRoom((x) => (x - 1 + slides.length) % slides.length)} aria-label={w(lang, 'prev')} className="flex size-11 items-center justify-center">
                  <Icon name="chevronLeft" className="size-5" />
                </button>
                <button type="button" onClick={() => setRoom((x) => (x + 1) % slides.length)} aria-label={w(lang, 'next')} className="flex size-11 items-center justify-center">
                  <Icon name="chevronRight" className="size-5" />
                </button>
              </div>
            )}
          </div>
          <Reveal className="px-3 md:px-0">
            <Small>{t.nav.rooms}</Small>
            <h2 className="mt-3 font-serif text-[22px] leading-relaxed tracking-[0.12em] md:text-3xl">
              <Lines text={r.name} />
            </h2>
            <p className="mt-5 text-base leading-[2.1] text-foreground/80">
              <Phrases text={(roomList.length === 1 && b.roomText) || r.text} />
            </p>
            <UnderLink to={to(lang, 'rooms')} className="mt-6">
              {seeMore(lang, t.nav.rooms)}
            </UnderLink>
          </Reveal>
        </div>
        <div className="mt-14 flex flex-col items-center gap-7">
          {roomList.length > 1 && <UnderLink to={to(lang, 'rooms')}>{w(lang, 'roomsAllB')}</UnderLink>}
          <UnderLink to={to(lang, 'reserve')}>{w(lang, 'reserveB')}</UnderLink>
        </div>
      </section>

      {/* 4. 少し濃い地に、正方形の写真と文の記事（アマンの並び：宿泊プラン → ダイニング → ウェルネス） */}
      <section className="tone-2 px-4 py-24 md:px-10 md:py-32">
        <div className="mx-auto grid max-w-6xl gap-20 md:grid-cols-3 md:gap-10">
          {[
            { key: 'plans', label: w(lang, 'plansB'), title: b.articles?.plans?.title ?? t.pages.plans.title, text: b.articles?.plans?.text ?? w(lang, 'plansText'), img: P.room2 ?? P.hero, href: to(lang, 'reserve'), more: t.ui.reserveCta },
            ...features.map((p) => ({ key: p, label: featureLabel[p], title: b.articles?.[p]?.title ?? featureTitle(p), text: b.articles?.[p]?.text ?? t.home.cards[p] ?? t.pages[p].lead, img: featurePhoto[p] ?? pagePhotos[p] ?? P.hero, href: to(lang, featureTo(p)), more: seeMore(lang, navName(lang, 'b', featureTo(p))) })),
          ].map((f) => (
            <article key={f.key} className="flex flex-col">
              <Photo src={f.img} className="aspect-square" />
              {/* 3つの記事の「詳細はこちら」は、文の長さが違っても下の端でそろえる */}
              <Reveal className="flex flex-1 flex-col px-3 pt-8 text-center md:px-0">
                <Small>{f.label}</Small>
                <h2 className="mt-3 font-serif text-xl tracking-[0.12em] md:text-[22px]">
                  <Lines text={f.title} />
                </h2>
                <p className="mt-5 text-left text-base leading-[2.1] text-foreground/80">
                  <Phrases text={f.text} />
                </p>
                <div className="mt-auto pt-7">
                  <UnderLink to={f.href}>{f.more}</UnderLink>
                </div>
              </Reveal>
            </article>
          ))}
        </div>
      </section>

      {/* 見出しのない、幅いっぱいの写真（アマンの夜景の写真の位置） */}
      <Photo src={P.exterior} className="aspect-[4/3] w-full md:aspect-[21/9]" />

      {/* 5. さらに濃い地の、幅の広い記事（周辺での過ごし方） */}
      {wide && (
        <section className="tone-3 px-4 py-24 md:px-10 md:py-32">
          <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[3fr_2fr] md:items-center md:gap-16">
            <Photo src={pagePhotos[wide] ?? P.spot2} className="aspect-[16/10]" />
            <Reveal className="px-3 text-center md:px-0 md:text-left">
              {/* 小さな分類は、ほかの記事と同じく見出しの上に置く */}
              <Small>{w(lang, 'experience')}</Small>
              <h2 className="mt-3 font-serif text-[22px] tracking-[0.14em] text-balance md:text-3xl">
                <Lines text={b.articles?.[wide]?.title ?? navName(lang, 'b', wide)} />
              </h2>
              <p className="mt-6 text-left text-base leading-[2.1] text-foreground/80">
                <Phrases text={b.articles?.[wide]?.text ?? t.home.cards[wide] ?? t.pages[wide].lead} />
              </p>
              <span aria-hidden="true" className="mx-auto mt-8 block h-px w-full bg-foreground/20 md:mx-0" />
              <UnderLink to={to(lang, wide)} className="mt-8">
                {seeMore(lang, navName(lang, 'b', wide))}
              </UnderLink>
            </Reveal>
          </div>
        </section>
      )}

      {/* 6. アクセス：中央に見出し、行き方の項目と内容、地図、住所、マップへ */}
      <section className="px-6 py-24 text-center md:py-32">
        <div className="mx-auto max-w-3xl">
          <h2 className="font-serif text-[22px] tracking-[0.12em] md:text-3xl">
            <Lines text={lang === 'ja' ? `${t.innName}${w(lang, 'accessTo')}` : `${w(lang, 'accessTo')}${t.innName}`} />
          </h2>
          <dl className="mt-10 space-y-6 text-sm">
            {t.home.location.rows.map((row) => (
              <div key={row.label}>
                <dt className="text-xs tracking-[0.14em] text-muted-foreground">
                  <Phrases text={row.label} />
                </dt>
                <dd className="mt-1.5 tracking-[0.08em]">{row.value}</dd>
              </div>
            ))}
          </dl>
          <iframe
            title={t.access.map}
            src={`https://maps.google.com/maps?q=${encodeURIComponent(t.access.mapQuery)}&z=14&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="mt-12 aspect-[4/3] w-full border md:aspect-[16/9]"
          />
          <p className="mt-6 text-base leading-relaxed">
            <Icon name="mapPin" className="mr-1 inline size-4 -translate-y-px" />
            <Address text={t.access.address} />
          </p>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(t.access.mapQuery)}`}
            target="_blank"
            rel="noreferrer"
            className="mt-7 inline-block border-b border-foreground/70 pb-1 text-[13px] tracking-[0.16em]"
          >
            {w(lang, 'mapLink')}
          </a>
        </div>
      </section>

      {/* 7. 締め：写真 → 見出し → 文 → ご予約はこちら */}
      <section className="px-4 pb-24 md:px-10 md:pb-32">
        <div className="mx-auto max-w-6xl">
          <Photo src={P.bath2 ?? P.spot1} className="aspect-[4/3] md:aspect-[21/9]" />
          <Reveal className="mx-auto max-w-xl px-3 pt-12 text-center">
            <h2 className="font-serif text-[22px] leading-relaxed tracking-[0.16em] md:text-3xl">
              <Lines text={b.closingTitle ?? b.hero} />
            </h2>
            {(b.closingBody ?? [b.closing]).map((x) => (
              <p key={x} className="mt-6 text-left text-base leading-[2.2] text-foreground/80">
                <Phrases text={x} />
              </p>
            ))}
            <UnderLink to={to(lang, 'reserve')} className="mt-9">
              {w(lang, 'bookHereB')}
            </UnderLink>
          </Reveal>
        </div>
      </section>
    </FrameB>
  )
}

/* ================= 各ページ ================= */

function PageShell({ lang, page, image, children }: { lang: LangCode; page: SitePage; image?: string; children: ReactNode }) {
  return (
    <FrameB lang={lang} page={page} title={navName(lang, 'b', page)}>
      <TitleB lang={lang} page={page} image={image ?? pagePhotos[page]} />
      <div className="mx-auto max-w-6xl space-y-20 px-5 py-16 md:space-y-28 md:py-24">{children}</div>
    </FrameB>
  )
}

export function RoomsB({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  const L = t.rooms.labels
  return (
    <PageShell lang={lang} page="rooms">
      {t.rooms.items.map((r, i) => (
        <FeatureB key={r.name} img={roomPhotos[i]} flip={i % 2 === 1}>
          <LabelB label={w(lang, 'room')}>{r.name}</LabelB>
          <p className="mt-6 text-base leading-[2.1] text-muted-foreground">
            <Phrases text={r.text} />
          </p>
          <div className="mt-6">
            <KeyTable
              labelWidth="5rem"
              rows={[
                { label: L.capacity, value: r.capacity },
                { label: L.size, value: r.size },
                { label: L.beds, value: r.beds },
                { label: L.view, value: r.view },
                { label: L.facilities, value: r.facilities.join('・') },
              ]}
            />
          </div>
          <p className="mt-8">
            <CheckB lang={lang} room={r.type} />
          </p>
        </FeatureB>
      ))}
      {t.rooms.amenities.items.length > 0 && (
        <section className="mx-auto max-w-3xl text-center">
          <h2 className="font-serif text-xl tracking-[0.1em] md:text-2xl">
          <Lines text={t.rooms.amenities.heading} />
        </h2>
          <ul className="mt-8 space-y-2 text-base leading-relaxed text-muted-foreground">
            {t.rooms.amenities.items.map((x) => (
              <li key={x}>
                <Lines text={x} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </PageShell>
  )
}

export function CuisineB({ lang }: { lang: LangCode }) {
  const c = contents[lang].cuisine
  // food は土地の魅力の写真（お料理ではない宿がある）ため、お食事には meal1・meal2 を使う
  // ページの上の写真と同じ写真は、下で続けて使わない
  const photos = [P.meal1, P.meal2].filter((x) => x !== pagePhotos.cuisine)
  return (
    <PageShell lang={lang} page="cuisine">
      {c.meals.map((m, i) => (
        <FeatureB key={m.name} img={photos[i]} flip={i % 2 === 1}>
          <LabelB label={m.style || contents[lang].nav.cuisine}>{m.name}</LabelB>
          <p className="mt-6 text-base leading-[2.1] text-muted-foreground">
            <Phrases text={m.text} />
          </p>
          {m.time && (
            <p className="mt-4 text-sm">
              <span className="mr-3 text-xs tracking-[0.14em] text-primary">{lang === 'ja' ? '時間' : 'Time'}</span>
              {m.time}
            </p>
          )}
        </FeatureB>
      ))}
      <section className="mx-auto max-w-3xl text-center">
        {/* お料理の例は、書いてある宿だけ出す */}
        {c.menu.items.length > 0 && (
          <>
            <h2 className="font-serif text-xl tracking-[0.1em] md:text-2xl">
              <Lines text={c.menu.heading} />
            </h2>
            <ul className="mt-8 mb-10 space-y-2 text-base leading-relaxed text-muted-foreground">
              {c.menu.items.map((x) => (
                <li key={x}>
                  <Lines text={x} />
                </li>
              ))}
            </ul>
          </>
        )}
        <p className="text-base leading-relaxed">
          <Phrases text={c.allergy.text} />
        </p>
      </section>
    </PageShell>
  )
}

export function OnsenB({ lang }: { lang: LangCode }) {
  const o = contents[lang].onsen
  if (!o) return null
  const photos = [P.bath1, P.bath2].filter((x): x is string => Boolean(x))
  // ページの上の写真は、お風呂ごとの写真で使わない写真（余りがなければ外観）。同じ写真が上と下で続かないように
  const top = photos.length > o.baths.length ? photos[photos.length - 1] : P.exterior
  return (
    <PageShell lang={lang} page="onsen" image={top}>
      {o.baths.map((b, i) => (
        <FeatureB key={b.name} img={photos[i]} flip={i % 2 === 1}>
          <LabelB label={contents[lang].nav.onsen}>{b.name}</LabelB>
          <p className="mt-6 text-base leading-[2.1] text-muted-foreground">
            <Phrases text={b.text} />
          </p>
          {b.hours && (
            <p className="mt-4 text-sm">
              <span className="mr-3 text-xs tracking-[0.14em] text-primary">{lang === 'ja' ? '入浴時間' : 'Hours'}</span>
              {b.hours}
            </p>
          )}
        </FeatureB>
      ))}
      <section className="mx-auto max-w-3xl">
        <h2 className="text-center font-serif text-xl tracking-[0.1em] md:text-2xl">
          <Lines text={o.spring.heading} />
        </h2>
        <div className="mt-8">
          <KeyTable rows={o.spring.items} />
        </div>
      </section>
    </PageShell>
  )
}

/** 過ごし方：館内で → 周辺で */
export function SightseeingB({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  // 館内の写真は、名前と文の言葉から選ぶ（湯→温泉、食→料理、ラウンジ→館内）
  const facilityPhotos = pointPhotos(t.facilities.items.slice(0, 2).map((x) => ({ title: x.name, body: x.text })))
  const spotPhotos = [P.spot1, P.spot2]
  return (
    <PageShell lang={lang} page="sightseeing">
      {t.facilities.items.slice(0, 2).map((f, i) => (
        <FeatureB key={f.name} img={facilityPhotos[i]} flip={i % 2 === 1}>
          <LabelB label={w(lang, 'facilitiesHead')}>{f.name}</LabelB>
          <p className="mt-6 text-base leading-[2.1] text-muted-foreground">
            <Lines text={f.text} />
          </p>
        </FeatureB>
      ))}
      {t.sightseeing.spots
        .filter((s) => s.text)
        .slice(0, 2)
        .map((s, i) => (
          <FeatureB key={s.name} img={spotPhotos[i]} flip={i % 2 === 1}>
            <LabelB label={[w(lang, 'spotsHead'), s.distance].filter(Boolean).join('・')}>{s.name}</LabelB>
            <p className="mt-6 text-base leading-[2.1] text-muted-foreground">
              <Phrases text={s.text} />
            </p>
          </FeatureB>
        ))}
      <section className="mx-auto max-w-3xl">
        <h2 className="text-center font-serif text-xl tracking-[0.1em] md:text-2xl">{w(lang, 'nearby')}</h2>
        <div className="mt-8">
          <KeyTable labelWidth="14rem" rows={t.sightseeing.spots.map((s) => ({ label: s.name, value: s.distance || s.text }))} />
        </div>
      </section>
      {t.sightseeing.course.steps.length > 0 && (
        <section className="mx-auto max-w-3xl">
          <h2 className="text-center font-serif text-xl tracking-[0.1em] md:text-2xl">
            <Lines text={t.sightseeing.course.heading} />
          </h2>
          <div className="mt-8">
            <KeyTable labelWidth="14rem" rows={t.sightseeing.course.steps.map((s) => ({ label: s.title, value: [s.time, s.text].filter(Boolean).join(lang === 'ja' ? '　' : ' · ') }))} />
          </div>
        </section>
      )}
    </PageShell>
  )
}

export function StoryB({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  // 章の写真は見出しと文の言葉から選ぶ（湯→温泉、食→料理、ふもと→景色）
  const photos = pointPhotos(t.story.chapters.map((c) => ({ title: c.title, body: c.body.join('') })))
  return (
    <PageShell lang={lang} page="story">
      {t.story.chapters.map((c, i) => (
        <FeatureB key={c.title} img={photos[i]} flip={i % 2 === 1}>
          <h2 className="font-serif text-xl leading-relaxed font-medium md:text-2xl">
            <Lines text={c.title} />
          </h2>
          {c.body.map((b) => (
            <p key={b} className="mt-5 text-base leading-loose text-muted-foreground">
              <Phrases text={b} />
            </p>
          ))}
        </FeatureB>
      ))}
    </PageShell>
  )
}

/** アクセス・お問い合わせ：住所と地図 → 行き方 → 駐車場 → ご利用の決まり */
export function AccessB({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  const a = t.access
  return (
    <PageShell lang={lang} page="access">
      <section className="grid gap-10 md:grid-cols-[3fr_2fr] md:gap-16">
        <MapBlock lang={lang} />
        <div>
          <p className="text-xs tracking-[0.2em] text-muted-foreground">{w(lang, 'address')}</p>
          <p className="mt-3 text-base leading-loose">
            <Address text={a.address} />
          </p>
          <div className="mt-8">
            <KeyTable rows={[...a.routes, { label: a.parking.heading, value: a.parking.text }]} labelWidth="6rem" />
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-3xl">
        <h2 className="text-center font-serif text-xl tracking-[0.1em] md:text-2xl">
          <Lines text={t.guide.info.heading} />
        </h2>
        <div className="mt-8">
          <KeyTable rows={t.guide.info.items} />
        </div>
      </section>
    </PageShell>
  )
}

export function ReserveB({ lang }: { lang: LangCode }) {
  return (
    <ReservePage
      lang={lang}
      homePath={to(lang)}
      frame={(children) => (
        <FrameB lang={lang} page="reserve" title={contents[lang].booking.title}>
          {children}
        </FrameB>
      )}
    />
  )
}

export const pagesComponentsB: Partial<Record<SitePage, (props: { lang: LangCode }) => ReactNode>> = {
  rooms: RoomsB,
  cuisine: CuisineB,
  onsen: OnsenB,
  sightseeing: SightseeingB,
  story: StoryB,
  access: AccessB,
}
