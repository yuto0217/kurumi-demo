/**
 * トップページ（里山十帖のトップの構成を参考にした。マ・メゾンC案、2026年12月15日）
 *   スマホのトップの並びを里山十帖にそろえた（Yuto の指示「構成はそっくりあわせて」、2026年12月17日）
 *   画面いっぱいの写真（切り替わる・文字なし。ヘッダーを重ねる）→ 濃い灰色の地のごあいさつ
 *   → 画面の幅いっぱいの写真のカード（ページの名前・短い説明・くわしく見る。英語の見出しは出さない）→ 宿の場所 → よくある質問への入口
 * 大きな写真には空室検索の入力欄を置かない（予約はヘッダーとスマホの画面下のボタン）
 */
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { photos as P } from '../assets/photos'
import { Address, HeadC, MapBlock, MobileBreaks, More, SiteFrame } from '../components/SiteFrame'
import { orderC } from '../variants/shared'
import { Icon, Phrases, Photo, Reveal } from '../components/ui'
import { contents, pagePath, sitePages, type LangCode, type SitePage } from '../i18n'

/** 大きな写真（6秒ごとに切り替わる）。外観 → 館内 → 景色 */
const slides = [P.hero, P.lounge, P.spot2]

/** カードの写真（ページごと）。書いていないページのカードは写真なし */
const cardPhotos: Partial<Record<SitePage, string>> = {
  cuisine: P.meal1,
  rooms: P.room1,
  plans: P.hero,
  facilities: P.lounge,
  onsen: P.bath1,
  sightseeing: P.spot1,
  guide: P.exterior,
  access: P.spot2,
  story: P.food,
  news: P.exterior,
}

export function HomePage({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  const [slide, setSlide] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => setSlide((s) => (s + 1) % slides.length), 6000)
    return () => window.clearInterval(id)
  }, [])

  // カードは、短い説明（home.cards）を書いたページだけ。並びはタブの順 → 物語・日々の便り
  const cards = orderC.filter((p) => t.home.cards[p])
  const m = t.home.message

  return (
    <SiteFrame lang={lang} page="home" title={t.meta.title} description={t.meta.description}>
      {/* 1. 画面いっぱいの写真（切り替わる。文字は載せない）。ヘッダーは写真の上に重なる */}
      <section className="relative isolate">
        <h1 className="sr-only">
          {t.innName} {t.home.title.join('')}
        </h1>
        <div className="relative h-[calc(100svh-3.25rem)] min-h-[30rem] overflow-hidden md:h-[calc(100svh-2.5rem)]">
          {slides.map((src, i) => (
            <img
              key={src}
              src={src}
              alt=""
              fetchPriority={i === 0 ? 'high' : undefined}
              className={`absolute inset-0 size-full object-cover transition-opacity duration-[1800ms] ${i === slide ? 'slow-zoom opacity-100' : 'opacity-0'}`}
            />
          ))}
          <div className="absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-ink/40 to-transparent" />
          <ol aria-hidden="true" className="absolute right-5 bottom-6 flex gap-1.5">
            {slides.map((src, i) => (
              <li key={src} className="relative h-px w-7 overflow-hidden bg-ink-foreground/40 md:w-10">
                {i === slide && <span key={slide} className="slide-progress absolute inset-0 bg-ink-foreground" />}
                {i < slide && <span className="absolute inset-0 bg-ink-foreground" />}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 2. 宿の方からのごあいさつ（里山十帖の、濃い灰色の地に白い文字の言葉と署名） */}
      <section className="on-dark bg-[oklch(0.3_0.006_160)] px-7 py-24 text-ink-foreground md:py-32">
        <Reveal className="mx-auto max-w-2xl">
          {/* 里山十帖のごあいさつには見出しがない。手紙の書き出しとして、少し大きな明朝で始める */}
          <p className="font-serif text-[18px] leading-[2] tracking-[0.08em] md:text-2xl">
            <MobileBreaks text={m.heading} />
          </p>
          {m.body.map((b) => (
            <p key={b} className="mt-6 text-sm leading-[2.2] text-ink-foreground/75">
              <Phrases text={b} />
            </p>
          ))}
          {m.signature && <p className="mt-10 text-right font-serif text-sm tracking-[0.1em]">{m.signature}</p>}
        </Reveal>
      </section>

      {/* 3. 画面の幅いっぱいの写真のカード（里山十帖の Dining・Guest Rooms…の並び）。写真に薄い影、左に名前・短い文・くわしく見る */}
      <section>
        {cards.map((p) => {
          const img = cardPhotos[p] ?? P.hero
          return (
            <Link key={p} to={pagePath(lang, p)} className="group block">
              <Photo src={img} className="aspect-[4/5] max-h-[44rem] w-full md:aspect-[21/9]" imgClassName="transition duration-1000 group-hover:scale-105">
                <span className="absolute inset-0 bg-linear-to-t from-ink/80 via-ink/35 to-ink/10" />
                <span className="on-dark absolute inset-x-0 bottom-0 block px-7 pb-10 text-ink-foreground md:px-16 md:pb-16">
                  <span className="block font-serif text-[30px] tracking-[0.16em] md:text-5xl">{t.pages[p].title}</span>
                  <span className="mt-4 block max-w-xl text-[13px] leading-[2] text-ink-foreground/85 md:text-base">
                    <Phrases text={t.variants.c?.cards?.[p] ?? t.home.cards[p]!} />
                  </span>
                  <span className="mt-6 inline-flex items-center gap-2 text-sm tracking-[0.14em]">
                    <Icon name="chevronRight" className="size-4" />
                    {t.ui.more}
                  </span>
                </span>
              </Photo>
            </Link>
          )
        })}
      </section>

      {/* 4. 宿の場所（里山十帖の、宿名・住所と地図） */}
      <section className="px-5 py-20 md:py-28">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2 md:gap-14">
          <div className="min-w-0">
            <HeadC title={t.home.location.heading} />
            <p className="mt-3 font-serif text-lg tracking-[0.12em]">{t.innName}</p>
            <p className="mt-2 text-sm leading-loose text-muted-foreground">
              <Address text={t.access.address} />
            </p>
            <More to={pagePath(lang, 'access')}>{t.nav.access}</More>
          </div>
          <MapBlock lang={lang} />
        </div>
      </section>

      {/* 5. よくある質問への入口（里山十帖の Q&A の帯） */}
      {sitePages.includes('faq') && (
        <section className="px-5 pb-20 md:pb-28">
          <Link to={pagePath(lang, 'faq')} className="mx-auto flex h-16 max-w-3xl items-center justify-between border border-foreground/40 px-6 transition hover:bg-secondary">
            <span className="font-serif text-[15px] tracking-[0.14em]">{t.nav.faq}</span>
            <Icon name="chevronRight" className="size-5" />
          </Link>
        </section>
      )}
    </SiteFrame>
  )
}
