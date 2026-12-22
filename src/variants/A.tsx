/**
 * A案（/a）：星のや軽井沢の公式サイトの構造を参考にした案（構造だけ。色・書体・文章・写真は写さない）
 *   スマホのトップの並びを星のや軽井沢にそろえた（Yuto の指示「構成はそっくりあわせて」、2026年12月17日）
 *   ヘッダー：メニュー（画面いっぱい）・印と宿名・言語。タブは置かない
 *   トップ：黒い地に印と宿名 → 大きな写真 → ひとことと短い文 → 3つの特長（写真を送る枠と見出し、濃い地）
 *     → 客室（写真を送る枠・アイコンの行・詳細＋）→ 部屋一覧を見る → 幅いっぱいの写真の入口（ストーリー・食事・温泉・楽しみ）
 *     → 周辺の見どころ → フォトギャラリー（+枚数）→ アクセス → 基本情報（濃い地にアイコン）
 *   スマホの画面下：左にお電話の番号、右に「空室を見る」
 * 中身は C案（/）と同じ src/i18n/。A案だけの言葉は Content の variants.a
 */
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { photos as P } from '../assets/photos'
import { Address, KeyTable, MapBlock } from '../components/SiteFrame'
import { Icon, Phrases, Photo, Reveal, type IconName, Lines, InnName } from '../components/ui'
import { contents, creatorUrl, languages, type LangCode, type SitePage } from '../i18n'
import { ReservePage } from '../ReservePage'
import {
  allPhotos,
  DemoNotice,
  heroA,
  LangLink,
  Lightbox,
  MenuButton,
  MenuSheet,
  MobileBar,
  PhotoSlider,
  navName,
  pagePhotos,
  pagesA,
  pointPhotos,
  roomPhotos,
  usePageSetup,
  variantPath,
  w,
} from './shared'

const to = (lang: LangCode, page?: SitePage | 'reserve', hash?: string) => variantPath(lang, 'a', page, hash)

/* ================= 枠 ================= */

/** 宿名から、丸の中に置く1文字を選ぶ（「民宿」「旅館」などを除いた最初の字。星のやのロゴの印の位置） */
function markChar() {
  if (contents.ja.variants.a.mark) return contents.ja.variants.a.mark
  const name = contents.ja.innName.replace(/民宿|旅館|ペンション|プチホテル|お宿|温泉|の宿|ホテル|山荘|[\s　&＆・「」（）()]/g, '')
  return name.charAt(0) || contents.ja.innName.charAt(0)
}

