import { useEffect, useRef, useState } from 'react'
import { Camera, Check, MapPin, ThumbsUp, Trash2, X } from 'lucide-react'
import { date, deleteReport, saveResolution, statuses, trackingCode, uploadPhoto, type Report } from './lib/reports'
import { useReportPhoto } from './lib/useReportPhoto'
import { GroupPicker, MiniMap } from './ReportMap'
import { ReportPhotos, StatusBadge } from './ReportParts'
import { reportKinds } from './city'

export default function ReportDrawer({ report, group, choose, close, onSaved }: {
  report: Report
  group: Report[]
  choose: (id: string) => void
  close: () => void
  onSaved: (changes: Partial<Report> | null) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [draft, setDraft] = useState<Report['status'] | null>(null)
  const { photo, preview, preparing, failed, select } = useReportPhoto()
  const uploaded = useRef<string | undefined>(undefined)
  const [confirm, setConfirm] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const status = draft ?? report.status

  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])

  function selectPhoto(file: File | null) {
    setError('')
    if (file && (!file.type.startsWith('image/') || file.type === 'image/svg+xml')) {
      setError('Lütfen bir fotoğraf dosyası seçin.')
      return
    }
    uploaded.current = undefined
    select(file)
  }

  async function apply(remove: boolean) {
    if (busy || (!remove && (preparing || failed))) return
    setBusy(true)
    setError('')
    try {
      if (remove) {
        await deleteReport(report.id)
        onSaved(null)
      } else {
        if (photo && !uploaded.current) uploaded.current = await uploadPhoto(photo)
        const changes = await saveResolution(report, status, uploaded.current)
        onSaved(changes)
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'İşlem tamamlanamadı.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <dialog className="report-drawer" ref={dialog} aria-labelledby="drawer-title"
      onCancel={event => { event.preventDefault(); if (!busy) close() }}
      onClick={event => { if (!busy && event.target === event.currentTarget) close() }}>
      <div className="flex min-h-full flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <p className="text-xs font-bold text-slate-500">#{trackingCode(report.id)} · {date.format(new Date(report.created_at))}</p>
            <h2 id="drawer-title" className="mt-1 text-xl font-extrabold">Bildirim detayı</h2>
          </div>
          <button type="button" aria-label="Kapat" className="rounded-full bg-slate-100 p-2" onClick={close} disabled={busy}><X size={20} /></button>
        </header>
        <fieldset className="min-w-0 space-y-4 p-6" disabled={busy}>
          <GroupPicker reports={group} selected={report} onSelect={choose} />
          <div className="flex items-center justify-between">
            <StatusBadge status={report.status} />
            <span className="flex items-center gap-1.5 text-xs font-bold"><ThumbsUp size={15} />{report.upvotes} destek</span>
          </div>
          <div>
            <p className="text-xs font-bold text-emerald-700">{reportKinds.find(k => k.type === report.type)?.label} · {report.category}</p>
            <h3 className="mt-1 text-lg font-extrabold wrap-anywhere">{report.title}</h3>
            <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-slate-600 wrap-anywhere">{report.description || 'Açıklama girilmemiş.'}</p>
          </div>
          <div className="overflow-hidden rounded-xl"><ReportPhotos report={report} /></div>
          <p className="flex items-center gap-1.5 text-sm font-bold"><MapPin size={16} />{report.neighborhood || 'Mahalle belirtilmedi'}</p>
          <MiniMap report={report} />
          <label className="block">
            <span className="field-title">Durum güncelle</span>
            <select className="field" value={status} onChange={e => setDraft(e.target.value as Report['status'])}>
              {statuses.map(value => <option key={value}>{value}</option>)}
            </select>
          </label>
          {preview ? (
            <div className="relative">
              <img src={preview} className="max-h-52 w-full rounded-xl object-contain" alt="Çözüm fotoğrafı önizlemesi" />
              <button aria-label="Seçimi kaldır" className="absolute top-1 right-1 rounded-full bg-white p-2 shadow"
                onClick={() => selectPhoto(null)}><X size={17} /></button>
            </div>
          ) : (
            <label className="photo-upload">
              <Camera size={20} />Çözüm Fotoğrafı Yükle
              <input type="file" className="sr-only" accept="image/*" disabled={preparing} onChange={event => {
                const file = event.target.files?.[0]
                if (file) selectPhoto(file)
                event.target.value = ''
              }} />
            </label>
          )}
          {preparing && <p className="text-sm text-slate-600" role="status">Fotoğraf hazırlanıyor…</p>}
          {failed && <>
            <p className="error-box" role="alert">Fotoğraf hazırlanamadı. JPG veya PNG biçiminde başka bir fotoğraf seçin.</p>
            <button type="button" className="text-sm font-bold text-emerald-700" onClick={() => selectPhoto(null)}>Fotoğrafı kaldır</button>
          </>}
          {confirm ? (
            <div className="rounded-xl bg-red-50 p-4 text-sm text-red-900" role="alert">
              <p className="font-bold">#{trackingCode(report.id)} kodlu kayıt kalıcı olarak silinsin mi?</p>
              <p className="mt-1">Bu işlem geri alınamaz. Yüklenmiş fotoğraflar depoda kalır.</p>
              <div className="mt-4 flex items-center justify-between font-bold">
                <button onClick={() => setConfirm(false)}>Vazgeç</button>
                <button className="rounded-xl bg-red-700 px-4 py-2 text-white" onClick={() => apply(true)}>Evet, kaydı sil</button>
              </div>
            </div>
          ) : (
            <>
              <button className="primary-button" onClick={() => apply(false)} disabled={preparing || failed || (!photo && status === report.status)}>
                <Check size={18} />{busy ? 'Kaydediliyor…' : 'Değişiklikleri Kaydet'}
              </button>
              <button className="mx-auto flex items-center gap-2 p-2 text-sm font-bold text-red-700" onClick={() => setConfirm(true)}>
                <Trash2 size={16} /> Kaydı Sil
              </button>
            </>
          )}
          {error && <p className="error-box" role="alert">{error}</p>}
        </fieldset>
      </div>
    </dialog>
  )
}
