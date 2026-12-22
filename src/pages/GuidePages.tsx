/**
 * 泊まる前に知りたいことのページ：宿泊プラン・周辺を楽しむ・ご予約の前に・交通・よくある質問と、宿の物語・日々の便り
 * （里山十帖の各ページの構成を参考にした。マ・メゾンC案、2026年12月15日）
 * 宿泊プランと料金・お知らせは宿の方が管理画面で変える（API から読む）。それ以外の文章は src/i18n/ の各言語のファイル
 */
import { pointPhotos } from '../variants/shared'
import { Link } from 'react-router'
import { photos as P } from '../assets/photos'
import { fill, formatYen } from '../booking/client'
import { pick } from '../booking/content'
import { roomTypes } from '../booking/rules'
import { usePlans } from '../booking/useContent'
import { Address, HeadC, IndexC, JournalList, KeyTable, MapBlock, PageTitle, SiteFrame } from '../components/SiteFrame'
import { Icon, Phrases, Reveal, Lines } from '../components/ui'
import { contents, languages, pagePath, type LangCode, type SitePage } from '../i18n'

function frameTitle(lang: LangCode, page: SitePage) {
  const t = contents[lang]
  return { title: `${t.pages[page].title}｜${t.innName}`, description: t.pages[page].lead || t.meta.description }
}

/* ---------- 宿泊プラン ---------- */

