import type { RoomType } from '../booking/rules'

/**
 * 1つの言語ぶんのサイトの文章。言語を足すときは、この形に合わせて ja.ts などと同じファイルを作る。
 * 宿泊プラン・料金・お知らせは宿の方が管理画面で変えるので、ここにはない（データベースにある）。
 */

/**
 * 宿のサイトに置けるページ（トップと予約ページ以外）。里山十帖のサイトの構成を参考にしている（マ・メゾンC案、2026年12月15日）
 *   story コンセプト（宿の物語）／cuisine お食事／onsen 温泉（温泉や特色のあるお風呂がある宿だけ）／rooms 客室／plans 宿泊プラン／
 *   facilities 館内／sightseeing 周辺を楽しむ／guide ご予約の前に／access 交通／faq よくある質問
 *   news 日々の便り（お知らせ）は、タブには出さず、どのページの下の帯・トップのカード・フッターから開く
 */
export type SitePage =
  | 'cuisine'
  | 'rooms'
  | 'plans'
  | 'facilities'
  | 'onsen'
  | 'sightseeing'
  | 'guide'
  | 'access'
  | 'faq'
  | 'story'
  | 'news'

/**
 * タブに出すページ。並び順がタブの順（里山十帖の順にならい、一番左にコンセプトを置く。Yuto の指示、2026年12月15日）。
 * 温泉の宿は 'cuisine'（お食事）の次に 'onsen' を入れ、Content の onsen を書き、写真の bath1・bath2 を入れる（Yuto の指示、2026年12月15日）
 */
export const sitePages: readonly SitePage[] = [
  'story',
  'cuisine',
  'rooms',
  'plans',
  'facilities',
  'sightseeing',
  'guide',
  'access',
  'faq',
]

/** タブの外のページ（トップのカード・フッターから開く） */
export const extraPages: readonly SitePage[] = ['news']

type Item = { label: string; value: string }

