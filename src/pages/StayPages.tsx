/**
 * 宿の中身を紹介するページ：お食事・客室・館内・温泉（里山十帖の各ページの構成を参考にした。マ・メゾンC案、2026年12月15日）
 * どのページも、上に「英語の大きな見出し＋日本語」とひとこと説明、ページ内の目次（IndexC）を置き、
 * 中身は「小さな英語のラベル＋日本語の見出し」（HeadC）の区切りを縦に並べる
 * 文章は src/i18n/ の各言語のファイル。写真は AI で生成したイメージ（本物が届いたら差し替える）
 */
import { pointPhotos } from '../variants/shared'
import { Link } from 'react-router'
import { photos as P } from '../assets/photos'
import { fill, formatYen } from '../booking/client'
import { usePlans } from '../booking/useContent'
import { HeadC, IndexC, KeyTable, More, PageTitle, SiteFrame } from '../components/SiteFrame'
import { Icon, Phrases, Reveal, Lines } from '../components/ui'
import { contents, languages, pagePath, type LangCode, type SitePage } from '../i18n'

function frameTitle(lang: LangCode, page: SitePage) {
  const t = contents[lang]
  return { title: `${t.pages[page].title}｜${t.innName}`, description: t.pages[page].lead || t.meta.description }
}

/* ---------- お食事（料理の約束 → 食事ごとの写真と説明 → 食材 → アレルギー） ---------- */

