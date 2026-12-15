import { locales, useLanguage } from './lib/language'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Camera, Check, CheckCircle2, Send, X } from 'lucide-react'
import type { LatLngTuple } from 'leaflet'
import { neighborhoodCenters, neighborhoods, reportKinds } from './city'
import { submitReport, trackingCode, uploadPhoto } from './lib/reports'
import { useReportPhoto } from './lib/useReportPhoto'
import { getReportCooldownSeconds, rememberReport, reportCooldownKey } from './lib/reportTracking'
import LocationPicker from './LocationPicker'

type Kind = typeof reportKinds[number]

function Confirmation({ id }: { id: string }) {
  const { copy } = useLanguage()
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus() }, [])
  return (
    <section className="panel m-5 flex flex-col items-center gap-4 p-6 text-center">
      <CheckCircle2 size={54} className="text-leaf" />
      <h1 ref={heading} tabIndex={-1} className="text-xl font-extrabold">{copy("Bildiriminiz alındı")}</h1>
      <p className="text-sm text-slate-600">{copy("Talebinizin güncel durumunu bu kodla sorgulayabilirsiniz.")}</p>
      <div className="w-full rounded-xl bg-emerald-50 p-4 text-emerald-900">
        <p className="text-xs font-bold">{copy("Takip kodunuz")}</p>
        <strong className="mt-1 block font-mono text-2xl tracking-widest select-all">{trackingCode(id)}</strong>
      </div>
      <Link className="primary-button" to={`/talepler?kod=${trackingCode(id)}`}>{copy("Talepleri Gör")}</Link>
      <Link to="/" className="text-sm font-bold text-emerald-700">{copy("Ana Sayfa")}</Link>
    </section>
  )
}