export interface Content {
  meta: { title: string; description: string }
  /** 画面の一番上に出す「見本サイトです」の表示 */
  demo: { notice: string }
  /** 宿の名前（ヘッダー・フッター） */
  innName: string
  /** 宿名の下とトップの写真に小さく出す地名の英字（例：HARA · YATSUGATAKE） */
  area: string
  /** タブ・フッターに出す各ページの名前（使わないページの分も書いておく。sitePages・extraPages にないページは出ない） */
  nav: { home: string } & Record<SitePage, string>
  /** 各ページの上の見出しと、ひとこと説明 */
  pages: Record<SitePage, { title: string; lead: string }>
  ui: {
    menu: string
    skip: string
    /** どのページにも出す予約ボタン（ヘッダー・スマホの画面下） */
    reserveCta: string
    /** 「くわしく見る」 */
    more: string
    /** 客室ごとの予約ボタン（「このお部屋の空室を見る」） */
    roomCta: string
    call: string
  }
  home: {
    /** 大きな写真に乗せる短い言葉（行ごと） */
    title: string[]
    /** 宿の方からのごあいさつ（里山十帖の開業の言葉の位置）。heading の \n はスマホだけの改行。signature は空欄なら出さない */
    message: { heading: string; body: string[]; signature: string }
    /** トップの縦に並ぶカードの短い説明（ページごと。書いたページだけカードを出す。並びは sitePages・extraPages の順） */
    cards: Partial<Record<SitePage, string>>
    /** 宿の場所（地名の見出しと、主な行き先からの時間） */
    location: { heading: string; rows: Item[] }
  }
  /** 宿の物語（里山十帖の「十の物語」の位置）。番号つきで、写真と左右交互に並べる。写真は StoryPage の storyPhotos の順 */
  story: { chapters: { title: string; body: string[] }[] }
  rooms: {
    labels: { size: string; beds: string; capacity: string; view: string; facilities: string }
    /** {price} が、その部屋のプランの一番安い料金に置き換わる */
    priceFrom: string
    items: {
      type: RoomType
      name: string
      text: string
      /** 分からない項目は空欄にする（表示しない） */
      size: string
      beds: string
      capacity: string
      view: string
      facilities: string[]
    }[]
    amenities: { heading: string; items: string[] }
  }
  /**
   * 温泉・お風呂のページ（sitePages に 'onsen' を入れた宿だけ。ない宿は書かない）
   * baths：浴場ごと（写真は前から bath1・bath2）。spring：泉質など。rules：入浴のきまり
   * kicker：ページの上の英字の添え字（省くと ONSEN。温泉ではないお風呂の宿は BATH など）
   */
  onsen?: {
    kicker?: string
    baths: { name: string; hours: string; text: string }[]
    spring: { heading: string; items: Item[]; note: string }
    rules: { heading: string; items: string[] }
  }
  cuisine: {
    /** 料理の約束（里山十帖の「料理十条」の位置）。公開情報で分かることだけを短い文で。空なら出さない */
    promises: string[]
    /** time が空欄なら時間は表示しない */
    meals: { name: string; style: string; time: string; text: string }[]
    menu: { heading: string; note: string; items: string[] }
    allergy: { heading: string; text: string }
  }
  /** 館内施設（共用の設備） */
  facilities: {
    /** hours が空欄なら時間は表示しない。写真があるのは前から順に（StayPages.tsx） */
    items: { name: string; hours: string; text: string }[]
  }
  plans: {
    note: string
    perPerson: string
    /** 表示できるプランがないとき */
    empty: string
    book: string
  }
  access: {
    address: string
    map: string
    routes: Item[]
    /** Google マップで検索する住所（番地まで） */
    mapQuery: string
    parking: { heading: string; text: string }
    shuttle: { heading: string; text: string }
  }
  sightseeing: {
    spots: { name: string; distance: string; text: string }[]
    course: { heading: string; lead: string; steps: { time: string; title: string; text: string }[] }
  }
  guide: {
    info: { heading: string; items: Item[] }
    cancel: { heading: string; items: Item[]; note: string }
    /** ご予約の前に知っておいていただきたいこと（トイレ・お風呂が共用など。正直に、短く）。空なら出さない */
    before: { title: string; text: string }[]
  }
  /** よくある質問（分類ごと。答えは開いたまま並べる） */
  faq: { groups: { heading: string; items: { q: string; a: string }[] }[] }
  /** 電話・オンラインでの予約の案内（各ページの下） */
  reserve: {
    heading: string
    lead: string
    phoneLabel: string
    phone: string
    hours: string
    online: string
    onlineNote: string
  }
  /**
   * 別案のトップの言葉（2026年12月16日〜。C案＝今のサイト（/）と見比べるため、同じ中身で A案（/a）・B案（/b）も出す）
   * a：星のや型。短い言葉と写真、表で見せる。hero は写真に乗せる短い言葉（1行11字まで）、concept はひとことのコンセプト、points は土地・宿・食などの小見出し3つ
   * b：アマン型。大きな写真と余白、短く静かな文（「佇む」「寛ぐ」など）。intro は宿名の下の紹介（2〜3文）。締めは closingTitle（見出し）と closingBody（1〜2文）。hero・closing は closingTitle・closingBody を書かない宿だけ締めに出る（書いた宿では画面に出ない）
   * どれも公開情報で確かめた事実だけで書く。誇張しない
   */
  variants: {
    /**
     * A案（星のや）の言葉（星のやの置き方：トップは「ひとこと＋1文」、特長3つは見出しだけ、客室は「ひとこと＋1文」と部屋ごとに1文、基本情報は短い値）
     * points の body は A案のトップには出さない（星のやの特長は見出しだけ）。
     * roomsCatch・roomsLead：客室の区切りのひとことと説明。roomText：部屋のカードの1文（部屋が1つの宿）。info：基本情報（項目と短い値）
     * （省くと C案と同じ文を使う）
     */
    a: {
      hero: string[]
      concept: string
      points: { title: string; body: string }[]
      roomsCatch?: string
      roomsLead?: string
      roomText?: string
      info?: { label: string; value: string }[]
      /** ヘッダーの丸い印の字（1〜2字）。省くと宿名から「民宿」などを除いた最初の字。地名・カタカナ1字など宿を表さない字になるときに書く（日本語のものを英語のページでも使う） */
      mark?: string
    }
    /**
     * B案（アマン）の言葉。roomText：客室の説明。articles：トップの記事（宿泊プラン・お食事・温泉／館内・過ごし方）の題と文
     * （省くと C案と同じ文を使う）
     */
    b: {
      hero: string
      intro: string
      closing: string
      roomText?: string
      /** 締めの見出しと、短い段落（アマンの「東京の中心に佇む、サンクチュアリ」と4つの段落の位置） */
      closingTitle?: string
      closingBody?: string[]
      articles?: Partial<Record<'plans' | 'cuisine' | 'onsen' | 'facilities' | 'sightseeing', { title: string; text: string }>>
    }
    /** C案（里山十帖）のトップのカードのひとこと（里山十帖の短い一文の形）。省くと home.cards */
    c?: { cards?: Partial<Record<SitePage | 'news', string>> }
  }
  /** お知らせ（トップページの欄と、/news の一覧ページ） */
  news: {
    heading: string
    /** ページの下の「日々の便り」の帯の説明 */
    lead: string
    more: string
    empty: string
    back: string
    loadFailed: string
  }
  footer: { credit: string; sitemap: string }
  /** 予約ページ（/reserve など） */
  booking: {
    title: string
    lead: string
    demoNote: string
    steps: [string, string, string]
    plan: string
    guests: string
    /** {n} が人数に置き換わる */
    guestsUnit: string
    calendarHelp: string
    pickCheckOut: string
    legend: { available: string; few: string; full: string; closed: string }
    prevMonth: string
    nextMonth: string
    checkIn: string
    checkOut: string
    /** {n} が泊数に置き換わる */
    nights: string
    maxNights: string
    notSelected: string
    total: string
    /** {price}・{guests}・{nights} が置き換わる */
    breakdown: string
    /** 1室（1棟）ごとの料金のプランの内訳。{price}・{nights} が置き換わる（省くと breakdown） */
    breakdownRoom?: string
    /** 合計の下の一言（お子さまの料金・宿泊税など、合計に入っていないもの）。分かっていることだけ書く */
    priceNote?: string
    /** 確認の画面と受け付けたあとに出す、ご予約の前に知っておいてほしいこと（お支払い・キャンセル・このあとの流れ）。宿の決まりで分かっていることだけ書く */
    notes?: string[]
    /** notes の見出し（省くと「ご予約の前にご確認ください」） */
    notesTitle?: string
    toGuestInfo: string
    /** 日程を選ぶ前、次へ進むボタンの下に出す一言 */
    pickDatesHint: string
    back: string
    toConfirm: string
    submit: string
    submitting: string
    required: string
    form: {
      name: string
      namePlaceholder: string
      email: string
      phone: string
      arrival: string
      arrivalUndecided: string
      message: string
      messagePlaceholder: string
    }
    confirmTitle: string
    /** 選んだ日程に予約できない日があるとき */
    unavailable: string
    done: { title: string; number: string; note: string; backHome: string }
    errors: {
      loadFailed: string
      full: string
      invalid: string
      generic: string
    }
  }
}
