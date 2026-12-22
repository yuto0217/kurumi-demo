import { useEffect, useRef, useState, type ReactNode, type SVGProps } from 'react'

/** 画面に入ったかどうか（一度入ったら、そのまま） */
function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return [ref, visible] as const
}

/** スクロールして画面に入ったら、ふわっと表示する（動きを減らす設定のときは CSS 側で止める）。delay はミリ秒 */
export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const [ref, visible] = useInView<HTMLDivElement>()
  return (
    <div ref={ref} className={`reveal ${visible ? 'reveal-visible' : ''} ${className}`} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>
      {children}
    </div>
  )
}

/**
 * 写真。画面に入ったら、幕が上がるように現れる（className は外側の枠に付ける。aspect-[4/3] など）。
 * 写真の上に重ねる文字などは children に入れる
 */
export function Photo({ src, className = '', imgClassName = '', children }: { src: string; className?: string; imgClassName?: string; children?: ReactNode }) {
  const [ref, visible] = useInView<HTMLDivElement>()
  return (
    <div ref={ref} className={`photo-reveal relative overflow-hidden bg-secondary ${visible ? 'photo-reveal-visible' : ''} ${className}`}>
      <img src={src} alt="" loading="lazy" decoding="async" className={`absolute inset-0 size-full object-cover ${imgClassName}`} />
      {children}
    </div>
  )
}

/** セクションの見出し（明朝体の見出し。kicker を渡すと上に小さな英字を出す。日本語のページでは英字を出さない決まりなので、ふつうは渡さない） */
export function Heading({
  kicker,
  title,
  lead,
  align = 'center',
  tone = 'light',
  as: Tag = 'h2',
}: {
  /** 英字の添え字。日本語のページには英語のラベルを出さないため、ふつうは渡さない */
  kicker?: string
  title: string
  lead?: string
  align?: 'center' | 'left'
  tone?: 'light' | 'dark'
  /** ページの一番上の見出しのときは h1 */
  as?: 'h1' | 'h2'
}) {
  const center = align === 'center'
  return (
    <div className={`${center ? 'text-center' : ''} ${tone === 'dark' ? 'on-dark' : ''}`}>
      {kicker && <p className="kicker">{kicker}</p>}
      <Tag className={`${kicker ? 'mt-3' : ''} font-serif text-2xl leading-relaxed font-medium md:text-3xl`}>
        <Phrases text={title} />
      </Tag>
      <span aria-hidden="true" className={`heading-rule mt-5 block h-px w-12 bg-current ${center ? 'mx-auto' : ''}`} />
      {lead && (
        <p
          className={`mt-6 max-w-2xl text-base leading-loose ${center ? 'mx-auto' : ''} ${
            tone === 'dark' ? 'text-ink-foreground/80' : 'text-muted-foreground'
          }`}
        >
          <KeepWords text={lead} />
        </p>
      )}
    </div>
  )
}

const iconPaths = {
  calendar: (
    <>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" />
    </>
  ),
  moon: <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z" />,
  search: (
    <>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" />
    </>
  ),
  chevronDown: <path d="m6 9 6 6 6-6" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M18 6 6 18M6 6l12 12" />,
  phone: (
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
  ),
  mapPin: (
    <>
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" />
      <circle cx="12" cy="10" r="3" />
    </>
  ),
  check: <path d="M20 6 9 17l-5-5" />,
  arrowRight: <path d="M5 12h14m-6-6 6 6-6 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  chevronRight: <path d="m9 6 6 6-6 6" />,
  chevronLeft: <path d="m15 6-6 6 6 6" />,
  expand: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  bed: (
    <>
      <path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5" />
      <circle cx="7" cy="11" r="1.6" />
    </>
  ),
  utensils: <path d="M6 3v8a2 2 0 0 0 2 2v8M10 3v8a2 2 0 0 1-2 2M8 3v6M17 21V3c-2 1-3 3.5-3 7 0 1.5 1 2.5 3 2.5" />,
  bath: (
    <>
      <path d="M4 12h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" />
      <path d="M6 12V5.5A2.5 2.5 0 0 1 10.5 4M7 20l-1 2M17 20l1 2" />
    </>
  ),
  car: (
    <>
      <path d="M5 16V11l2-5h10l2 5v5M3 16h18v3H3zM5 11h14" />
      <circle cx="7.5" cy="13.5" r=".5" />
      <circle cx="16.5" cy="13.5" r=".5" />
    </>
  ),
  card: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M2 10h20M6 15h4" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4M12 8h.01" />
    </>
  ),
  door: (
    <>
      <path d="M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17M3 21h18" />
      <circle cx="15" cy="12" r=".6" />
    </>
  ),
  area: <path d="M4 4h16v16H4zM4 9h5M15 20v-5h5" />,
}

export type IconName = keyof typeof iconPaths

export function Icon({ name, className = 'size-5', ...props }: { name: IconName } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {iconPaths[name]}
    </svg>
  )
}