function InnMark({ className = 'size-9 text-base' }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-full border border-current font-serif tracking-tighter ${className}`}>
      {markChar()}
    </span>
  )
}

function FrameA({ lang, page, title, children }: { lang: LangCode; page?: SitePage | 'reserve'; title?: string; children: ReactNode }) {
  usePageSetup(lang)
  const t = contents[lang]
  const [menu, setMenu] = useState(false)
  const other = languages.find((l) => l.code !== lang)
  return (
    <div className={page === 'reserve' ? '' : 'pb-20 md:pb-0'}>
      <title>{`${title ? `${title}｜` : ''}${t.innName}（A案）`}</title>
      <meta name="description" content={t.meta.description} />
      <DemoNotice lang={lang} />
      {/* ヘッダー：左にメニュー、その右に印と宿名、右端に言語（星のやのスマホのヘッダーの並び） */}
      <header className="sticky top-0 z-40 bg-background/97 shadow-[0_1px_0_var(--color-border)] backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-1 px-1 md:h-18 md:px-6">
          <MenuButton lang={lang} onClick={() => setMenu(true)} />
          <Link to={to(lang)} className="flex min-w-0 items-center gap-2.5">
            <InnMark className="size-8 text-[15px]" />
            <span className={`truncate font-serif md:text-lg md:tracking-[0.14em] ${t.innName.length >= 12 ? 'text-[13px] tracking-[0.04em]' : t.innName.length >= 10 ? 'text-[14px] tracking-[0.08em]' : 'text-[15px] tracking-[0.14em]'}`}>{t.innName}</span>
          </Link>
          <div className="ml-auto flex shrink-0 items-center gap-2 pr-2">
            <LangLink lang={lang} v="a" page={page} short className="inline-flex h-10 items-center gap-1.5 px-1 text-xs tracking-[0.1em]" />
            <Link
              to={to(lang, 'reserve')}
              className="hidden h-10 items-center gap-1.5 rounded-sm bg-accent px-6 text-sm font-bold text-accent-foreground transition hover:brightness-110 md:inline-flex"
            >
              <Icon name="search" className="size-4" />
              {t.ui.reserveCta}
            </Link>
          </div>
        </div>
      </header>
      <MenuSheet
        lang={lang}
        open={menu}
        onClose={() => setMenu(false)}
        links={[{ to: to(lang), label: w(lang, 'home') }, ...pagesA.map((p) => ({ to: to(lang, p), label: navName(lang, 'a', p) }))]}
        reserveTo={to(lang, 'reserve')}
        langTo={other ? variantPath(other.code, 'a', page) : undefined}
      />

      <main id="main">{children}</main>

      <footer className="on-dark bg-ink px-5 pt-14 pb-10 text-center text-ink-foreground">
        <div className="mx-auto max-w-6xl">
          <InnMark className="mx-auto size-12 text-xl" />
          <p className="mt-4 font-serif text-lg tracking-[0.16em]"><InnName name={t.innName} /></p>
          <p className="mt-4 text-sm leading-relaxed text-ink-foreground/70">
            <Address text={t.access.address} />
          </p>
          <p className="mt-1 text-xs text-ink-foreground/70">{lang === 'ja' ? 'お電話' : 'TEL'} {t.reserve.phone}</p>
          <ul className="mx-auto mt-10 grid max-w-sm grid-cols-2 border-t border-ink-foreground/15 text-left text-xs md:max-w-3xl md:grid-cols-4">
            {pagesA.map((p) => (
              <li key={p} className="border-b border-ink-foreground/15">
                <Link to={to(lang, p)} className="flex h-12 items-center justify-between px-2 text-ink-foreground/80 hover:text-ink-foreground">
                  {navName(lang, 'a', p)}
                  <Icon name="chevronRight" className="size-3.5 opacity-50" />
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-col gap-2 text-xs text-ink-foreground/60 sm:flex-row sm:justify-between">
            <a href={creatorUrl} className="underline underline-offset-2 hover:text-ink-foreground">
              {t.footer.credit}
            </a>
            <p>© 2026 {t.innName}</p>
          </div>
        </div>
      </footer>

      {page !== 'reserve' && <MobileBar lang={lang} v="a" />}
    </div>
  )
}

/** ページ名とひとことの副題（写真の帯は置かない） */
function TitleA({ lang, page }: { lang: LangCode; page: SitePage }) {
  // 基本情報（A案だけの名前）は、名前に合う説明にする
  const lead = page === 'guide' ? w(lang, 'guideLeadA') : contents[lang].pages[page].lead
  return (
    <section className="px-5 pt-14 pb-10 md:pt-24 md:pb-16">
      <div className="mx-auto max-w-5xl text-center">
        <span aria-hidden="true" className="hero-in mx-auto block h-9 w-px bg-primary/50 [--d:0ms]" />
        <h1 className="hero-in mt-5 font-serif text-[26px] tracking-[0.2em] [--d:150ms] md:text-4xl"><Lines text={navName(lang, 'a', page)} /></h1>
        {lead && (
          <p className="mx-auto mt-6 max-w-2xl text-base leading-loose text-muted-foreground">
            <Lines text={lead} />
          </p>
        )}
      </div>
    </section>
  )
}

/** 区切りの見出し：上に細い縦の線（宿の印はヘッダー・フッターだけに出す）、明朝の見出し、短い説明（星のやの「客室」などの見出しの形） */
function HeadA({ title, sub, id, dark }: { title: string; sub?: string; id?: string; dark?: boolean }) {
  return (
    <div id={id} className="scroll-mt-32 text-center">
      <span aria-hidden="true" className={`mx-auto mb-5 block h-8 w-px ${dark ? 'bg-ink-foreground/50' : 'bg-primary/50'}`} />
      <h2 className="font-serif text-[22px] tracking-[0.18em] md:text-3xl">
        <Lines text={title} />
      </h2>
      {sub && (
        <p className={`mx-auto mt-5 max-w-2xl text-base leading-loose ${dark ? 'text-ink-foreground/80' : 'text-muted-foreground'}`}>
          <Lines text={sub} />
        </p>
      )}
    </div>
  )
}

/** 枠線のボタン（「部屋一覧を見る」など）。幅は客室のカードのボタンとそろえる（max-w-md） */
function BoxLink({ to: href, children, dark, className = 'mx-auto' }: { to: string; children: ReactNode; dark?: boolean; className?: string }) {
  return (
    <Link
      to={href}
      className={`${className} flex h-12 w-full max-w-md items-center justify-center gap-2 border text-sm tracking-[0.14em] transition ${
        dark ? 'border-ink-foreground/50 hover:bg-ink-foreground hover:text-ink' : 'border-foreground/40 hover:bg-foreground hover:text-background'
      }`}
    >
      {children}
      <Icon name="chevronRight" className="size-3.5" />
    </Link>
  )
}

/** 基本情報の項目に合わせたアイコン */
function infoIcon(label: string): IconName {
  if (/客室数|^rooms$/i.test(label)) return 'bed'
  if (/チェックイン|check-in/i.test(label)) return 'door'
  if (/チェックアウト|check-out/i.test(label)) return 'clock'
  if (/食事|meal|dinner|breakfast/i.test(label)) return 'utensils'
  if (/支払|payment|card/i.test(label)) return 'card'
  if (/車|駐車|park|car|winter|冬/i.test(label)) return 'car'
  if (/風呂|温泉|bath|spring/i.test(label)) return 'bath'
  return 'info'
}

/* ================= トップ ================= */

export function HomeA({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  const a = t.variants.a
  const [open, setOpen] = useState<number | null>(null)
  // 幅いっぱいの写真の入口は、星のやの並び（ストーリー・食事・温泉・スパ・四季）にそろえる
  const features = (['story', 'cuisine', 'onsen', 'sightseeing'] as const).filter((p) => pagesA.includes(p))
  const ptPhotos = pointPhotos(a.points)
  const secondPhotos = (() => {
    const used = new Set<string | undefined>([...ptPhotos, heroA])
    const pool = [P.room2, P.meal2, P.bath2, P.lounge, P.room1, P.meal1, P.spot1, P.exterior, P.food]
    // 見出しの種類に近い写真を先に（お風呂ならお風呂、お食事ならお食事）
    return ptPhotos.map((first) => {
      const near = first === P.bath1 || first === P.bath2 ? [P.bath2, P.bath1] : first === P.meal1 || first === P.meal2 ? [P.meal2] : first === P.room1 ? [P.room2] : [P.exterior]
      const pick = [...near, ...pool].find((x) => x && !used.has(x))
      used.add(pick)
      return pick
    })
  })()
  const gallery = allPhotos.slice(0, 5)

  return (
    <FrameA lang={lang}>
      {/* 1. 黒い地に印と宿名 → 大きな写真 → ひとことと短い文（星のやのトップの始まり） */}
      <section className="on-dark bg-ink text-ink-foreground">
        <div className="px-5 pt-12 pb-10 text-center md:pt-20">
          <InnMark className="hero-in mx-auto size-14 text-2xl [--d:100ms]" />
          <p className="hero-in mt-5 font-serif text-xl tracking-[0.3em] [--d:350ms] md:text-3xl"><InnName name={t.innName} /></p>
          <p className="hero-in mt-2 font-display text-xs tracking-[0.3em] text-ink-foreground/60 uppercase [--d:500ms]">{t.area}</p>
        </div>
        <div className="relative h-[62svh] min-h-[22rem] overflow-hidden md:h-[80svh]">
          <img src={heroA} alt="" fetchPriority="high" className="slow-zoom absolute inset-0 size-full object-cover" />
          <button
            type="button"
            onClick={() => setOpen(0)}
            aria-label={w(lang, 'gallery')}
            className="absolute right-3 bottom-3 flex size-10 items-center justify-center rounded-full bg-ink/45 text-ink-foreground backdrop-blur-sm"
          >
            <Icon name="expand" className="size-4" />
          </button>
        </div>
        <div className="px-6 pt-16 pb-20 text-center md:pt-24 md:pb-28">
          <h1 className="font-serif text-[min(1.6rem,6vw)] leading-[1.9] tracking-[0.16em] md:text-4xl">
            {a.hero.map((line, i) => (
              <span key={line} className={`hero-in block ${lang === 'ja' ? 'whitespace-nowrap' : ''}`} style={{ ['--d' as string]: `${600 + i * 350}ms` }}>
                {line}
              </span>
            ))}
          </h1>
          <Reveal>
            <p className="mx-auto mt-9 max-w-xl text-base leading-[2.2] text-ink-foreground/80">
              <Lines text={a.concept} />
            </p>
          </Reveal>
        </div>
      </section>
      {open !== null && <Lightbox lang={lang} images={allPhotos} start={open} onClose={() => setOpen(null)} />}

      {/* 2. 宿の3つの特長：写真を横に送る枠と、中央に見出し（濃い地に淡い光） */}
      <section className="on-dark glow-deep px-5 pt-6 pb-24 text-ink-foreground md:py-28">
        <ol className="mx-auto grid max-w-6xl gap-20 md:grid-cols-3 md:gap-10">
          {a.points.map((pt, i) => {
            const first = ptPhotos[i]
            // 2枚目は、ほかの特長やトップの写真と重ならない写真から順に選ぶ
            const second = secondPhotos[i]
            const imgs = [first, second].filter((x): x is string => Boolean(x))
            return (
              <li key={pt.title}>
                <Reveal>
                  <PhotoSlider images={imgs} className="-mx-5 aspect-[4/3] md:mx-0 md:aspect-[4/5]" dotsClassName="text-ink-foreground" />
                  {/* 星のやの特長は見出しだけ（説明の文は置かない） */}
                  <h2 className="mt-7 text-center font-serif text-xl leading-relaxed tracking-[0.14em] md:text-[22px]">
                    <Lines text={pt.title} />
                  </h2>
                </Reveal>
              </li>
            )
          })}
        </ol>
      </section>

      {/* 3. 客室：写真を送る枠・名前・アイコンの行・1行の説明・「詳細 ＋」→ 部屋一覧を見る */}
      <section className="px-5 py-24 md:py-32">
        <div className="mx-auto max-w-6xl">
          <HeadA title={t.nav.rooms} />
          {a.roomsCatch && (
            <p className="mt-6 text-center font-serif text-[17px] leading-[2] tracking-[0.1em] md:text-xl">
              <Lines text={a.roomsCatch} />
            </p>
          )}
          <p className="mx-auto mt-4 max-w-2xl text-center text-base leading-loose text-muted-foreground">
            <Lines text={a.roomsLead ?? t.pages.rooms.lead} />
          </p>
          <ul className={`mt-14 grid gap-16 md:gap-10 ${t.rooms.items.length > 2 ? 'md:grid-cols-3' : t.rooms.items.length === 2 ? 'md:grid-cols-2' : 'mx-auto max-w-md'}`}>
            {t.rooms.items.slice(0, 3).map((r, i) => (
              <li key={r.name}>
                <RoomCardA lang={lang} index={i} />
              </li>
            ))}
          </ul>
          <div className="mt-14">
            <BoxLink to={to(lang, 'rooms')}>{w(lang, t.rooms.items.length > 1 ? 'roomsAll' : 'roomsOne')}</BoxLink>
          </div>
        </div>
      </section>

      {/* 4. 特集への入口：画面の幅いっぱいの写真を縦に重ね、中央に名前（ストーリー・食事・温泉・楽しみ） */}
      {features.length > 0 && (
        <section>
          <ul>
            {features.map((p) => (
              <li key={p}>
                <Link to={to(lang, p)} className="group block">
                  <Photo src={pagePhotos[p] ?? P.hero} className="h-[58vw] max-h-[32rem] min-h-56" imgClassName="transition duration-1000 group-hover:scale-105">
                    <span className="absolute inset-0 bg-ink/35 transition group-hover:bg-ink/45" />
                    <span className="on-dark absolute inset-0 flex flex-col items-center justify-center text-ink-foreground">
                      <span className="font-serif text-2xl tracking-[0.3em] md:text-3xl">{navName(lang, 'a', p)}</span>
                      <span aria-hidden="true" className="mt-4 block h-px w-8 bg-ink-foreground/70 transition-all duration-500 group-hover:w-14" />
                    </span>
                  </Photo>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 5. 周辺の見どころ：番号つきの印と名前・距離 */}
      {t.sightseeing.spots.length > 0 && (
        <section className="px-5 py-24 md:py-32">
          <div className="mx-auto max-w-4xl">
            <HeadA title={pagesA.includes('sightseeing') ? navName(lang, 'a', 'sightseeing') : w(lang, 'nearby')} />
            <ol className="mt-12 grid gap-3 sm:grid-cols-2">
              {t.sightseeing.spots.slice(0, 6).map((s, i) => (
                <li key={s.name} className="flex items-center gap-4 bg-secondary/60 px-4 py-4">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary font-display text-sm text-primary-foreground">{i + 1}</span>
                  <span className="min-w-0">
                    <span className="block font-serif text-[15px] tracking-[0.06em]">
                      <Phrases text={s.name} />
                    </span>
                    {s.distance && <span className="mt-0.5 block text-xs text-muted-foreground">{s.distance}</span>}
                  </span>
                </li>
              ))}
            </ol>
            {pagesA.includes('sightseeing') && (
              <div className="mt-12">
                <BoxLink to={to(lang, 'sightseeing')}>{w(lang, 'sightseeingMoreA')}</BoxLink>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 6. フォトギャラリー：大小の写真を組み、最後の写真に残りの枚数 */}
      <section className="px-5 pb-24 md:pb-32">
        <div className="mx-auto max-w-5xl">
          <HeadA title={w(lang, 'gallery')} />
          <div className="mt-12 grid grid-cols-2 gap-1.5 md:grid-cols-4">
            {gallery.map((src, i) => (
              <button
                type="button"
                key={src}
                onClick={() => setOpen(i)}
                aria-label={`${w(lang, 'photos')} ${i + 1}`}
                className={`group relative overflow-hidden ${i === 0 ? 'col-span-2 row-span-2 aspect-square md:aspect-auto' : 'aspect-square'}`}
              >
                <img src={src} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-105" />
                {i === gallery.length - 1 && allPhotos.length > gallery.length && (
                  <span className="absolute inset-0 flex items-center justify-center bg-ink/55 font-display text-2xl tracking-[0.1em] text-ink-foreground">
                    +{allPhotos.length - gallery.length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 7. アクセス：地図・宿名・住所・主な行き方 → 詳細 */}
      <section className="border-t px-5 py-24 md:py-32">
        <div className="mx-auto max-w-5xl">
          <HeadA title={navName(lang, 'a', 'access')} />
          <div className="mt-12 grid gap-10 md:grid-cols-2 md:gap-14">
            <MapBlock lang={lang} className="aspect-[4/3]" />
            <div className="min-w-0 text-center md:text-left">
              <p className="font-serif text-lg tracking-[0.12em]"><InnName name={t.innName} /></p>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                <Icon name="mapPin" className="mr-1.5 inline size-4 -translate-y-px text-primary" />
                <Address text={t.access.address} />
              </p>
              <div className="mt-10">
                <BoxLink to={to(lang, 'access')} className="mx-auto md:mx-0">{w(lang, 'accessMoreA')}</BoxLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. 基本情報：濃い地に、アイコンと項目の2列 */}
      <section className="on-dark glow-deep px-5 py-24 text-ink-foreground md:py-32">
        <div className="mx-auto max-w-4xl">
          <HeadA title={w(lang, 'basicInfo')} dark />
          <dl className="mt-12 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3">
            {(a.info ?? [...t.guide.info.items, { label: t.access.parking.heading, value: t.access.parking.text }]).map((it) => (
              <div key={it.label} className="text-center">
                <Icon name={infoIcon(it.label)} className="mx-auto size-7 text-ink-foreground/85" />
                <dt className="mt-3 text-xs tracking-[0.14em] text-ink-foreground/70">{it.label}</dt>
                <dd className="mt-1.5 text-base leading-relaxed">
                  <Lines text={it.value} />
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-14">
            <BoxLink to={to(lang, 'guide')} dark>
              {w(lang, 'guideMoreA')}
            </BoxLink>
          </div>
        </div>
      </section>
    </FrameA>
  )
}

/** 客室のカード：写真を送る枠・名前・アイコンの行（定員・広さ・寝具）・1行の説明・「詳細 ＋」で設備と予約 */
function RoomCardA({ lang, index }: { lang: LangCode; index: number }) {
  const t = contents[lang]
  const r = t.rooms.items[index]!
  const L = t.rooms.labels
  const [open, setOpen] = useState(false)
  const img = roomPhotos[index]
  const imgs = [img, roomPhotos[(index + 1) % roomPhotos.length]].filter((x, n, arr): x is string => Boolean(x) && arr.indexOf(x) === n)
  const icons = [
    { icon: 'users' as const, label: L.capacity, value: r.capacity },
    { icon: 'area' as const, label: L.size, value: r.size },
    { icon: 'bed' as const, label: L.beds, value: r.beds },
  ].filter((x) => x.value)
  return (
    <article>
      {imgs.length > 0 && <PhotoSlider images={imgs} className="-mx-5 aspect-[4/3] md:mx-0" dotsClassName="text-foreground" />}
      <h3 className="mt-5 text-center font-serif text-xl tracking-[0.12em]">
        <Lines text={r.name} />
      </h3>
      {icons.length > 0 && (
        <ul className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
          {icons.map((x) => (
            <li key={x.label} className="flex items-center gap-1.5">
              <Icon name={x.icon} className="size-4 text-foreground/70" />
              <span className="sr-only">{x.label}</span>
              {x.value}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-center text-base leading-relaxed text-muted-foreground">
        <Lines text={(t.rooms.items.length === 1 && t.variants.a.roomText) || r.text} />
      </p>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="mt-6 flex h-12 w-full items-center justify-center gap-2 border border-foreground/30 text-sm tracking-[0.14em] transition hover:bg-secondary"
      >
        {w(lang, 'details')}
        <Icon name={open ? 'minus' : 'plus'} className="size-4" />
      </button>
      {open && (
        <div className="border-x border-b border-foreground/30 px-5 pt-5 pb-6">
          <KeyTable
            labelWidth="5rem"
            rows={[
              { label: L.beds, value: r.beds },
              { label: L.view, value: r.view },
              { label: lang === 'ja' ? '設備・アメニティ' : 'Amenities', value: r.facilities.join('・') },
              { label: lang === 'ja' ? 'その他' : 'Notes', value: t.rooms.amenities.items.map((x) => `${x}${lang === 'ja' ? '。' : '.'}`).join(' ') },
            ].filter((x) => x.value)}
          />
        </div>
      )}
      <Link
        to={`${to(lang, 'reserve')}?room=${r.type}`}
        className="mt-3 flex h-12 items-center justify-center gap-2 rounded-sm bg-accent text-sm font-bold tracking-[0.1em] text-accent-foreground transition hover:brightness-110"
      >
        {w(lang, 'roomBook')}
        <Icon name="chevronRight" className="size-4" />
      </Link>
    </article>
  )
}

/* ================= 各ページ ================= */

function PageShell({ lang, page, children }: { lang: LangCode; page: SitePage; children: ReactNode }) {
  return (
    <FrameA lang={lang} page={page} title={navName(lang, 'a', page)}>
      <TitleA lang={lang} page={page} />
      <div className="mx-auto max-w-5xl space-y-20 px-5 pb-20 md:space-y-28 md:pb-28">{children}</div>
    </FrameA>
  )
}

function Section({ title, children, id }: { title: string; children: ReactNode; id?: string }) {
  return (
    <section>
      <HeadA title={title} id={id} />
      <div className="mt-10">{children}</div>
    </section>
  )
}

export function RoomsA({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  return (
    <PageShell lang={lang} page="rooms">
      <ul className={`grid gap-14 md:gap-8 ${t.rooms.items.length > 2 ? 'md:grid-cols-3' : t.rooms.items.length === 2 ? 'md:grid-cols-2' : 'mx-auto max-w-md'}`}>
        {t.rooms.items.map((r, i) => (
          <li key={r.name}>
            <RoomCardA lang={lang} index={i} />
          </li>
        ))}
      </ul>
      {t.rooms.amenities.items.length > 0 && (
        <Section title={t.rooms.amenities.heading}>
          <ul className="mx-auto grid w-fit max-w-full gap-x-12 gap-y-3 text-sm sm:grid-cols-2">
            {t.rooms.amenities.items.map((x) => (
              <li key={x} className="flex gap-2">
                <Icon name="check" className="mt-0.5 size-4 shrink-0 text-primary" />
                <Phrases text={x} />
              </li>
            ))}
          </ul>
        </Section>
      )}
      {t.facilities.items.length > 0 && (
        <Section title={t.nav.facilities}>
          <KeyTable labelWidth="12rem" rows={t.facilities.items.map((f) => ({ label: f.name, value: [f.text, f.hours].filter(Boolean).join(' ') }))} />
        </Section>
      )}
    </PageShell>
  )
}

export function CuisineA({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  const c = t.cuisine
  const photos = [P.meal1, P.meal2]
  return (
    <PageShell lang={lang} page="cuisine">
      {c.meals.map((m, i) => (
        <section key={m.name} className="grid gap-8 md:grid-cols-2 md:gap-12">
          {photos[i] && <Photo src={photos[i]} className="-mx-5 aspect-[4/3] md:mx-0" />}
          <div className={photos[i] ? '' : 'md:col-span-2'}>
            <h2 className="font-serif text-xl tracking-[0.1em] md:text-2xl">{m.name}</h2>
            <p className="mt-4 text-base leading-loose text-muted-foreground">
              <Phrases text={m.text} />
            </p>
            <div className="mt-6">
              <KeyTable
                labelWidth="6rem"
                rows={[
                  { label: lang === 'ja' ? '場所' : 'Where', value: m.style },
                  { label: lang === 'ja' ? '時間' : 'Time', value: m.time },
                ]}
              />
            </div>
          </div>
        </section>
      ))}
      {/* お料理の例は、書いてある宿だけ出す */}
      {c.menu.items.length > 0 && (
      <Section title={c.menu.heading}>
        {/* 見出しが中央なので、一覧のかたまりも中央に置く（パソコンで左に寄らないように） */}
        <ul className="mx-auto w-fit max-w-full space-y-3 text-base leading-relaxed">
          {c.menu.items.map((x) => (
            <li key={x} className="flex gap-2">
              <Icon name="check" className="mt-0.5 size-4 shrink-0 text-primary" />
              <Phrases text={x} />
            </li>
          ))}
        </ul>
        {c.menu.note && <p className="mt-4 text-center text-xs text-muted-foreground">{c.menu.note}</p>}
      </Section>
      )}
      <Section title={c.allergy.heading}>
        <p className="text-center text-base leading-loose">
          <Phrases text={c.allergy.text} />
        </p>
      </Section>
    </PageShell>
  )
}

export function OnsenA({ lang }: { lang: LangCode }) {
  const o = contents[lang].onsen
  if (!o) return null
  const photos = [P.bath1, P.bath2]
  return (
    <PageShell lang={lang} page="onsen">
      {o.baths.map((b, i) => (
        <section key={b.name} className="grid gap-8 md:grid-cols-2 md:gap-12">
          {photos[i] && <Photo src={photos[i]} className="-mx-5 aspect-[4/3] md:mx-0" />}
          <div className={photos[i] ? '' : 'md:col-span-2'}>
            <h2 className="font-serif text-xl tracking-[0.1em] md:text-2xl">{b.name}</h2>
            <p className="mt-4 text-base leading-loose text-muted-foreground">
              <Phrases text={b.text} />
            </p>
            {b.hours && (
              <p className="mt-4 text-sm">
                <span className="mr-3 text-xs font-medium tracking-[0.1em] text-primary">{lang === 'ja' ? '入浴時間' : 'Hours'}</span>
                {b.hours}
              </p>
            )}
          </div>
        </section>
      ))}
      <Section title={o.spring.heading}>
        <KeyTable rows={o.spring.items} />
        {o.spring.note && <p className="mt-4 text-xs text-muted-foreground">{o.spring.note}</p>}
      </Section>
      {o.rules.items.length > 0 && (
        <Section title={o.rules.heading}>
          <ul className="mx-auto w-fit max-w-full space-y-2 text-base leading-relaxed">
            {o.rules.items.map((x) => (
              <li key={x} className="flex gap-1">
                <span aria-hidden="true">・</span>
                <span>
                  <Phrases text={x} />
                </span>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </PageShell>
  )
}

export function StoryA({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  // 章の写真は見出しと文の言葉から選ぶ（湯→温泉、食→料理、ふもと→景色）
  const photos = pointPhotos(t.story.chapters.map((c) => ({ title: c.title, body: c.body.join('') })))
  return (
    <PageShell lang={lang} page="story">
      {t.story.chapters.map((c, i) => (
        <Reveal key={c.title}>
          <section className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
            {photos[i] && <Photo src={photos[i]} className={`-mx-5 aspect-[4/3] md:mx-0 ${i % 2 ? 'md:order-2' : ''}`} />}
            <div>
              <h2 className="font-serif text-xl leading-relaxed tracking-[0.1em] md:text-2xl">
                <Lines text={c.title} />
              </h2>
              {c.body.map((b) => (
                <p key={b} className="mt-4 text-base leading-loose text-muted-foreground">
                  <Phrases text={b} />
                </p>
              ))}
            </div>
          </section>
        </Reveal>
      ))}
    </PageShell>
  )
}

/** 楽しみ：件数と、1件ごとに距離のラベル・名前・1行の説明 */
export function SightseeingA({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  const s = t.sightseeing
  return (
    <PageShell lang={lang} page="sightseeing">
      <section>
        <p className="text-sm text-muted-foreground">{lang === 'ja' ? `${s.spots.length}件` : `${s.spots.length} places`}</p>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {s.spots.map((x) => (
            <li key={x.name} className="border p-5">
              {x.distance && <span className="inline-block bg-secondary px-2 py-0.5 text-xs">{x.distance}</span>}
              <h2 className="mt-3 font-serif text-lg font-medium">
                <Lines text={x.name} />
              </h2>
              {x.text && (
                <p className="mt-2 text-base leading-relaxed text-muted-foreground">
                  <Phrases text={x.text} />
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>
      {s.course.steps.length > 0 && (
        <Section title={s.course.heading}>
          <KeyTable labelWidth="8rem" rows={s.course.steps.map((x) => ({ label: x.time, value: [x.title, x.text].filter(Boolean).join('　') }))} />
        </Section>
      )}
    </PageShell>
  )
}

export function AccessA({ lang }: { lang: LangCode }) {
  const a = contents[lang].access
  return (
    <PageShell lang={lang} page="access">
      <section>
        <p className="text-center text-base leading-loose">
          <Address text={a.address} />
        </p>
        <div className="mt-6">
          <MapBlock lang={lang} className="aspect-[16/10] md:aspect-[21/9]" />
        </div>
      </section>
      <Section title={lang === 'ja' ? '交通手段' : 'Getting here'}>
        <KeyTable rows={a.routes} labelWidth="7rem" />
      </Section>
      <Section title={a.parking.heading}>
        <p className="text-center text-base leading-loose">
          <Phrases text={a.parking.text} />
        </p>
      </Section>
      {a.shuttle.text && (
        <Section title={a.shuttle.heading}>
          <p className="text-center text-base leading-loose">
            <Phrases text={a.shuttle.text} />
          </p>
        </Section>
      )}
    </PageShell>
  )
}

/** 基本情報：ご利用案内の表 → 知っておいていただきたいこと → キャンセル → よくある質問 */
export function GuideA({ lang }: { lang: LangCode }) {
  const g = contents[lang].guide
  const faq = contents[lang].faq
  return (
    <PageShell lang={lang} page="guide">
      <section>
        <KeyTable rows={g.info.items} />
      </section>
      {g.before.length > 0 && (
        <Section title={contents[lang].pages.guide.title}>
          <dl className="divide-y border-y">
            {g.before.map((b) => (
              <div key={b.title} className="py-4">
                <dt className="font-medium">
                  <Phrases text={b.title} />
                </dt>
                <dd className="mt-1 text-base leading-relaxed text-muted-foreground">
                  <Phrases text={b.text} />
                </dd>
              </div>
            ))}
          </dl>
        </Section>
      )}
      {g.cancel.items.length > 0 && (
        <Section title={g.cancel.heading}>
          <KeyTable rows={g.cancel.items} />
          {g.cancel.note && <p className="mt-3 text-xs text-muted-foreground">{g.cancel.note}</p>}
        </Section>
      )}
      {faq.groups.length > 0 && (
        <Section title={contents[lang].nav.faq}>
          <div className="divide-y border-y">
            {faq.groups.flatMap((gr) => gr.items).map((x) => (
              <details key={x.q} className="group py-1">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium">
                  <Phrases text={x.q} />
                  <Icon name="chevronDown" className="size-4 shrink-0 transition group-open:rotate-180" />
                </summary>
                <p className="pb-4 text-base leading-relaxed text-muted-foreground">
                  <Phrases text={x.a} />
                </p>
              </details>
            ))}
          </div>
        </Section>
      )}
    </PageShell>
  )
}

export function ReserveA({ lang }: { lang: LangCode }) {
  return (
    <ReservePage
      lang={lang}
      homePath={to(lang)}
      frame={(children) => (
        <FrameA lang={lang} page="reserve" title={contents[lang].booking.title}>
          {children}
        </FrameA>
      )}
    />
  )
}

export const pagesComponentsA: Partial<Record<SitePage, (props: { lang: LangCode }) => ReactNode>> = {
  rooms: RoomsA,
  cuisine: CuisineA,
  onsen: OnsenA,
  story: StoryA,
  sightseeing: SightseeingA,
  access: AccessA,
  guide: GuideA,
}
