import { lazy, Suspense } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { ArrowLeft, Construction } from 'lucide-react'
import { stories } from './city'
import LanguageProvider from './LanguageProvider'
import { useLanguage } from './lib/language'
import CitizenLayout from './CitizenLayout'
import Home, { News } from './Home'

const ReportForm = lazy(() => import('./ReportForm'))
const ReportList = lazy(() => import('./ReportList'))

function BackHome() {
  const { t } = useLanguage()
  return (
    <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700">
      <ArrowLeft size={17} /> {t('home')}
    </Link>
  )
}

function NotFound() {
  const { t } = useLanguage()
  return (
    <div className="p-5">
      <BackHome />
      <section className="panel mt-5 flex flex-col items-center px-4 py-12 text-center">
        <span className="icon-disc bg-slate-100 text-slate-600"><Construction /></span>
        <h1 className="mt-4 text-xl font-extrabold">{t('missing')}</h1>
      </section>
    </div>
  )
}

function Loading({ label }: { label?: string }) {
  const { copy } = useLanguage()
  return <p className="p-5" role="status">{copy(label ?? 'Yükleniyor…')}</p>
}

function Story({ story }: { story: typeof stories[number] }) {
  const { copy } = useLanguage()
  return (
    <div className="p-5">
      <BackHome />
      <article className="panel mt-5 overflow-hidden">
        <img className="aspect-video w-full object-cover" src={story.image} alt="" />
        <div className="p-5">
          <span className="text-xs font-bold text-emerald-700">{copy(story.category)} · {copy('Demo')}</span>
          <h1 className="my-3 text-xl leading-tight font-extrabold">{copy(story.title)}</h1>
          <p className="text-sm leading-relaxed text-slate-600">{copy(story.description)}</p>
        </div>
      </article>
    </div>
  )
}

const Admin = lazy(() => import('./Admin'))
const CityMap = lazy(() => import('./CityMap'))
const Mayor = lazy(() => import('./Mayor'))
const Agriculture = lazy(() => import('./Agriculture'))
const Outages = lazy(() => import('./Outages'))
const Assistant = lazy(() => import('./Assistant'))
const Services = lazy(() => import('./Services'))
const ServiceDetail = lazy(() => import('./ServiceDetail'))

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
      <Routes>
        <Route path="/admin" element={<Suspense fallback={<Loading label="Yönetim paneli yükleniyor…" />}><Admin /></Suspense>} />
        <Route element={<CitizenLayout />}>
          <Route index element={<Home />} />
          <Route path="/baskan" element={<Suspense fallback={<Loading label="Başkan Burada yükleniyor…" />}><Mayor /></Suspense>} />
          <Route path="/tarim" element={<Suspense fallback={<Loading label="Tarım ve hava yükleniyor…" />}><Agriculture /></Suspense>} />
          <Route path="/kesintiler" element={<Suspense fallback={<Loading label="Kesintiler yükleniyor…" />}><Outages /></Suspense>} />
          <Route path="/harita" element={<Suspense fallback={<Loading label="Harita yükleniyor…" />}><CityMap /></Suspense>} />
          <Route path="/bildir" element={<Suspense fallback={<Loading label="Form yükleniyor…" />}><ReportForm /></Suspense>} />
          <Route path="/talepler" element={<Suspense fallback={<Loading label="Talepler yükleniyor…" />}><ReportList /></Suspense>} />
          <Route path="/asistan" element={<Suspense fallback={<Loading />}><Assistant /></Suspense>} />
          <Route path="/hizmetler" element={<Suspense fallback={<Loading />}><Services /></Suspense>} />
          <Route path="/hizmetler/:service" element={<Suspense fallback={<Loading />}><ServiceDetail /></Suspense>} />
          <Route path="/gundem" element={
            <div className="p-5"><BackHome /><News expanded /></div>
          } />
          {stories.map(story => (
            <Route key={story.slug} path={`/gundem/${story.slug}`} element={<Story story={story} />} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      </BrowserRouter>
    </LanguageProvider>
  )
}