/**
 * 日本語の文章で、漢字の続き（宮之浦岳など）とカタカナの続き（スーパーなど）の途中で改行しないようにする。
 * word-break: auto-phrase は Chrome・Edge でしか効かないため、Safari などでも効くよう語ごとに折り返しを止める
 */
export function KeepWords({ text }: { text: string }) {
  const parts = text.split(/([\p{Script=Han}々〆]{2,8}|[\p{Script=Katakana}ー]{2,10})/u)
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="whitespace-nowrap">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  )
}

/**
 * 日本語の文を文節のまとまりで折り返す（文節の途中で改行しない）。
 * Intl.Segmenter で単語に分け、ひらがなで始まる語は前の語につなげ、読点・句点の後と、漢字・カタカナ・かぎかっこで始まる語の前だけで改行できるようにする。
 * 英語など空白のある文や、Intl.Segmenter のないブラウザは KeepWords のまま。41字以上の長い本文は、ふつうに折り返す（幅いっぱいに流す）。
 */
export function Phrases({ text }: { text: string }) {
  // 日本語を含まない文（英語）と、Intl.Segmenter のないブラウザは KeepWords のまま
  if (!/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u.test(text) || typeof Intl === 'undefined' || !('Segmenter' in Intl)) return <KeepWords text={text} />
  // 長い本文（41字以上）は、文節でまとめず、ふつうの日本語の組み方で画面の幅いっぱいまで流し、行の右端をそろえる。
  // 文節でまとめると、iPhone で「山を／眺めながら」のように行の途中で短く切れるため（Yuto の指示、2026年12月18日）
  // 「2,156m」「10時」のような数字と単位、短いカタカナの語、「飛騨牛」「岩魚」のような3字までの漢字の語、「※」と次の字、「お知らせ」「ご予約」のような「お・ご」で始まる語は離さない。最後の行が1〜2字だけにならないよう、終わりの4字も離さない
  if (text.length > 40) {
    // 終わりは、最後の文節（ひらがなの続き）までを離さない（「ありま／せん）。」「してい／ません。」と切れないように。最大12字。「お出しします。」「楽しめます。」のように、前の漢字・カタカナの語も一緒にする）
    const group = text.match(/[（「][^（）「」]{1,16}[）」][。、]?$/u)?.[0].length ?? 0
    const tail = group > 4 ? Math.min(group + 4, text.length) : Math.min(12, Math.max(4, text.match(/(?:[\p{Script=Han}々]{1,4}|[\p{Script=Katakana}ー]{1,8})?[\p{Script=Hiragana}）」。、]*$/u)?.[0].length ?? 4))
    const body = text.slice(0, -tail)
    // 「（食堂を除く）」「「聖の湯」」のような16字までのかっこの中も、途中で切らない
    const parts = body.split(/([（「][^（）「」]{1,16}[）」][。、]?|[おご]\p{Script=Han}{1,2}\p{Script=Hiragana}{0,2}|[0-9０-９][0-9０-９,.]*(?:[a-zA-Z%]{1,2}|\p{Script=Han}{1,2})?|(?<![\p{Script=Katakana}ー])[\p{Script=Katakana}ー]{2,8}(?![\p{Script=Katakana}ー])|(?<![\p{Script=Han}々])[\p{Script=Han}々]{2,3}(?![\p{Script=Han}々])|※\s?.)/u)
    // 1つの span にまとめる（flex の中に置いても、語ごとに別の箱にならないように）
    return (
      <span>
        {parts.map((x, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{x}</span> : x))}
        <span className="whitespace-nowrap">{text.slice(-tail)}</span>
      </span>
    )
  }
  // 文が2つ以上あるときは、文（「。」）ごとにまとめる（「…露天風呂です。山を／眺めながら…」のように、次の文の頭だけが行の終わりに残らないように）
  // 1つの文が1行に入らないほど長い（23字以上）ときは、まとめると文の終わりの行が短く残るため、ふつうに続けて折り返す
  const sentences = text.split(/(?<=。)(?=.)/u)
  if (sentences.length > 1 && sentences.every((x) => x.length <= 22))
    return (
      <span>
        {sentences.map((x, i) => (
          <span key={i} className="inline-block">
            <Phrases text={x} />
          </span>
        ))}
      </span>
    )
  const chunks: string[] = []
  // 「（食堂を除く）」「「聖の湯」」のような16字までのかっこの中では切らない
  const groups = [...text.matchAll(/[（「][^（）「」]{1,16}[）」]/gu)].map((m) => [m.index, m.index + m[0].length])
  for (const { segment, index } of new Intl.Segmenter('ja', { granularity: 'word' }).segment(text)) {
    const inGroup = groups.some(([a, b]) => index > a && index < b)
    const prev = chunks[chunks.length - 1]
    const last = prev?.slice(-1) ?? ''
    const first = segment.charAt(0)
    const startsWord = /[\p{Script=Han}\p{Script=Katakana}「『]/u.test(first) || (/^[おご](?!ざ)/u.test(segment) && /[にをはがでとへの]/.test(last)) || /^[おご]\p{Script=Han}/u.test(segment)
    const sameScript =
      (/\p{Script=Han}/u.test(last) && /\p{Script=Han}/u.test(first)) ||
      (/[\p{Script=Katakana}ー]/u.test(last) && /[\p{Script=Katakana}ー]/u.test(first))
    // 「バス・トイレ」「猫・小動物」のような短い語の並びは、中黒の後で切らない
    const shortAfterDot = last === '・' && segment.length <= 4 && prev.length <= 8
    // 「8,800円」「約15分」のように、数字の後の単位では切らない
    const afterNumber = /[0-9０-９]/.test(last)
    // 「ファミリー風呂」「ロフト付き」のように、カタカナの後の短い漢字の語では切らない
    const shortHanAfterKana = /[\p{Script=Katakana}ー]/u.test(last) && /\p{Script=Han}/u.test(first) && segment.length <= 2
    // 「お子さま連れ」「楽しみ方」「盛り付け」「お召し上がり」のように、かなの後に続く語の一部（連れ・方・付け・上がり など）では切らない
    const suffixAfterKana = /[\p{Script=Hiragana}\p{Script=Katakana}ー]/u.test(last) && /^(連れ|付|向け|込|方|様|上|合|直|続|変わ|着|継|流|焼|出|先|平|場|口)/u.test(segment)
    const canBreak =
      prev !== undefined && !inGroup && (/[、。」』）]/.test(last) ? !/^[、。」』）]/.test(segment) : startsWord && !sameScript && !shortAfterDot && !afterNumber && !shortHanAfterKana && !suffixAfterKana && !/[「『（おご※]/.test(last))
    if (prev === undefined || canBreak) chunks.push(segment)
    else chunks[chunks.length - 1] = prev + segment
  }
  return (
    <span style={{ wordBreak: 'keep-all', overflowWrap: 'anywhere' }}>
      {chunks.map((c, i) => (
        <span key={i}>
          {i > 0 && <wbr />}
          {/※/u.test(c) ? (
            // 「※」と次の字は離さない（keep-all でも記号の後では折り返されるため）
            c.split(/(※\s?.)/u).map((x, j) => (j % 2 ? <span key={j} className="whitespace-nowrap">{x}</span> : <NoBreakParen key={j} text={x} />))
          ) : (
            <NoBreakParen text={c} />
          )}
        </span>
      ))}
    </span>
  )
}

