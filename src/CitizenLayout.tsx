import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ChevronDown, ChevronRight, Globe, House, Plus, X } from 'lucide-react'
import { map, mayor, reportKinds, services } from './city'
import { languages, useLanguage, type Language, type Message } from './lib/language'

const reportLabels = {
  ariza: 'reportDamage', kayip_buluntu: 'lost', sokak_hayvani: 'animals', baskan_burada: 'writeMayor',
} satisfies Record<typeof reportKinds[number]['type'], Message>

const tabs = [
  { path: '/', label: 'home', icon: House },
  { ...map, label: 'map' },
  { ...mayor, label: 'mayor' },
  { ...services, label: 'services' },
] as const

function Header() {
  const { language, setLanguage, t } = useLanguage()

  return (
    <header className="app-header">
      <div className="toolbar">
        <Link to="/" className="brand">
          <img width="38" height="38" src="/favicon.svg" alt="" />
          <span>Manavgat <small>{t('brand')}</small></span>
        </Link>
        <label className="language">
          <Globe size={15} /> {language} <ChevronDown size={12} />
          <select aria-label={t('language')} value={language} onChange={event => setLanguage(event.target.value as Language)}>
            {languages.map(code => <option key={code}>{code}</option>)}
          </select>
        </label>
        <Link className="admin-button" to="/admin">{t('admin')}</Link>
      </div>
    </header>
  )
}

function Navigation() {
  const { t } = useLanguage()
  const sheet = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)

  return (
    <>
      <nav className="navbar" aria-label={t('navigation')}>
        {tabs.slice(0, 2).map(tab => <Tab key={tab.path} tab={tab} />)}
        <button className="quick-action" onClick={() => {
          sheet.current?.showModal()
          setOpen(true)
        }} aria-haspopup="dialog" aria-expanded={open}>
          <span className="quick-action-icon" aria-hidden="true"><Plus size={30} strokeWidth={2.3} /></span>
          <span className="nav-label whitespace-nowrap text-[10px] leading-tight sm:text-[11px]">{t('quickReport')}</span>
        </button>
        {tabs.slice(2).map(tab => <Tab key={tab.path} tab={tab} />)}
      </nav>
      <dialog className="report-sheet" ref={sheet} aria-labelledby="report-title"
        onClose={() => setOpen(false)}
        onClick={event => { if (event.target === event.currentTarget) sheet.current?.close() }}>
        <div className="sheet-content">
          <div className="mx-auto h-1 w-10 rounded-full bg-slate-200" />
          <div className="my-3 flex items-center justify-between">
            <h2 id="report-title" className="text-xl font-extrabold">{t('sheetTitle')}</h2>
            <button className="rounded-full bg-slate-100 p-2" aria-label={t('close')} onClick={() => sheet.current?.close()}>
              <X size={20} />
            </button>
          </div>
          {reportKinds.map(({ type, color, icon: Icon }) => (
            <Link key={type} to={`/bildir?tip=${type}`} onClick={() => sheet.current?.close()}
              className="flex items-center gap-3 border-t border-slate-100 py-3 text-sm font-bold hover:text-leaf">
              <span className={`rounded-2xl p-3 ${color}`}><Icon size={22} /></span>
              {t(reportLabels[type])}
              <ChevronRight className="ml-auto text-slate-400" size={18} />
            </Link>
          ))}
        </div>
      </dialog>
    </>
  )
}

function Tab({ tab: { path, label, icon: Icon } }: { tab: typeof tabs[number] }) {
  const { t } = useLanguage()
  return (
    <NavLink to={path} end={path !== '/hizmetler'}>
      <Icon size={23} /><span className="nav-label whitespace-nowrap text-[10px] leading-tight sm:text-[11px]">{t(label)}</span>
    </NavLink>
  )
}

export default function CitizenLayout() {
  const { key } = useLocation()
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    main.current?.scrollTo(0, 0)
  }, [key])

  return (
    <div className="desktop">
      <div className="phone mx-auto min-h-screen max-w-[430px] shadow-2xl">
        <Header />
        <main className="content" ref={main}>
          <Outlet />
        </main>
        <Navigation />
      </div>
    </div>
  )
}