export function CuisinePage({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  const c = t.cuisine
  const ja = lang === 'ja'
  // 食事の写真は前から meal1 だけ（meal2 はページの上の写真）。2つ目の食事からは文章だけ
  const mealPhotos = [P.meal1]
  const dish = P.dish === undefined ? P.food : P.dish
  return (
    <SiteFrame lang={lang} page="cuisine" {...frameTitle(lang, 'cuisine')}>
      <PageTitle lang={lang} page="cuisine" image={P.meal2}>
        <IndexC
          items={[
            ...(c.promises.length ? [{ id: 'promise', label: ja ? '料理の約束' : 'Our promise' }] : []),
            ...c.meals.map((m, i) => ({ id: `meal-${i}`, label: m.name })),
            ...(c.menu.items.length ? [{ id: 'ingredients', label: c.menu.heading }] : []),
            { id: 'allergy', label: c.allergy.heading },
          ]}
        />
      </PageTitle>

      <div className="mx-auto max-w-5xl space-y-20 px-5 pb-20 md:space-y-28 md:pb-28">
        {/* 料理の約束（里山十帖の「料理十条」）。公開情報で分かることだけ */}
        {c.promises.length > 0 && (
          <section>
            <HeadC id="promise" title={ja ? '料理の約束' : 'Our kitchen promises'} />
            <ol className="mt-8 divide-y border-y">
              {c.promises.map((p, i) => (
                <li key={p} className="flex gap-5 py-4 text-base leading-relaxed">
                  <span className="w-6 shrink-0 font-display text-lg text-primary">{i + 1}</span>
                  <Phrases text={p} />
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* 食事ごと（写真は前から meal1・meal2） */}
        {c.meals.map((meal, i) => (
          <section key={meal.name} className={`grid gap-8 ${mealPhotos[i] ? 'md:grid-cols-2 md:gap-14' : ''}`}>
            {mealPhotos[i] && <img src={mealPhotos[i]} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />}
            <div className={mealPhotos[i] ? '' : 'border-t pt-8'}>
              <HeadC id={`meal-${i}`} title={meal.name} />
              {meal.style && <p className="mt-3 text-sm font-medium text-primary">{meal.style}</p>}
              {meal.time && (
                <div className="mt-5">
                  <KeyTable rows={[{ label: ja ? '時間' : 'Time', value: meal.time }]} labelWidth="5rem" />
                </div>
              )}
              <p className="mt-5 text-base leading-loose text-muted-foreground">
                <Phrases text={meal.text} />
              </p>
            </div>
          </section>
        ))}

        {/* 食材（里山十帖の「食材」の位置）。お料理の例を書いた宿だけ出す */}
        {c.menu.items.length > 0 && (
        <section className={dish ? 'grid gap-8 md:grid-cols-2 md:gap-14' : ''}>
          {dish && <img src={dish} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover md:order-2" />}
          <div>
            <HeadC id="ingredients" title={c.menu.heading} />
            <ul className="mt-6 divide-y border-y">
              {c.menu.items.map((item) => (
                <li key={item} className="py-3 text-base leading-relaxed">
                  <Phrases text={item} />
                </li>
              ))}
            </ul>
            {c.menu.note && <p className="mt-3 text-xs text-muted-foreground"><Phrases text={`※ ${c.menu.note}`} /></p>}
          </div>
        </section>
        )}

        <section>
          <HeadC id="allergy" title={c.allergy.heading} />
          <p className="mt-4 text-base leading-loose text-muted-foreground">
            <Phrases text={c.allergy.text} />
          </p>
          <More to={pagePath(lang, 'faq')}>{t.nav.faq}</More>
        </section>
      </div>
    </SiteFrame>
  )
}

/* ---------- 客室（Room guide → お部屋ごとの写真・説明・Room data・最安値と予約ボタン → アメニティ） ---------- */

export function RoomsPage({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  const r = t.rooms
  const ja = lang === 'ja'
  const locale = languages.find((l) => l.code === lang)!.htmlLang
  const plans = usePlans()
  // 写真は文章の並び順に合わせる（room1・room2）
  const photos = [P.room1, P.room2]
  const firstPlan = (room: string) => plans.data?.find((p) => p.room === room)
  const lowestPrice = (room: string) => {
    const prices = (plans.data ?? []).filter((p) => p.room === room).map((p) => p.price)
    return prices.length ? Math.min(...prices) : null
  }

  return (
    <SiteFrame lang={lang} page="rooms" {...frameTitle(lang, 'rooms')}>
      <PageTitle lang={lang} page="rooms">
        {/* お部屋が1種類の宿は、一覧（目次）を出さない */}
        {r.items.length > 1 && (
          <>
            <h2 className="mt-10 text-xs tracking-[0.3em] text-primary">{ja ? 'お部屋の一覧' : 'Room guide'}</h2>
            <IndexC items={r.items.map((room, i) => ({ id: `room-${i}`, label: room.name }))} />
          </>
        )}
        <Link
          to={pagePath(lang, 'guide')}
          className="mt-6 inline-flex items-center gap-1 text-sm text-primary underline underline-offset-4"
        >
          {ja ? 'ご予約の前にお読みください' : 'Please read before booking'}
          <Icon name="arrowRight" className="size-4" />
        </Link>
      </PageTitle>

      <div className="mx-auto max-w-5xl space-y-20 px-5 pb-20 md:space-y-28 md:pb-28">
        {r.items.map((room, i) => {
          const price = lowestPrice(room.type)
          const plan = firstPlan(room.type)
          return (
            <article key={room.name} id={`room-${i}`} className="scroll-mt-32">
              <img src={photos[i % photos.length]} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover" />
              <div className="mt-8 grid gap-10 md:grid-cols-[1fr_22rem] md:gap-14">
                <div>
                  <h2 className="font-serif text-2xl font-medium md:text-3xl">
                    <Lines text={room.name} />
                  </h2>
                  <p className="mt-4 text-base leading-loose text-muted-foreground">
                    <Phrases text={room.text} />
                  </p>
                </div>
                <aside>
                  <p className="text-xs tracking-[0.3em] text-primary">{ja ? 'お部屋の情報' : 'Room details'}</p>
                  <div className="mt-3">
                    <KeyTable
                      labelWidth="5.5rem"
                      rows={[
                        { label: r.labels.capacity, value: room.capacity },
                        { label: r.labels.size, value: room.size },
                        { label: r.labels.beds, value: room.beds },
                        { label: r.labels.view, value: room.view },
                        { label: r.labels.facilities, value: room.facilities.join(ja ? '・' : ', ') },
                      ]}
                    />
                  </div>
                  {price !== null && (
                    <p className="mt-5 font-serif text-lg text-primary">{fill(r.priceFrom, { price: formatYen(price, locale) })}</p>
                  )}
                  <Link
                    to={plan ? `${pagePath(lang, 'reserve')}?plan=${encodeURIComponent(plan.id)}` : pagePath(lang, 'reserve')}
                    className="mt-4 flex h-12 items-center justify-center gap-2 bg-accent text-sm font-bold text-accent-foreground transition hover:brightness-110"
                  >
                    <Icon name="calendar" className="size-4" />
                    {t.ui.roomCta}
                  </Link>
                </aside>
              </div>
            </article>
          )
        })}

        <section>
          <HeadC title={r.amenities.heading} />
          <ul className="mt-6 grid gap-2 text-base leading-relaxed md:grid-cols-2">
            {r.amenities.items.map((a) => (
              <li key={a} className="border-l-2 border-primary/40 pl-3">
                <Phrases text={a} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </SiteFrame>
  )
}

/* ---------- 館内（Floor guide → 設備ごとに写真・説明・時間） ---------- */

export function FacilitiesPage({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  const f = t.facilities
  // 写真は前から2つ。名前と文の言葉から選ぶ（湯→温泉、食→料理、ラウンジ→館内）。3つ目からは文章だけ
  const photos = pointPhotos(f.items.slice(0, 2).map((x) => ({ title: x.name, body: x.text })))
  return (
    <SiteFrame lang={lang} page="facilities" {...frameTitle(lang, 'facilities')}>
      <PageTitle lang={lang} page="facilities">
        <h2 className="mt-10 text-xs tracking-[0.3em] text-primary">{lang === 'ja' ? '館内の案内' : 'Facilities'}</h2>
        <IndexC items={f.items.map((item, i) => ({ id: `facility-${i}`, label: item.name }))} />
      </PageTitle>
      <div className="mx-auto max-w-5xl space-y-16 px-5 pb-20 md:space-y-24 md:pb-28">
        {f.items.map((item, i) => {
          const img = photos[i]
          return (
            <Reveal key={item.name}>
              <section className={`grid gap-8 ${img ? 'md:grid-cols-2 md:gap-12' : ''}`}>
                {img && <img src={img} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />}
                <div className={img ? '' : 'border-t pt-8'}>
                  <HeadC id={`facility-${i}`} title={item.name} />
                  <p className="mt-4 text-base leading-loose text-muted-foreground">
                    <Phrases text={item.text} />
                  </p>
                  {item.hours && (
                    <div className="mt-6">
                      <KeyTable rows={[{ label: lang === 'ja' ? '時間' : 'Hours', value: item.hours }]} labelWidth="5rem" />
                    </div>
                  )}
                </div>
              </section>
            </Reveal>
          )
        })}
      </div>
    </SiteFrame>
  )
}

/* ---------- 温泉（sitePages に 'onsen' がある宿だけ。浴場ごと → 泉質 → 入浴のきまり） ---------- */

export function OnsenPage({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  const o = t.onsen
  if (!o) return null
  const photos = [P.bath1, P.bath2].filter((p): p is string => Boolean(p))
  // ページの上の写真は、お風呂ごとの写真で使わない写真だけ（同じ写真が上と下で続かないように）。余りがなければ写真を出さない
  const topPhoto = photos.length > o.baths.length ? photos[photos.length - 1] : undefined
  return (
    <SiteFrame lang={lang} page="onsen" {...frameTitle(lang, 'onsen')}>
      <PageTitle lang={lang} page="onsen" image={topPhoto}>
        <IndexC
          items={[
            ...o.baths.map((b, i) => ({ id: `bath-${i}`, label: b.name })),
            { id: 'spring', label: o.spring.heading },
            { id: 'manners', label: o.rules.heading },
          ]}
        />
      </PageTitle>
      <div className="mx-auto max-w-5xl space-y-20 px-5 pb-20 md:space-y-28 md:pb-28">
        {o.baths.map((bath, i) => {
          // 写真が浴場の数より少ないときは、同じ写真をくり返さず、写真のない浴場にする（内湯に露天の写真が出ないように）
          const img = photos[i]
          return (
            <section key={bath.name} className={`grid gap-8 ${img ? 'md:grid-cols-2 md:gap-14' : ''}`}>
              {img && <img src={img} alt="" loading="lazy" className={`aspect-[4/3] w-full object-cover ${i % 2 ? 'md:order-2' : ''}`} />}
              <div>
                <HeadC id={`bath-${i}`} title={bath.name} />
                <p className="mt-4 text-base leading-loose text-muted-foreground">
                  <Phrases text={bath.text} />
                </p>
                {bath.hours && (
                  <div className="mt-6">
                    <KeyTable rows={[{ label: lang === 'ja' ? '入浴時間' : 'Hours', value: bath.hours }]} labelWidth="6rem" />
                  </div>
                )}
              </div>
            </section>
          )
        })}
        <section>
          <HeadC id="spring" title={o.spring.heading} />
          <div className="mt-6">
            <KeyTable rows={o.spring.items} />
          </div>
          {o.spring.note && <p className="mt-3 text-xs text-muted-foreground"><Phrases text={`※ ${o.spring.note}`} /></p>}
        </section>
        <section>
          <HeadC id="manners" title={o.rules.heading} />
          <ul className="mt-6 list-disc space-y-1.5 pl-5 text-base leading-relaxed">
            {o.rules.items.map((item) => (
              <li key={item}>
                <Phrases text={item} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </SiteFrame>
  )
}
