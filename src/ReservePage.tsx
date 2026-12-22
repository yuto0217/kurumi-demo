import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Calendar } from './booking/Calendar'
import {
  fetchAvailability,
  markOf,
  fill,
  formatDate,
  formatYen,
  postBooking,
  addMonths,
  type BookingResult,
  type DayAvailability,
} from './booking/client'
import { pick } from './booking/content'
import {
  defaultRoomType,
  addDays,
  arrivalTimes,
  bookableRange,
  diffDays,
  isDateString,
  maxNights,
  nightsOf,
  roomTypes,
  totalPrice,
  nightPrice,
  isPerRoom,
} from './booking/rules'
import { usePlans } from './booking/useContent'
import { SiteFrame } from './components/SiteFrame'
import { Heading, Icon } from './components/ui'
import { contents, languages, pagePath, type LangCode } from './i18n'

type Step = 1 | 2 | 3

const emptyGuest = { name: '', email: '', phone: '', arrival: '', message: '', website: '' }

/** 予約ページ：①日程・プラン → ②お客様情報 → ③確認 → 完了 */
/**
 * frame：A案・B案の枠で包むとき（省くと C案の枠）。homePath：予約が済んだあとの「トップへ戻る」の行き先
 */
export function ReservePage({
  lang,
  frame,
  homePath,
}: {
  lang: LangCode
  frame?: (children: ReactNode) => ReactNode
  homePath?: string
}) {
  const t = contents[lang]
  const b = t.booking
  const locale = languages.find((l) => l.code === lang)!.htmlLang

  const { first, last } = useMemo(() => bookableRange(), [])
  const minMonth = first.slice(0, 7)
  const maxMonth = addMonths(last.slice(0, 7), 1)

  // トップページの空室検索・プランのページから来たときの条件（?checkIn=…&nights=…&guests=…&plan=…&room=…）
  const [params] = useSearchParams()
  const initial = useMemo(() => {
    const checkIn = params.get('checkIn')
    const nights = Number(params.get('nights'))
    const guests = Number(params.get('guests'))
    const validCheckIn = isDateString(checkIn) && checkIn >= first && checkIn <= last ? checkIn : null
    const validNights = Number.isInteger(nights) && nights >= 1 && nights <= maxNights ? nights : 1
    return {
      plan: params.get('plan'),
      room: params.get('room'),
      guests: Number.isInteger(guests) && guests >= 1 ? guests : 2,
      checkIn: validCheckIn,
      checkOut: validCheckIn ? addDays(validCheckIn, validNights) : null,
    }
    // 最初に開いたときの条件だけを使う
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const [step, setStep] = useState<Step>(1)
  // プランは宿の方が管理画面で決めたもの。指定がなければ、人数が泊まれる最初のプラン
  const planList = usePlans()
  const [planId, setPlanId] = useState<string | null>(initial.plan)
  const [guestsInput, setGuests] = useState(initial.guests)
  const plan =
    planList.data?.find((p) => p.id === planId) ??
    // 客室の「このお部屋の空室を見る」から来たときは、そのお部屋の最初のプラン
    planList.data?.find((p) => p.room === initial.room) ??
    planList.data?.find((p) => roomTypes[p.room].maxGuests >= guestsInput) ??
    planList.data?.[0] ??
    null
  const [month, setMonth] = useState(initial.checkIn ? initial.checkIn.slice(0, 7) : minMonth)
  const [checkIn, setCheckIn] = useState<string | null>(initial.checkIn)
  const [checkOut, setCheckOut] = useState<string | null>(initial.checkOut)
  const [days, setDays] = useState<Record<string, DayAvailability>>({})
  const [loadError, setLoadError] = useState(false)
  const [guest, setGuest] = useState(emptyGuest)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState<BookingResult | null>(null)

  const room = plan?.room ?? defaultRoomType
  const roomRule = roomTypes[room]
  // 人数は、選んだプランの部屋の定員の範囲に収める
  const guests = Math.min(Math.max(guestsInput, roomRule.minGuests), roomRule.maxGuests)

  // 表示している2か月分（＋チェックアウト用に少し先まで）の空室を読み込む
  const loadAvailability = useCallback(async () => {
    const from = `${month}-01`
    const to = addDays(`${addMonths(month, 2)}-01`, maxNights)
    try {
      const result = await fetchAvailability(room, from, to)
      setDays(result)
      setLoadError(false)
    } catch {
      setLoadError(true)
    }
  }, [month, room])

  useEffect(() => {
    void loadAvailability()
  }, [loadAvailability])

  // プランを変えて部屋の種類が変わったら、日付と人数を選び直してもらう
  const changePlan = (nextId: string) => {
    const next = planList.data?.find((p) => p.id === nextId)
    if (!next) return
    if (next.room !== room) {
      setCheckIn(null)
      setCheckOut(null)
      setDays({})
    }
    const rule = roomTypes[next.room]
    setGuests((g) => Math.min(Math.max(g, rule.minGuests), rule.maxGuests))
    setPlanId(next.id)
  }

  const nightAvailable = (date: string) => {
    const mark = markOf(days[date])
    return mark === 'available' || mark === 'few'
  }

  /** チェックアウト日として選べるか（間の夜がすべて空いていること） */
  const canCheckOut = (date: string) =>
    checkIn !== null &&
    date > checkIn &&
    diffDays(checkIn, date) <= maxNights &&
    nightsOf(checkIn, date).every(nightAvailable)

  const choosingCheckOut = checkIn !== null && checkOut === null
  const selectable = (date: string) => (choosingCheckOut && canCheckOut(date)) || nightAvailable(date)

  const onSelect = (date: string) => {
    if (choosingCheckOut && canCheckOut(date)) {
      setCheckOut(date)
    } else if (nightAvailable(date)) {
      setCheckIn(date)
      setCheckOut(null)
    }
  }

  const nights = checkIn && checkOut ? diffDays(checkIn, checkOut) : 0
  // 空室検索から来た日程が埋まっていることもあるので、泊まる夜がすべて空いているか確かめる
  const loaded = Object.keys(days).length > 0
  const datesAvailable = checkIn !== null && checkOut !== null && nightsOf(checkIn, checkOut).every(nightAvailable)
  const total = nights && plan && checkIn && checkOut ? totalPrice(plan.price, guests, checkIn, checkOut, plan.id) : 0
  // 泊まる夜ごとの料金（休前日・時期・1名で1室の料金が入る宿では、夜によって変わる）
  const perRoom = isPerRoom(plan?.id)
  const nightList = plan && checkIn && checkOut ? nightsOf(checkIn, checkOut).map((d) => ({ d, price: nightPrice(plan.price, d, guests, plan.id) })) : []
  const uniform = nightList.every((n) => n.price === nightList[0]?.price)
  const planName = plan ? pick(plan.name, lang) : b.notSelected

  const goStep = (next: Step) => {
    setError('')
    setStep(next)
    document.getElementById('booking-top')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  async function submit() {
    if (!checkIn || !checkOut || !plan || sending) return
    setSending(true)
    setError('')
    const result = await postBooking({ plan: plan.id, checkIn, checkOut, guests, lang, ...guest }).catch(() => ({
      ok: false as const,
      error: 'server_error',
    }))
    setSending(false)
    if (result.ok) {
      setDone(result.booking)
      document.getElementById('booking-top')?.scrollIntoView({ block: 'start' })
      return
    }
    if (result.error === 'full') {
      // ほかの方の予約で埋まった：日程を選び直してもらう
      setCheckIn(null)
      setCheckOut(null)
      await loadAvailability()
      setStep(1)
      setError(b.errors.full)
      return
    }
    setError(result.error.startsWith('invalid') ? b.errors.invalid : b.errors.generic)
  }

  const summary = (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
      <dt className="text-muted-foreground">{b.plan}</dt>
      <dd>{planName}</dd>
      <dt className="text-muted-foreground">{b.guests}</dt>
      <dd>{fill(b.guestsUnit, { n: guests })}</dd>
      <dt className="text-muted-foreground">{b.checkIn}</dt>
      <dd>{checkIn ? formatDate(checkIn, locale, true) : b.notSelected}</dd>
      <dt className="text-muted-foreground">{b.checkOut}</dt>
      <dd>
        {checkOut ? formatDate(checkOut, locale, true) : b.notSelected}
        {nights > 0 && <span className="ml-2 whitespace-nowrap text-muted-foreground">（{fill(b.nights, { n: nights })}）</span>}
      </dd>
    </dl>
  )

  const totalBox = nights > 0 && (
    <div className="mt-5 border-t pt-5">
      {uniform ? (
        <p className="text-sm text-muted-foreground">
          {fill(perRoom ? (b.breakdownRoom ?? b.breakdown) : b.breakdown, { price: formatYen(nightList[0]?.price ?? plan?.price ?? 0, locale), guests, nights })}
        </p>
      ) : (
        <ul className="space-y-0.5 text-sm text-muted-foreground">
          {nightList.map((n) => (
            <li key={n.d} className="flex justify-between gap-3">
              <span>{formatDate(n.d, locale, true)}</span>
              <span className="whitespace-nowrap">
                {formatYen(n.price, locale)}
                {!perRoom && ` × ${fill(b.guestsUnit, { n: guests })}`}
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-1 flex items-baseline justify-between gap-4">
        <span className="text-sm">{b.total}</span>
        <span className="font-serif text-2xl text-primary">{formatYen(total, locale)}</span>
      </p>
      {b.priceNote && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{b.priceNote}</p>}
    </div>
  )

  // ご予約の前に知っておいてほしいこと（お支払い・キャンセル・このあとの流れ）。確認の画面と、受け付けたあとに出す
  const notesBox = b.notes && b.notes.length > 0 && (
    <div className="mt-6 border bg-secondary/60 p-4 md:p-5">
      <p className="text-sm font-bold">{b.notesTitle ?? (lang === 'ja' ? 'ご予約の前にご確認ください' : 'Before you book')}</p>
      <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-muted-foreground">
        {b.notes.map((x) => (
          <li key={x} className="flex gap-2">
            <span aria-hidden="true">・</span>
            <span>{x}</span>
          </li>
        ))}
      </ul>
    </div>
  )

  const body = (
      <section id="booking-top" className="relative isolate scroll-mt-32 overflow-hidden px-5 py-14 md:py-20">
        <div className="mx-auto max-w-6xl">
          <Heading as="h1" title={b.title} lead={b.lead} />
          <p className="mx-auto mt-6 max-w-2xl border border-accent/60 px-4 py-3 text-center text-sm leading-relaxed text-muted-foreground">
            {b.demoNote}
          </p>

          {done ? (
            <Done result={done} lang={lang} planName={planName} homePath={homePath ?? pagePath(lang)} notes={notesBox || null} />
          ) : (
            <>
              <ol className="mx-auto mt-10 flex max-w-xl justify-between gap-2 text-xs md:text-sm">
                {b.steps.map((label, i) => (
                  <li
                    key={label}
                    aria-current={step === i + 1 ? 'step' : undefined}
                    className={`flex flex-1 flex-col items-center gap-2 text-center ${step === i + 1 ? 'font-bold text-primary' : 'text-muted-foreground'}`}
                  >
                    <span
                      className={`flex size-8 items-center justify-center border ${step >= i + 1 ? 'border-primary bg-primary text-primary-foreground' : 'bg-card'}`}
                    >
                      {i + 1}
                    </span>
                    {label}
                  </li>
                ))}
              </ol>

              {error && (
                <p
                  role="alert"
                  className="mx-auto mt-8 max-w-3xl border border-danger/40 bg-card p-4 text-sm text-danger"
                >
                  {error}
                </p>
              )}

              {step === 1 && (
                <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
                  <div className="border bg-background p-5 md:p-8">
                    <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_10rem]">
                      <Field label={b.plan} htmlFor="plan">
                        <select
                          id="plan"
                          value={plan?.id ?? ''}
                          onChange={(e) => changePlan(e.target.value)}
                          className={inputClass}
                        >
                          {planList.data?.map((p) => (
                            <option key={p.id} value={p.id}>
                              {pick(p.name, lang)}
                            </option>
                          ))}
                        </select>
                        {plan && (
                          <p className="mt-2 text-sm text-muted-foreground">
                            {t.plans.perPerson} {formatYen(plan.price, locale)}
                          </p>
                        )}
                      </Field>
                      <Field label={b.guests} htmlFor="guests">
                        <select
                          id="guests"
                          value={guests}
                          onChange={(e) => setGuests(Number(e.target.value))}
                          className={inputClass}
                        >
                          {Array.from(
                            { length: roomRule.maxGuests - roomRule.minGuests + 1 },
                            (_, i) => roomRule.minGuests + i,
                          ).map((n) => (
                            <option key={n} value={n}>
                              {fill(b.guestsUnit, { n })}
                            </option>
                          ))}
                        </select>
                      </Field>
                    </div>

                    <p className="mt-8 mb-4 text-center text-sm font-bold" aria-live="polite">
                      {choosingCheckOut ? b.pickCheckOut : b.calendarHelp}
                      <span className="ml-2 text-xs font-normal text-muted-foreground">
                        {fill(b.maxNights, { n: maxNights })}
                      </span>
                    </p>
                    {loadError || planList.error ? (
                      <p role="alert" className="border border-danger/40 p-4 text-sm text-danger">
                        {b.errors.loadFailed}
                      </p>
                    ) : (
                      <Calendar
                        month={month}
                        onMonthChange={setMonth}
                        minMonth={minMonth}
                        maxMonth={maxMonth}
                        days={days}
                        checkIn={checkIn}
                        checkOut={checkOut}
                        selectable={selectable}
                        onSelect={onSelect}
                        locale={locale}
                        t={b}
                      />
                    )}
                  </div>

                  <aside className="h-fit border bg-background p-5 md:p-6 lg:sticky lg:top-28">
                    {summary}
                    {totalBox}
                    {loaded && checkIn && checkOut && !datesAvailable && (
                      <p
                        role="alert"
                        className="mt-5 border border-danger/40 p-3 text-sm leading-relaxed text-danger"
                      >
                        {b.unavailable}
                      </p>
                    )}
                    <button
                      type="button"
                      disabled={!datesAvailable || !plan}
                      onClick={() => goStep(2)}
                      className={primaryButton}
                    >
                      {b.toGuestInfo}
                      <Icon name="arrowRight" className="size-4" />
                    </button>
                    {!checkOut && <p className="mt-3 text-center text-sm text-muted-foreground">{b.pickDatesHint}</p>}
                  </aside>
                </div>
              )}

              {step === 2 && (
                <form
                  onSubmit={(e: FormEvent) => {
                    e.preventDefault()
                    goStep(3)
                  }}
                  className="mx-auto mt-10 max-w-2xl space-y-6 border bg-background p-5 md:p-8"
                >
                  <Field label={b.form.name} htmlFor="name" required={b.required}>
                    <input
                      id="name"
                      required
                      maxLength={100}
                      autoComplete="name"
                      value={guest.name}
                      onChange={(e) => setGuest({ ...guest, name: e.target.value })}
                      placeholder={b.form.namePlaceholder}
                      className={inputClass}
                    />
                  </Field>
                  <Field label={b.form.email} htmlFor="email" required={b.required}>
                    <input
                      id="email"
                      type="email"
                      required
                      maxLength={255}
                      autoComplete="email"
                      value={guest.email}
                      onChange={(e) => setGuest({ ...guest, email: e.target.value })}
                      placeholder="example@example.com"
                      className={inputClass}
                    />
                  </Field>
                  <Field label={b.form.phone} htmlFor="phone" required={b.required}>
                    <input
                      id="phone"
                      type="tel"
                      required
                      maxLength={30}
                      pattern="[0-9+\-() ]{6,}"
                      autoComplete="tel"
                      value={guest.phone}
                      onChange={(e) => setGuest({ ...guest, phone: e.target.value })}
                      placeholder="090-0000-0000"
                      className={inputClass}
                    />
                  </Field>
                  <Field label={b.form.arrival} htmlFor="arrival">
                    <select
                      id="arrival"
                      value={guest.arrival}
                      onChange={(e) => setGuest({ ...guest, arrival: e.target.value })}
                      className={inputClass}
                    >
                      <option value="">{b.form.arrivalUndecided}</option>
                      {arrivalTimes.map((time) => (
                        <option key={time} value={time}>
                          {time}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label={b.form.message} htmlFor="message">
                    <textarea
                      id="message"
                      rows={4}
                      maxLength={1000}
                      value={guest.message}
                      onChange={(e) => setGuest({ ...guest, message: e.target.value })}
                      placeholder={b.form.messagePlaceholder}
                      className={inputClass}
                    />
                  </Field>
                  {/* ロボット対策：人には見えない入力欄 */}
                  <div aria-hidden="true" className="hidden">
                    <input
                      tabIndex={-1}
                      autoComplete="off"
                      value={guest.website}
                      onChange={(e) => setGuest({ ...guest, website: e.target.value })}
                    />
                  </div>
                  <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-between">
                    <button type="button" onClick={() => goStep(1)} className={secondaryButton}>
                      {b.back}
                    </button>
                    <button type="submit" className={`${primaryButton} sm:mt-0 sm:w-auto`}>
                      {b.toConfirm}
                      <Icon name="arrowRight" className="size-4" />
                    </button>
                  </div>
                </form>
              )}

              {step === 3 && (
                <div className="mx-auto mt-10 max-w-2xl border bg-background p-5 md:p-8">
                  <h3 className="font-serif text-xl">{b.confirmTitle}</h3>
                  <div className="mt-6">{summary}</div>
                  <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-t pt-5 text-sm">
                    <dt className="text-muted-foreground">{b.form.name}</dt>
                    <dd>{guest.name}</dd>
                    <dt className="text-muted-foreground">{b.form.email}</dt>
                    <dd className="break-all">{guest.email}</dd>
                    <dt className="text-muted-foreground">{b.form.phone}</dt>
                    <dd>{guest.phone}</dd>
                    <dt className="text-muted-foreground">{b.form.arrival}</dt>
                    <dd>{guest.arrival || b.form.arrivalUndecided}</dd>
                    {guest.message && (
                      <>
                        <dt className="text-muted-foreground">{b.form.message}</dt>
                        <dd className="whitespace-pre-line">{guest.message}</dd>
                      </>
                    )}
                  </dl>
                  {totalBox}
                  {notesBox}
                  <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                    <button type="button" onClick={() => goStep(2)} className={secondaryButton}>
                      {b.back}
                    </button>
                    <button
                      type="button"
                      onClick={submit}
                      disabled={sending}
                      className={`${primaryButton} sm:mt-0 sm:w-auto`}
                    >
                      {sending ? b.submitting : b.submit}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>
  )
  if (frame) return <>{frame(body)}</>
  return (
    <SiteFrame lang={lang} page="reserve" title={`${b.title}｜${t.innName}`} description={b.lead}>
      {body}
    </SiteFrame>
  )
}

function Done({ result, lang, planName, homePath, notes }: { result: BookingResult; lang: LangCode; planName: string; homePath: string; notes: ReactNode }) {
  const t = contents[lang]
  const b = t.booking
  const locale = languages.find((l) => l.code === lang)!.htmlLang
  return (
    <div
      role="status"
      className="mx-auto mt-10 max-w-2xl border bg-background p-6 text-center md:p-10"
    >
      <p className="font-serif text-2xl text-primary">{b.done.title}</p>
      <p className="mt-6 text-sm text-muted-foreground">{b.done.number}</p>
      <p className="mt-1 font-serif text-3xl tracking-widest">{result.code}</p>
      <dl className="mx-auto mt-8 grid max-w-sm grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-left text-sm">
        <dt className="text-muted-foreground">{b.plan}</dt>
        <dd>{planName}</dd>
        <dt className="text-muted-foreground">{b.checkIn}</dt>
        <dd>{formatDate(result.checkIn, locale, true)}</dd>
        <dt className="text-muted-foreground">{b.checkOut}</dt>
        <dd>{formatDate(result.checkOut, locale, true)}</dd>
        <dt className="text-muted-foreground">{b.guests}</dt>
        <dd>{fill(b.guestsUnit, { n: result.guests })}</dd>
        <dt className="text-muted-foreground">{b.total}</dt>
        <dd>{formatYen(result.totalPrice, locale)}</dd>
      </dl>
      <div className="text-left">{notes}</div>
      <p className="mt-8 text-sm text-muted-foreground">{b.done.note}</p>
      <Link to={homePath} className={`${secondaryButton} mt-6 inline-flex`}>
        {b.done.backHome}
      </Link>
    </div>
  )
}

function Field({
  label,
  htmlFor,
  required,
  children,
}: {
  label: string
  htmlFor: string
  required?: string
  children: ReactNode
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="flex items-center gap-2 text-sm font-bold">
        {label}
        {required && (
          <span className="bg-primary/10 px-1.5 py-0.5 text-xs text-primary">{required}</span>
        )}
      </label>
      <div className="mt-2">{children}</div>
    </div>
  )
}

const inputClass =
  'w-full rounded-none border bg-background px-3 py-3 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/30'
const primaryButton =
  'mt-6 inline-flex h-12 w-full items-center justify-center gap-2 bg-accent px-6 text-sm font-bold text-accent-foreground transition hover:brightness-110 disabled:cursor-not-allowed disabled:bg-foreground/15 disabled:text-foreground/50'
const secondaryButton =
  'inline-flex h-12 items-center justify-center border bg-background px-6 text-sm transition hover:bg-secondary'