function Form({ kind }: { kind: Kind }) {
  const { copy, language } = useLanguage()
  const { photo, preview, preparing, failed, select } = useReportPhoto()
  const [position, setPosition] = useState<LatLngTuple | null>(null)
  const [neighborhoodCenter, setNeighborhoodCenter] = useState<LatLngTuple | null>(null)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [id, setId] = useState('')
  const [remaining, setRemaining] = useState(getReportCooldownSeconds)
  const uploaded = useRef<string | null>(null)
  const submitting = useRef(false)

  useEffect(() => {
    function tick() {
      setRemaining(getReportCooldownSeconds())
    }
    function sync(event: StorageEvent) {
      if (event.key === reportCooldownKey || event.key === null) tick()
    }
    const interval = window.setInterval(tick, 1000)
    window.addEventListener('storage', sync)
    return () => {
      window.clearInterval(interval)
      window.removeEventListener('storage', sync)
    }
  }, [])

  function choosePhoto(file: File | null) {
    setError('')
    if (file && (!file.type.startsWith('image/') || file.type === 'image/svg+xml')) {
      setError('Lütfen JPG, PNG veya benzeri bir fotoğraf dosyası seçin.')
      return
    }
    uploaded.current = null
    select(file)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current || preparing || failed) return
    const wait = getReportCooldownSeconds()
    if (wait) {
      setRemaining(wait)
      return
    }
    const fields = new FormData(event.currentTarget)
    const value = (key: string) => String(fields.get(key) ?? '').trim()
    if (!value('title') || !value('description')) {
      setError('Başlık ve açıklama boş bırakılamaz.')
      return
    }
    if (!position) {
      setError('Lütfen konumunuzu kullanın veya haritada bir nokta seçin.')
      return
    }
    submitting.current = true
    setSending(true)
    setError('')
    const [lat, lng] = position
    async function send() {
      // Another tab may have submitted while this one waited for the browser lock.
      const wait = getReportCooldownSeconds()
      if (wait) {
        setRemaining(wait)
        return
      }
      if (photo && !uploaded.current) uploaded.current = await uploadPhoto(photo)
      const reportId = await submitReport({
        type: kind.type, category: value('category'), title: value('title'),
        description: value('description'), neighborhood: value('neighborhood'),
        lat, lng, image_url: uploaded.current,
      })
      rememberReport(reportId)
      setId(reportId)
      select(null)
    }
    try {
      if (navigator.locks) await navigator.locks.request(reportCooldownKey, send)
      else await send()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Bildirim gönderilemedi. Lütfen tekrar deneyin.')
    } finally {
      submitting.current = false
      setSending(false)
    }
  }

  if (id) return <Confirmation id={id} />
  return (
    <div className="report-page">
      <div className="page-heading">
        <Link to="/" aria-label={copy("Ana sayfaya dön")}><ArrowLeft size={20} /></Link>
        <h1>{copy(kind.label)}</h1>
      </div>
      <form onSubmit={handleSubmit}>
        <fieldset disabled={sending} className="grid min-w-0 gap-4">
          <div className="panel grid gap-4 p-4">
            <fieldset>
              <legend className="field-title">{copy("Kategori")}</legend>
              <div className="flex flex-wrap gap-2">
                {kind.categories.map(item => (
                  <label className="category-chip" key={item}>
                    <input className="sr-only" type="radio" name="category" required value={item} />
                    <Check size={14} />{copy(item)}
                  </label>
                ))}
              </div>
            </fieldset>
            <label>
              <span className="field-title">{copy("Başlık")}</span>
              <input name="title" className="field" placeholder={copy("Konuyu kısaca özetleyin")} required maxLength={150} />
            </label>
            <label>
              <span className="field-title">{copy("Açıklama")}</span>
              <textarea name="description" rows={3} className="field" required maxLength={3000}
                placeholder={copy("Detayları ve varsa açık adres tarifini yazın.")} />
            </label>
            <label>
              <span className="field-title">{copy("Manavgat Mahallesi")}</span>
              <select className="field" name="neighborhood" defaultValue="" required onChange={event => {
                const center = neighborhoodCenters[event.target.value]
                setNeighborhoodCenter(center)
                setPosition(center)
                setError('')
              }}>
                <option value="" disabled>{copy("Mahalle seçin")}</option>
                {neighborhoods.map(name => <option key={name}>{name}</option>)}
              </select>
            </label>
          </div>
          <div className="panel grid gap-5 p-4">
            <div>
              <h2 className="field-title">{copy("Fotoğraf")} <span className="font-medium text-slate-500">{copy("(isteğe bağlı)")}</span></h2>
              {preview ? (
                <div className="relative">
                  <img src={preview} alt={copy("Bildirim fotoğrafı önizlemesi")} className="max-h-60 w-full rounded-xl object-contain bg-slate-100" />
                  <button className="absolute top-2 right-2 rounded-full bg-white p-2 shadow" type="button"
                    aria-label={copy("Fotoğrafı kaldır")} onClick={() => choosePhoto(null)}><X size={20} /></button>
                </div>
              ) : (
                <div className="grid gap-2">
                  <label className="photo-upload">
                    <Camera size={22} /> {copy("Fotoğraf çek veya seç")}
                    <input className="sr-only" type="file" accept="image/*" disabled={preparing} onChange={event => {
                      const file = event.target.files?.[0]
                      if (file) choosePhoto(file)
                      event.target.value = ''
                    }} />
                  </label>
                  {preparing && <p className="text-sm text-slate-600" role="status">{copy("Fotoğraf hazırlanıyor…")}</p>}
                  {failed && <>
                    <p className="error-box" role="alert">{copy("Fotoğraf hazırlanamadı. JPG veya PNG biçiminde başka bir fotoğraf seçin.")}</p>
                    <button type="button" className="justify-self-start text-sm font-bold text-emerald-700" onClick={() => choosePhoto(null)}>{copy("Fotoğrafı kaldır")}</button>
                  </>}
                </div>
              )}
            </div>
            <LocationPicker position={position} neighborhoodCenter={neighborhoodCenter}
              onChange={point => { setPosition(point); setError('') }} />
          </div>
          <p className="px-1 text-xs leading-relaxed text-slate-600">
            {copy("Başlık, kategori, mahalle, seçtiğiniz harita noktası ve fotoğraf herkese açıktır. Kişisel bilgi paylaşmayın.")}
          </p>
          {error && <p role="alert" className="error-box">{copy(error)}</p>}
          {remaining > 0 && <p className="rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-950">
            {copy("Yeni bildirim için {seconds} sn bekleyin.", { seconds: new Intl.NumberFormat(locales[language]).format(remaining) })}
          </p>}
          <button className="primary-button" type="submit" disabled={sending || preparing || failed || remaining > 0}>
            <Send size={18} /> {copy(sending ? 'Gönderiliyor…' : 'Bildirimi Gönder')}
          </button>
        </fieldset>
      </form>
    </div>
  )
}

export default function ReportForm() {
  const [params] = useSearchParams()
  const { key } = useLocation()
  const kind = reportKinds.find(item => item.type === params.get('tip')) ?? reportKinds[0]
  return <Form key={key} kind={kind} />
}
