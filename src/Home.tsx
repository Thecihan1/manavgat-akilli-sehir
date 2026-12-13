import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, Camera, ChevronRight, ClipboardList, Newspaper, Siren, Sparkles } from 'lucide-react'
import { agriculture, assistant, outages, shortcuts, stories } from './city'
import { useLanguage } from './lib/language'

function CityAssistant() {
  const { t } = useLanguage()
  return (
    <section className="intro" aria-label={t('assistantPrompt')}>
      <Link to={assistant.path} className="assistant panel">
        <span className="spark"><Sparkles size={23} /></span>
        <div>
          <h1>{t('assistantPrompt')}</h1>
          <p>{t('assistantExample')}</p>
        </div>
        <ArrowRight className="ml-auto text-leaf" size={20} />
      </Link>
    </section>
  )
}

function Alert() {
  const { t } = useLanguage()
  return (
    <Link className="alert" to={outages.path}>
      <span className="rounded-full bg-red-100 p-2.5"><Siren size={22} /></span>
      <div>
        <h2>{t('alert')}</h2>
        <p>{t('alertDescription')}</p>
      </div>
      <ChevronRight size={18} />
    </Link>
  )
}

function Actions() {
  const { t } = useLanguage()
  return (
    <nav aria-label={t('actions')} className="actions">
      <Link to="/bildir" className="report-action">
        <Camera size={26} /><ArrowRight size={18} />
        <strong>{t('reportAction')}</strong>
        <span>{t('reportHint')}</span>
      </Link>
      <Link to="/talepler" className="track-action">
        <ClipboardList size={26} /><ArrowRight size={18} />
        <strong>{t('trackAction')}</strong>
        <span>{t('trackHint')}</span>
      </Link>
    </nav>
  )
}

function QuickAccess() {
  const { t } = useLanguage()
  return (
    <section className="section">
      <h2>{t('quickAccess')}</h2>
      <div className="shortcuts">
        {shortcuts.map(({ label, path, icon: Icon, color }) => (
          <Link key={label} to={path}>
            <span className={`icon-disc ${color}`}><Icon size={26} /></span>
            <span>{t(label)}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}

export function News({ expanded = false }: { expanded?: boolean }) {
  const { t, copy } = useLanguage()
  return (
    <section className="section">
      <div className="flex items-center justify-between gap-1">
        <h2>{t('headline')}</h2>
        {!expanded && (
          <Link className="more" to="/gundem">{t('all')} <ChevronRight size={15} /></Link>
        )}
      </div>
      <div className={expanded ? 'mt-3 grid gap-4' : 'news-strip'}>
        {stories.map(({ slug, category, title, image }) => (
          <Link className="news-card" key={slug} to={`/gundem/${slug}`}>
            <img src={image} alt="" />
            <span className="category">
              {category === 'Etkinlik' ? <CalendarDays size={13} /> : <Newspaper size={13} />}
              {category === 'Etkinlik' ? t('event') : t('news')}
            </span>
            <h3>{copy(title)}</h3>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default function Home() {
  const { t } = useLanguage()
  return (
    <>
      <CityAssistant />
      <div className="home">
        <Alert />
        <Actions />
        <QuickAccess />
        <Link to={agriculture.path} className="panel mt-5 flex items-center gap-3 p-4 text-sm font-bold">
          <agriculture.icon size={22} className="text-emerald-700" /> {t('agriculture')}
          <ChevronRight className="ml-auto" size={17} />
        </Link>
        <News />
      </div>
    </>
  )
}
