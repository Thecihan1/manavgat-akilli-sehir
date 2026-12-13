import { useState } from 'react'
import { ChevronRight, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from './lib/language'
import { serviceGroups } from './lib/services'
import { normalize } from './lib/text'

export default function Services() {
  const { t } = useLanguage()
  const [search, setSearch] = useState('')
  const terms = normalize(search.trim()).split(/\s+/).filter(Boolean)
  const groups = serviceGroups.map(group => ({
    ...group,
    services: group.services.filter(service => {
      const text = normalize([t(group.title), t(service.title), service.keywords].join(' '))
      return terms.every(term => text.includes(term))
    }),
  })).filter(group => group.services.length)

  return (
    <div className="report-page grid gap-5">
      <h1 className="text-xl font-extrabold tracking-tight">{t('services')}</h1>
      <label className="relative block">
        <Search size={18} className="absolute top-3.5 left-3 text-slate-500" />
        <input type="search" className="field search-field" value={search} onChange={event => setSearch(event.target.value)}
          aria-label={t('serviceSearch')} placeholder={t('serviceSearch')} />
      </label>
      {!groups.length && <p role="status" className="panel p-4 text-sm text-slate-600">{t('serviceEmpty')}</p>}
      {groups.map(({ title, icon: Icon, services, color }) => (
        <section key={title} aria-labelledby={title} className="panel overflow-hidden">
          <h2 id={title} className={`flex items-center gap-2 px-4 py-3 text-sm font-extrabold ${color}`}><Icon size={19} /> {t(title)}</h2>
          <ul className="divide-y divide-slate-100 px-4">
            {services.map(service => (
              <li key={service.path}>
                <Link to={service.path} className="flex min-h-12 items-center gap-3 py-3 text-sm font-bold hover:text-emerald-800">
                  <service.icon size={18} className="text-sea" /> <span>{t(service.title)}</span>
                  <ChevronRight size={16} className="ml-auto text-slate-500" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <footer className="py-3 text-center">
        <Link to="/admin" className="inline-flex min-h-10 items-center px-3 text-xs font-semibold text-slate-600 underline-offset-4 hover:underline">
          {t('staffLogin')}
        </Link>
      </footer>
    </div>
  )
}
