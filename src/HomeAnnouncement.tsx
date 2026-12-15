import { ChevronRight, Siren } from 'lucide-react'
import { Link } from 'react-router-dom'
import { outages } from './city'
import { announcementLabels, useAnnouncements } from './lib/announcements'
import { useLanguage } from './lib/language'

export default function HomeAnnouncement() {
  const { t, copy } = useLanguage()
  const { rows, failed } = useAnnouncements()
  const notice = failed ? undefined : rows?.find(row => row.category === 'acil') ?? rows?.[0]
  if (!notice && !failed) return null

  return (
    <Link className="alert" to={outages.path}>
      <span className="rounded-full bg-red-100 p-2.5"><Siren size={22} /></span>
      <div className="min-w-0 wrap-anywhere">
        <h2>{notice ? copy(notice.title) : t('alert')}</h2>
        <p>{notice ? [copy(announcementLabels[notice.category]), notice.neighborhood, copy(notice.time_window)].join(' · ') : t('alertDescription')}</p>
      </div>
      <ChevronRight size={18} />
    </Link>
  )
}