/**
 * 見出し用：「、」「。」「・」の後で区切り、区切りごとにまとめて折り返す（「北アルプスのふもと、新平湯の / 湯の里」のような改行を防ぐ）。
 * 1つの区切りが1行に入らないときだけ、その中で文節ごとに折り返す。英語は Phrases のまま
 */
export function Lines({ text }: { text: string }) {
  if (!/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u.test(text)) return <Phrases text={text} />
  // 「内湯・」のような3字までの区切りは、次の区切りとつなぐ（「内湯・／岩の露天風呂」と切れないように）
  const parts = text.split(/(?<=[、。・])/u).reduce<string[]>((acc, x) => {
    const prev = acc[acc.length - 1]
    if (prev !== undefined && prev.length <= 3) acc[acc.length - 1] = prev + x
    else acc.push(x)
    return acc
  }, [])
  // 区切りが長い（21字以上）ときは、区切りでまとめると行が短く切れるため、ふつうに折り返す
  if (parts.length < 2) return <Phrases text={text} />
  if (parts.some((x) => x.length > 20)) {
    // 中央そろえの説明文は、文（「。」）ごとにまとめ、文の中は文節で折り返す（「大滝を照／らす」のような切れ方を防ぐ）
    const sentences = text.split(/(?<=。)(?=.)/u)
    if (sentences.length < 2 || sentences.some((x) => x.length > 30)) return <Phrases text={text} />
    return (
      <span>
        {sentences.map((x, i) => (
          <span key={i} className="inline-block">
            <Phrases text={x} />
          </span>
        ))}
      </span>
    )
  }
  return (
    <>
      {parts.map((part, i) => (
        <span key={i} className="inline-block">
          <Phrases text={part} />
        </span>
      ))}
    </>
  )
}

/** 「冷蔵庫（空）」「露天風呂（男女各1）」のように、かっこの前の語とかっこの中は離さない */
function NoBreakParen({ text }: { text: string }) {
  const parts = text.split(/([^・、。\s（）]{1,6}（[^）]{0,10}）[。、]?)/u)
  if (parts.length < 2) return <>{text}</>
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="whitespace-nowrap">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  )
}

/** 宿名：空白で区切った語ごとにまとめて折り返す（「ペンション＆コテージア／ザミ」と語の途中で切れないように） */
export function InnName({ name }: { name: string }) {
  const words = name.split(/[\s　]+/u)
  return (
    <>
      {words.map((x, i) => (
        <span key={i}>
          {i > 0 && ' '}
          <span className="inline-block">{x}</span>
        </span>
      ))}
    </>
  )
}
