import { lazy, StrictMode, Suspense, type ReactElement } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { extraPages, languages, pagePath, sitePages, type LangCode, type PageKind } from './i18n'
import { AccessPage, FaqPage, GuidePageView, NewsPage, PlansPage, SightseeingPage, StoryPage } from './pages/GuidePages'
import { HomePage } from './pages/HomePage'
import { CuisinePage, FacilitiesPage, OnsenPage, RoomsPage } from './pages/StayPages'
import { ReservePage } from './ReservePage'
import { HomeA, pagesComponentsA, ReserveA } from './variants/A'
import { HomeB, pagesComponentsB, ReserveB } from './variants/B'
import { pagesA, pagesB, variantPath } from './variants/shared'
import { trackAnalytics } from './analytics'
import { trackVisits } from './visits'
import './index.css'

// 管理画面はお客様には不要なので、開いたときだけ読み込む
const AdminPage = lazy(() => import('./AdminPage').then((m) => ({ default: m.AdminPage })))

/** ページの種類 → 画面。URL は pagePath()（日本語は /rooms、英語は /en/rooms など） */
const pages: Record<PageKind, (props: { lang: LangCode }) => ReactElement | null> = {
  home: HomePage,
  rooms: RoomsPage,
  onsen: OnsenPage,
  cuisine: CuisinePage,
  facilities: FacilitiesPage,
  plans: PlansPage,
  access: AccessPage,
  sightseeing: SightseeingPage,
  guide: GuidePageView,
  faq: FaqPage,
  story: StoryPage,
  news: NewsPage,
  reserve: ReservePage,
}

/** この宿で使うページ（sitePages にないページ、たとえば温泉のない宿の onsen は作らない） */
const usedPages: PageKind[] = ['home', ...sitePages, ...extraPages, 'reserve']

/**
 * すべての言語 × すべてのページ。それ以外の URL は日本語のトップページ。
 * /admin は宿の方の管理画面（予約・お知らせ・プランと料金）
 */
const router = createBrowserRouter([
  ...languages.flatMap((lang) =>
    usedPages.map((page) => {
      const Page = pages[page]
      return { path: pagePath(lang.code, page), element: <Page lang={lang.code} /> }
    }),
  ),
  // 見比べるための別案（2026年12月16日〜）。A案＝星のや型（/a）、B案＝アマン型（/b）。C案は今のサイト（/）。/c は / へ
  ...languages.flatMap((lang) => [
    { path: variantPath(lang.code, 'a'), element: <HomeA lang={lang.code} /> },
    { path: variantPath(lang.code, 'a', 'reserve'), element: <ReserveA lang={lang.code} /> },
    ...pagesA.map((p) => {
      const Page = pagesComponentsA[p]!
      return { path: variantPath(lang.code, 'a', p), element: <Page lang={lang.code} /> }
    }),
    { path: variantPath(lang.code, 'b'), element: <HomeB lang={lang.code} /> },
    { path: variantPath(lang.code, 'b', 'reserve'), element: <ReserveB lang={lang.code} /> },
    ...pagesB.map((p) => {
      const Page = pagesComponentsB[p]!
      return { path: variantPath(lang.code, 'b', p), element: <Page lang={lang.code} /> }
    }),
    { path: `${lang.path === '/' ? '' : lang.path}/c`, element: <Navigate replace to={pagePath(lang.code)} /> },
  ]),
  {
    path: '/admin',
    element: (
      <Suspense fallback={null}>
        <AdminPage />
      </Suspense>
    ),
  },
  { path: '*', element: <HomePage lang="ja" /> },
])

// 見本サイトが開かれたかを記録する（営業用。src/visits.ts）
trackVisits(router)
// Google アナリティクス（全見本で1つのプロパティ。宿・案ごとに分けて見る。src/analytics.ts）
trackAnalytics(router)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
