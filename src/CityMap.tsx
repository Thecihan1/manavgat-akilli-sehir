import { useLanguage } from './lib/language'
import { useState } from 'react'
import { MapPin, X } from 'lucide-react'
import { statuses } from './lib/reports'
import { useReports } from './lib/useReports'
import { GroupPicker, ReportMap } from './ReportMap'
import { hasLocation, statusColors } from './lib/locations'
import { StatusBadge, SupportButton } from './ReportParts'

const types = [
  ['', 'Tüm tipler'], ['ariza', 'Arıza'], ['kayip_buluntu', 'Kayıp/Buluntu'],
  ['sokak_hayvani', 'Hayvan Dostu'], ['baskan_burada', 'Başkana Yaz'],
]

export default function CityMap() {
  const { copy } = useLanguage()
  const { reports, live, failed, updateVotes, retry } = useReports()
  const [status, setStatus] = useState('')
  const [type, setType] = useState('')
  const [ids, setIds] = useState<string[]>([])
  const [active, setActive] = useState('')
  const visible = (reports ?? []).filter(row => hasLocation(row)
    && (!status || row.status === status) && (!type || row.type === type))
  const group = visible.filter(row => ids.includes(row.id))
  const selected = group.find(row => row.id === active) ?? group[0]

  function select(next: string[]) {
    setIds(next)
    setActive(next[0] ?? '')
  }

  return (
    <section className="city-map">
      <div className="map-tools">
        <div className="mb-2 flex items-center justify-between px-4">
          <h1 className="text-base font-extrabold">{copy("Canlı Sorun Haritası")}</h1>
          <span className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
            <span className={`size-2 rounded-full ${live && !failed ? 'bg-leaf' : 'bg-amber-500'}`} />
            {reports ? copy('{count} bildirim', { count: visible.length }) : copy('Yükleniyor…')}
          </span>
        </div>
        <div className="filter-strip" role="group" aria-label={copy("Durum")}>
          {['', ...statuses].map(value => (
            <button key={value} aria-pressed={status === value} onClick={() => { setStatus(value); select([]) }}>
              {value && <span style={{ background: statusColors[value as keyof typeof statusColors] }} />}
              {copy(value || 'Tümü')}
            </button>
          ))}
        </div>
        <div className="filter-strip" role="group" aria-label={copy("Bildirim tipi")}>
          {types.map(([value, label]) => (
            <button key={value} aria-pressed={type === value} onClick={() => { setType(value); select([]) }}>
              {copy(label)}
            </button>
          ))}
        </div>
      </div>
      <div className="relative min-h-0 flex-1">
        <ReportMap reports={visible} onSelect={select} />
        {failed ? <button onClick={retry} className="map-note">{copy("Harita güncellenemedi. Tekrar dene")}</button>
          : reports && !visible.length && <p className="map-note">{copy("Bu filtrelerde konumlu bildirim yok.")}</p>}
        {selected && (
          <article className="map-detail panel" key={selected.id}>
            <button type="button" aria-label={copy("Kapat")} className="float-right ml-2 rounded-full bg-slate-100 p-2"
              onClick={() => select([])}><X size={17} /></button>
            <GroupPicker reports={group} selected={selected} onSelect={setActive} />
            <div className="flex items-center gap-3">
              {selected.image_url && <img alt="" src={selected.image_url} className="size-16 rounded-xl object-cover" />}
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-600">{copy(selected.category)}</p>
                <h2 className="my-1 font-extrabold wrap-anywhere">{selected.title}</h2>
                <p className="flex items-center gap-1 text-xs text-slate-600"><MapPin size={14} />{selected.neighborhood}</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-1 border-t border-slate-100 pt-3">
              <StatusBadge status={selected.status} />
              <SupportButton report={selected} onVote={updateVotes} />
            </div>
          </article>
        )}
      </div>
    </section>
  )
}