export function PlansPage({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  const locale = languages.find((l) => l.code === lang)!.htmlLang
  const plans = usePlans()
  const roomName = (type: string) => t.rooms.items.find((r) => r.type === type)?.name ?? type

  return (
    <SiteFrame lang={lang} page="plans" {...frameTitle(lang, 'plans')}>
      <PageTitle lang={lang} page="plans" />
      <div className="mx-auto max-w-5xl px-5 pb-20 md:pb-28">
        {(plans.error || plans.data?.length === 0) && <p className="text-sm text-muted-foreground">{t.plans.empty}</p>}
        <ul className="divide-y border-y">
          {plans.data?.map((plan) => {
            const rule = roomTypes[plan.room]
            return (
              <li key={plan.id} className="grid gap-5 py-8 md:grid-cols-[1fr_16rem] md:items-center md:gap-10">
                <div>
                  <h2 className="font-serif text-xl font-medium md:text-2xl">
                    <Lines text={pick(plan.name, lang)} />
                  </h2>
                  {pick(plan.desc, lang) && (
                    <p className="mt-3 text-base leading-loose text-muted-foreground">
                      <Phrases text={pick(plan.desc, lang)} />
                    </p>
                  )}
                  <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
                    <span>{roomName(plan.room)}</span>
                    <span className="inline-flex items-center gap-1">
                      <Icon name="users" className="size-3.5" />
                      {/* 定員（「1〜4名」。同じ数なら「2名」） */}
                      {Number(rule.minGuests) === Number(rule.maxGuests) ? fill(t.booking.guestsUnit, { n: rule.maxGuests }) : `${rule.minGuests}〜${fill(t.booking.guestsUnit, { n: rule.maxGuests })}`}
                    </span>
                  </p>
                </div>
                <div>
                  <p className="font-serif text-2xl text-primary">
                    <span className="mr-2 align-middle font-sans text-xs text-muted-foreground">{t.plans.perPerson}</span>
                    {formatYen(plan.price, locale)}
                  </p>
                  <Link
                    to={`${pagePath(lang, 'reserve')}?plan=${encodeURIComponent(plan.id)}`}
                    className="mt-4 flex h-12 items-center justify-center gap-2 bg-accent px-6 text-sm font-bold text-accent-foreground transition hover:brightness-110"
                  >
                    <Icon name="calendar" className="size-4" />
                    {t.plans.book}
                  </Link>
                </div>
              </li>
            )
          })}
        </ul>
        <p className="mt-6 text-sm leading-relaxed text-muted-foreground"><Phrases text={`※ ${t.plans.note}`} /></p>
      </div>
    </SiteFrame>
  )
}

/* ---------- 周辺を楽しむ（「さて、どこに出かけますか？」→ 縦に並ぶ見どころ → 近くの見どころ） ---------- */

export function SightseeingPage({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  const s = t.sightseeing
  const ja = lang === 'ja'
  // 写真は前から2つ（spot1・spot2）。3つ目からは文章だけ
  const photos = [P.spot1, P.spot2]
  return (
    <SiteFrame lang={lang} page="sightseeing" {...frameTitle(lang, 'sightseeing')}>
      <PageTitle lang={lang} page="sightseeing" image={P.spot2}>
        <h2 className="mt-10 font-serif text-lg">{ja ? 'さて、どこに出かけますか？' : 'Where will you go?'}</h2>
        <IndexC
          items={[
            { id: 'spots', label: ja ? '見どころ' : 'Places', count: s.spots.length },
            ...(s.course.steps.length ? [{ id: 'course', label: s.course.heading, count: s.course.steps.length }] : []),
          ]}
        />
      </PageTitle>
      <div className="mx-auto max-w-5xl space-y-20 px-5 pb-20 md:pb-28">
        <section>
          <HeadC id="spots" title={ja ? '見どころ' : 'Places to visit'} />
          <ul className="mt-8 divide-y border-y">
            {s.spots.map((spot, i) => (
              <li
                key={spot.name}
                className={`grid gap-4 py-6 ${photos[i] ? 'grid-cols-[6.5rem_1fr] md:grid-cols-[12rem_1fr] md:gap-8' : ''}`}
              >
                {photos[i] && <img src={photos[i]} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />}
                <div>
                  <h3 className="font-serif text-base font-medium md:text-lg">
                    <Lines text={spot.name} />
                  </h3>
                  {/* 距離が分からないとき（空欄）は出さない */}
                  {spot.distance && <p className="mt-1 text-xs text-primary">{spot.distance}</p>}
                  {spot.text && (
                    <p className="mt-2 text-base leading-relaxed text-muted-foreground">
                      <Phrases text={spot.text} />
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
        {s.course.steps.length > 0 && (
          <section>
            <HeadC id="course" title={s.course.heading} />
            {s.course.lead && (
              <p className="mt-4 text-sm text-muted-foreground">
                <Phrases text={s.course.lead} />
              </p>
            )}
            <div className="mt-6">
              <KeyTable rows={s.course.steps.map((step) => ({ label: step.title, value: [step.time, step.text].filter(Boolean).join(lang === 'ja' ? '　' : ' · ') }))} labelWidth="18rem" />
            </div>
          </section>
        )}
      </div>
    </SiteFrame>
  )
}

/* ---------- ご予約の前に（知っておいていただきたいこと → ご利用案内 → キャンセル規定） ---------- */

export function GuidePageView({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  const g = t.guide
  const ja = lang === 'ja'
  const sections = [
    ...(g.before.length ? [{ id: 'before', label: ja ? '知っておいていただきたいこと' : 'Good to know' }] : []),
    { id: 'info', label: g.info.heading },
    { id: 'cancel', label: g.cancel.heading },
  ]
  return (
    <SiteFrame lang={lang} page="guide" {...frameTitle(lang, 'guide')}>
      <PageTitle lang={lang} page="guide">
        <IndexC items={sections} />
      </PageTitle>
      <div className="mx-auto max-w-5xl space-y-16 px-5 pb-20 md:pb-28 [&>*]:max-w-3xl">
        {g.before.length > 0 && (
          <section id="before" className="scroll-mt-32 space-y-10">
            {g.before.map((b) => (
              <div key={b.title}>
                <HeadC title={b.title} as="h3" />
                <p className="mt-3 text-base leading-loose text-muted-foreground">
                  <Phrases text={b.text} />
                </p>
              </div>
            ))}
          </section>
        )}
        <section>
          <HeadC id="info" title={g.info.heading} />
          <div className="mt-6">
            <KeyTable rows={g.info.items} labelWidth="8rem" />
          </div>
        </section>
        <section>
          <HeadC id="cancel" title={g.cancel.heading} />
          {/* キャンセル規定が分からない宿は items を空にし、note に「お問い合わせください」と書く */}
          {g.cancel.items.length > 0 && (
            <div className="mt-6">
              <KeyTable rows={g.cancel.items} labelWidth="10rem" />
            </div>
          )}
          {g.cancel.note && <p className="mt-4 text-sm leading-relaxed text-muted-foreground"><Phrases text={`※ ${g.cancel.note}`} /></p>}
        </section>
        <div className="border bg-secondary p-6 text-center">
          <p className="font-serif text-lg">{t.reserve.heading}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {t.reserve.phoneLabel} {t.reserve.phone}
          </p>
          <Link
            to={pagePath(lang, 'reserve')}
            className="mt-5 inline-flex h-12 items-center gap-2 bg-accent px-8 text-sm font-bold text-accent-foreground"
          >
            <Icon name="calendar" className="size-4" />
            {t.ui.reserveCta}
          </Link>
        </div>
      </div>
    </SiteFrame>
  )
}

/* ---------- 交通（地図 → 行き方 → 駐車場・送迎） ---------- */

export function AccessPage({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  const a = t.access
  const ja = lang === 'ja'
  return (
    <SiteFrame lang={lang} page="access" {...frameTitle(lang, 'access')}>
      <PageTitle lang={lang} page="access" />
      <div className="mx-auto max-w-5xl space-y-20 px-5 pb-20 md:pb-28">
        <section>
          <HeadC title={ja ? '地図' : 'Map'} />
          <p className="mt-4 text-sm text-muted-foreground">
            <Address text={a.address} />
          </p>
          <div className="mt-6">
            <MapBlock lang={lang} className="aspect-[4/3] md:aspect-[21/9]" />
          </div>
        </section>
        <section>
          <HeadC title={ja ? '行き方' : 'How to get here'} />
          <div className="mt-6">
            <KeyTable rows={a.routes} labelWidth="7rem" />
          </div>
        </section>
        <section className="grid gap-12 md:grid-cols-2">
          {[a.parking, a.shuttle].map((item) => (
            <div key={item.heading}>
              <HeadC title={item.heading} />
              <p className="mt-4 text-base leading-loose text-muted-foreground">
                <Phrases text={item.text} />
              </p>
            </div>
          ))}
        </section>
      </div>
    </SiteFrame>
  )
}

/* ---------- よくある質問（分類ごとに、答えを開いたまま並べる。上に分類の目次） ---------- */

export function FaqPage({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  const groups = t.faq.groups
  return (
    <SiteFrame lang={lang} page="faq" {...frameTitle(lang, 'faq')}>
      <PageTitle lang={lang} page="faq">
        <IndexC items={groups.map((g, i) => ({ id: `faq-${i}`, label: g.heading, count: g.items.length }))} />
      </PageTitle>
      <div className="mx-auto max-w-5xl space-y-16 px-5 pb-20 md:pb-28 [&>*]:max-w-3xl">
        {groups.map((g, i) => (
          <section key={g.heading}>
            <HeadC id={`faq-${i}`} title={g.heading} />
            <dl className="mt-6 divide-y border-y">
              {g.items.map((it) => (
                <div key={it.q} className="py-5">
                  <dt className="flex gap-3 font-medium">
                    <span aria-hidden="true" className="font-display text-primary">
                      Q
                    </span>
                    <span>
                      <Phrases text={it.q} />
                    </span>
                  </dt>
                  <dd className="mt-2 flex gap-3 text-base leading-loose text-muted-foreground">
                    <span aria-hidden="true" className="font-display text-primary">
                      A
                    </span>
                    <span>
                      <Phrases text={it.a} />
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </SiteFrame>
  )
}

/* ---------- 宿の物語（里山十帖の「十の物語」：番号つきの物語を、写真と左右交互に） ---------- */

/** 物語の写真（章の順）。足りない章は写真なし */


export function StoryPage({ lang }: { lang: LangCode }) {
  const t = contents[lang]
  // 章の写真は見出しと文の言葉から選ぶ（湯→温泉、食→料理、ふもと→景色）
  const storyPhotos = pointPhotos(t.story.chapters.map((c) => ({ title: c.title, body: c.body.join('') })))
  return (
    <SiteFrame lang={lang} page="story" {...frameTitle(lang, 'story')}>
      <PageTitle lang={lang} page="story" image={P.hero} />
      <div className="mx-auto max-w-5xl space-y-16 px-5 pb-20 md:space-y-24 md:pb-28">
        {t.story.chapters.map((c, i) => {
          const img = storyPhotos[i]
          return (
            <Reveal key={c.title}>
              <article className={`grid items-center gap-8 ${img ? 'md:grid-cols-2 md:gap-14' : ''}`}>
                {img && <img src={img} alt="" loading="lazy" className={`aspect-[4/3] w-full object-cover ${i % 2 ? 'md:order-2' : ''}`} />}
                <div>
                  <p className="font-display text-4xl text-primary/70">{String(i + 1).padStart(2, '0')}</p>
                  <h2 className="mt-2 font-serif text-xl font-medium md:text-2xl">
                    <Lines text={c.title} />
                  </h2>
                  {c.body.map((b) => (
                    <p key={b} className="mt-4 text-base leading-loose text-muted-foreground">
                      <Phrases text={b} />
                    </p>
                  ))}
                </div>
              </article>
            </Reveal>
          )
        })}
      </div>
    </SiteFrame>
  )
}

/* ---------- 日々の便り（お知らせ。管理画面で宿の方が書く） ---------- */

export function NewsPage({ lang }: { lang: LangCode }) {
  return (
    <SiteFrame lang={lang} page="news" {...frameTitle(lang, 'news')}>
      <PageTitle lang={lang} page="news" />
      <div className="mx-auto max-w-5xl px-5 pb-20 md:pb-28">
        <JournalList lang={lang} full />
      </div>
    </SiteFrame>
  )
}
