import { useState, type FormEvent } from 'react'
import { Megaphone, Trash2 } from 'lucide-react'
import { announcementLabels, changeAnnouncement, publishAnnouncement, useAnnouncements, type Announcement } from './lib/announcements'
import { useLanguage } from './lib/language'

export default function AnnouncementsManager() {
  const { copy } = useLanguage()
  const { rows, failed, reload } = useAnnouncements(true)
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState('')
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(null)

  async function save(action: () => Promise<void>, success: string) {
    if (busy) return
    setBusy(true)
    setNotice(null)
    try {
      await action()
      setConfirm('')
      setNotice({ text: success, error: false })
      reload()
    } catch {
      setNotice({ text: 'Duyuru işlemi tamamlanamadı. Lütfen tekrar deneyin.', error: true })
      reload()
    } finally {
      setBusy(false)
    }
  }

  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    const read = (name: string) => String(fields.get(name) ?? '').trim()
    const category = read('category')
    const title = read('title')
    const neighborhood = read('neighborhood')
    const details = read('details')
    const time_window = read('time_window')
    if (!Object.hasOwn(announcementLabels, category) || !title || !neighborhood || !details || !time_window) {
      setNotice({ text: 'Lütfen duyuru alanlarının tamamını doldurun.', error: true })
      return
    }
    void save(async () => {
      await publishAnnouncement({ category: category as Announcement['category'], title, neighborhood, details, time_window })
      form.reset()
    }, 'Duyuru yayımlandı.')
  }

  return (
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
      <form onSubmit={create} className="panel p-5">
        <fieldset disabled={busy} className="grid min-w-0 gap-3">
          <legend className="pb-3 font-extrabold">{copy("Yeni duyuru")}</legend>
          <label>
            <span className="field-title">{copy("Kategori")}</span>
            <select name="category" className="field">
              {Object.entries(announcementLabels).map(([value, label]) => <option key={value} value={value}>{copy(label)}</option>)}
            </select>
          </label>
          <label><span className="field-title">{copy("Başlık")}</span><input name="title" className="field" maxLength={150} required /></label>
          <label><span className="field-title">{copy("Mahalle")}</span><input name="neighborhood" className="field" maxLength={80} required /></label>
          <label><span className="field-title">{copy("Açıklama")}</span><textarea name="details" className="field" rows={4} maxLength={3000} required /></label>
          <label><span className="field-title">{copy("Tarih ve saat aralığı")}</span><input name="time_window" className="field" maxLength={160} required /></label>
          <button type="submit" className="primary-button"><Megaphone size={18} />{copy("Duyuruyu Yayımla")}</button>
        </fieldset>
      </form>
      <section className="work-area p-5" aria-labelledby="cms-notices">
        <h2 id="cms-notices" className="mb-4 font-extrabold">{copy("Duyurular")}</h2>
        {notice && <p className={notice.error ? 'error-box mb-3' : 'mb-3 text-sm font-bold text-emerald-700'}
          role={notice.error ? 'alert' : 'status'}>{copy(notice.text)}</p>}
        {failed && <p role="alert" className="error-box mb-3">
          {copy("Duyurular yüklenemedi.")}{' '}
          <button type="button" className="font-bold underline" onClick={reload}>{copy("Tekrar dene")}</button>
        </p>}
        {!rows && !failed && <p role="status" className="text-sm text-slate-600">{copy("Yükleniyor…")}</p>}
        {rows?.length === 0 && !failed && <p className="text-sm text-slate-600">{copy("Henüz kayıtlı duyuru yok.")}</p>}
        <ul className="divide-y divide-slate-200">
          {rows?.map(row => (
            <li key={row.id} className="grid gap-2 py-4 first:pt-0">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                <p className="text-slate-600">{copy(announcementLabels[row.category])} · {row.neighborhood} · {copy(row.time_window)}</p>
                <span className={`rounded-full px-2 py-1 ${row.is_active ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>
                  {copy(row.is_active ? 'Aktif' : 'Pasif')}
                </span>
              </div>
              <h3 className="font-extrabold wrap-anywhere">{copy(row.title)}</h3>
              <p className="text-sm whitespace-pre-wrap text-slate-600 wrap-anywhere">{copy(row.details)}</p>
              {confirm === row.id ? (
                <div className="flex flex-wrap items-center gap-3 rounded-xl bg-red-50 p-3 text-sm text-red-900">
                  <p className="w-full" role="status">{copy("Bu duyuru silinsin mi?")}</p>
                  <button type="button" className="font-bold" disabled={busy} onClick={() => setConfirm('')}>{copy("Vazgeç")}</button>
                  <button type="button" className="rounded-lg bg-red-700 px-3 py-2 font-bold text-white" disabled={busy}
                    onClick={() => void save(() => changeAnnouncement(row, true), 'Duyuru silindi.')}>{copy("Duyuruyu Sil")}</button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="category-chip" disabled={busy}
                    onClick={() => void save(() => changeAnnouncement(row, false), 'Duyuru durumu güncellendi.')}>
                    {copy(row.is_active ? 'Pasif Yap' : 'Aktif Yap')}
                  </button>
                  <button type="button" className="category-chip text-red-800" disabled={busy} onClick={() => setConfirm(row.id)}>
                    <Trash2 size={15} />{copy("Duyuruyu Sil")}
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
