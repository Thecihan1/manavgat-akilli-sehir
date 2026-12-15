import { locales, useLanguage } from './lib/language'
import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ExternalLink, MapPin, Phone, Plus, Search } from 'lucide-react'
import { serviceGroups, servicePaths } from './lib/services'
import { useReports } from './lib/useReports'
import { normalize } from './lib/text'
import { trackingCode } from './lib/reports'
import { ReportPhotos, StatusBadge } from './ReportParts'
import MarineConditions from './MarineConditions'
import {
  associations, contacts, destinations, emergencySource, halkMasa, municipalityContacts, municipalitySite,
  pharmacies, pharmacyAreas, pharmacyRoster, wasteCenter, wasteSchedule,
} from './lib/serviceData'

const action = 'inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-sky-50 px-3 py-2 text-xs font-extrabold text-sky-900 hover:bg-sky-100'

function External({ to, children }: { to: string, children: ReactNode }) {
  return <a className={action} href={to} target="_blank" rel="noreferrer">{children}<ExternalLink size={14} /></a>
}

function Call({ number, children }: { number: string, children?: ReactNode }) {
  return <a href={`tel:${number.replaceAll(' ', '')}`} className={action}><Phone size={15} />{children ?? number}</a>
}

function MapLink({ place }: { place: string }) {
  const { copy } = useLanguage()
  return <External to={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place + ' Manavgat Antalya')}`}>{copy("Haritada Gör")}</External>
}

function InfoCard({ title, children }: { title: string, children: ReactNode }) {
  return (
    <section className="panel grid gap-2 p-4">
      <h2 className="text-sm font-extrabold">{title}</h2>
      <div className="space-y-3 text-sm leading-relaxed text-slate-700">{children}</div>
    </section>
  )
}

function Municipality() {
  const { copy } = useLanguage()
  return (
    <>
      <InfoCard title={copy("Vergi ve borç sorgulama")}>
        <p>{copy("Emlak vergisi, belediye borcu ve tahsilat bilgileri için belediyenin çevrimiçi işlem portalına giriş yapın.")}</p>
        <External to="https://ebelediye.manavgat.bel.tr/webportal/index.php">{copy("E-Belediye İşlemleri")}</External>
      </InfoCard>
      <InfoCard title={copy("İmar durumu")}>
        <p>{copy("Mahalle, ada ve parsel bilgilerinizi hazırlayın. Belediye duyurusundan E-İmar işlemine, e-Devlet üzerinden de Manavgat Belediyesi hizmetlerine ulaşabilirsiniz.")}</p>
        <div className="flex flex-wrap gap-2">
          <External to={municipalitySite + 'haber-arsivi/manavgat-belediyesinden-e-imar-uygulamasi'}>{copy("E-İmar Yönlendirme")}</External>
          <External to="https://www.turkiye.gov.tr/manavgat-belediyesi">{copy("e-Devlet Hizmetleri")}</External>
        </div>
      </InfoCard>
      <InfoCard title={copy("Manavgat Belediyesi")}>
        <div className="flex flex-wrap gap-2"><External to={municipalitySite}>{copy("Resmî Belediye Sitesi")}</External><Call number={halkMasa} /></div>
      </InfoCard>
    </>
  )
}

function Pharmacies() {
  const { copy } = useLanguage()
  const [search, setSearch] = useState('')
  const [area, setArea] = useState<typeof pharmacyAreas[number]>('Tümü')
  const entries = pharmacies.filter(p => (area === 'Tümü' || p.area === area)
    && normalize([p.name, p.area, p.address, p.phone].join(' ')).includes(normalize(search.trim())))

  return (
    <>
      <InfoCard title={copy("Güncel nöbet listesi")}>
        <p>{copy("Nöbetler günlük değişir. Bugünün Manavgat listesini Antalya Eczacı Odası’nda kontrol edin. Aşağıdaki rehber eczanelerin adres ve telefonlarını gösterir.")}</p>
        <External to={pharmacyRoster}>{copy("Bugünün Nöbetçi Eczaneleri")}</External>
      </InfoCard>
      <label className="relative block">
        <Search size={17} className="absolute top-3.5 left-3 text-slate-500" />
        <input type="search" className="field search-field" aria-label={copy("Eczane ara")} placeholder={copy("Eczane veya mahalle ara")}
          value={search} onChange={event => setSearch(event.target.value)} />
      </label>
      <div className="flex flex-wrap gap-2" role="group" aria-label={copy("Eczane bölgesi")}>
        {pharmacyAreas.map(item => <button key={item} className="category-chip" aria-pressed={area === item} onClick={() => setArea(item)}>{copy(item)}</button>)}
      </div>
      {entries.map(p => (
        <InfoCard key={p.name} title={p.name}>
          <p>{copy(p.area)} · {p.address}</p>
          <div className="flex flex-wrap gap-2"><Call number={p.phone}>{copy("Ara")}</Call><MapLink place={p.name + ' ' + p.address} /></div>
        </InfoCard>
      ))}
      {!entries.length && <p className="text-sm text-slate-600" role="status">{copy("Bu aramaya uygun eczane bulunamadı.")}</p>}
    </>
  )
}

function Contacts() {
  const { copy } = useLanguage()
  return (
    <>
      {contacts.map(row => (
        <InfoCard key={row.name} title={copy(row.name)}>
          <p>{copy(row.detail)}</p>
          <Call number={row.phone} />
        </InfoCard>
      ))}
      <div className="flex flex-wrap gap-2">
        <External to={municipalityContacts}>{copy("Belediye İletişim Listesi")}</External>
        <External to={emergencySource}>{copy("112 Resmî Bilgi")}</External>
      </div>
    </>
  )
}

function ReportFeed({ animals }: { animals: boolean }) {
  const { copy, language } = useLanguage()
  const date = new Intl.DateTimeFormat(locales[language], { dateStyle: 'medium', timeZone: 'Europe/Istanbul' })
  const type = animals ? 'sokak_hayvani' : 'kayip_buluntu'
  const { reports, failed, retry } = useReports(false, false, type)
  const title = animals ? 'Hayvan destek bildirimleri' : 'Güncel ilanlar'

  return (
    <>
      <Link className="primary-button px-3" to={`/bildir?tip=${type}`}>
        <Plus size={19} />{copy(animals ? 'Yaralı Hayvan İhbarı' : 'Yeni Kayıp / Buluntu İlanı')}
      </Link>
      {animals && (
        <InfoCard title={copy("Besleme ve su noktaları")}>
          <p>{copy("Belediye ilçenin çeşitli noktalarına su ve mama üniteleri yerleştiriyor. Mahallenizdeki aktif noktayı ve yaralı hayvan için müdahale imkanını Halk Masasından öğrenin.")}</p>
          <div className="flex flex-wrap gap-2">
            <Call number={halkMasa}>{copy("Halk Masasını Ara")}</Call>
            <MapLink place="Manavgat Belediyesi Sokak Hayvanları Geçici Barındırma ve Bakım Merkezi" />
            <External to={municipalitySite + 'haber-arsivi/manavgat-belediyesi-sokak-kedilerini'}>{copy("Mama ve Su Üniteleri")}</External>
          </div>
          <Link className="inline-flex items-center gap-1.5 font-bold text-emerald-800 underline" to={servicePaths.lost}>{copy("Kayıp hayvan ilanlarına bak")} <ArrowRight size={14} /></Link>
        </InfoCard>
      )}
      <h2 className="font-extrabold">{copy(title)}</h2>
      {failed && <p role="alert" className="error-box">{copy("Kayıtlar alınamadı.")} <button onClick={retry} className="font-bold underline">{copy("Tekrar dene")}</button></p>}
      {!reports && !failed && <p role="status" className="text-sm text-slate-600">{copy("Kayıtlar yükleniyor…")}</p>}
      {reports?.length === 0 && !failed && <p className="panel p-4 text-sm text-slate-600">{copy("Henüz yayınlanan kayıt yok.")}</p>}
      {reports?.map(row => (
        <article key={row.id} className="panel overflow-hidden">
          <ReportPhotos report={row} />
          <div className="grid gap-2 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-600">{copy(row.category)}</span><StatusBadge status={row.status} />
            </div>
            <h3 className="font-extrabold wrap-anywhere">{row.title}</h3>
            <p className="flex items-center gap-1 text-xs text-slate-600"><MapPin size={14} /> {row.neighborhood} · {date.format(new Date(row.created_at))}</p>
            <span className="font-mono text-xs text-slate-600">#{trackingCode(row.id)}</span>
          </div>
        </article>
      ))}
    </>
  )
}

function Tourism() {
  const { copy } = useLanguage()
  return (
    <>
      <MarineConditions />
      {destinations.map(place => (
        <article key={place.name} className="panel overflow-hidden">
          {place.image && <img src={place.image} alt="" loading="lazy" className="h-37 w-full object-cover" />}
          <div className="grid gap-2 p-4">
            <h2 className="text-sm font-extrabold">{copy(place.name)}</h2>
            <p className="text-sm text-slate-700">{copy(place.description)}</p>
            <ul className="flex flex-wrap gap-1.5">
              {place.tags.map(tag => <li className="rounded-full bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-900" key={tag}>{copy(tag)}</li>)}
            </ul>
            <div className="flex flex-wrap gap-2"><MapLink place={place.name} />{place.source && <External to={place.source}>{copy("Ziyaret Bilgisi")}</External>}</div>
          </div>
        </article>
      ))}
    </>
  )
}

const activityTabs = ['Etkinlikler', 'Kütüphane', 'Spor', 'Eğitim'] as const

function Activities() {
  const { copy } = useLanguage()
  const [active, setActive] = useState<typeof activityTabs[number]>('Etkinlikler')
  return (
    <>
      <div className="flex flex-wrap gap-2" role="group" aria-label={copy("Şehir yaşamı bölümleri")}>
        {activityTabs.map(tab => <button key={tab} className="category-chip" aria-pressed={active === tab} onClick={() => setActive(tab)}>{copy(tab)}</button>)}
      </div>
      {active === 'Etkinlikler' && <InfoCard title={copy("Manavgat etkinlikleri")}>
        <p>{copy("Şehir gündemindeki etkinlikleri inceleyin. Tarih ve kayıt bilgileri için belediyenin duyurularına bakın.")}</p>
        <div className="flex flex-wrap gap-2">
          <Link className={action} to="/gundem">{copy("Etkinlik Kartları")} <ArrowRight size={15} /></Link>
          <External to={municipalitySite}>{copy("Belediye Duyuruları")}</External>
        </div>
      </InfoCard>}
      {active === 'Kütüphane' && <>
        <InfoCard title={copy("Manavgat İlçe Halk Kütüphanesi")}>
          <p>{copy("Yukarı Pazarcı, 4076. Sokak. Rehberde 08.30–17.30 saatleri yer alıyor. Güncel çalışma saatini telefonla teyit edin.")}</p>
          <div className="flex flex-wrap gap-2"><Call number="0242 746 39 97" /><MapLink place="Manavgat İlçe Halk Kütüphanesi" /></div>
        </InfoCard>
        <InfoCard title={copy("Manavgat Halk Eğitim Merkezi kütüphanesi")}>
          <p>{copy("Kurum bültenindeki çalışma saatleri hafta içi 09.00–17.00.")}</p>
          <External to="https://manavgathem.meb.k12.tr/">{copy("Halk Eğitim Merkezi")}</External>
        </InfoCard>
      </>}
      {active === 'Spor' && <>
        <InfoCard title={copy("Sarılar Kadın Spor Merkezi")}>
          <p>{copy("Tesis programı ve ders kayıtları için merkezi arayın.")}</p><Call number="0242 742 02 86" />
        </InfoCard>
        <InfoCard title={copy("Kulüpler, tesisler ve spor kursları")}>
          <p>{copy("Manavgat Gençlik ve Spor İlçe Müdürlüğünden aktif branşları, kurs takvimini ve yerel kulüpleri öğrenin.")}</p>
          <Call number="0242 746 28 52" />
        </InfoCard>
      </>}
      {active === 'Eğitim' && <>
        <InfoCard title={copy("Side Gençlik Merkezi")}>
          <p>{copy("Gençlik atölyeleri, yaz programları ve kayıt dönemleri hakkında bilgi alın.")}</p><Call number="0242 753 29 26" />
        </InfoCard>
        <InfoCard title={copy("Eğitim ve kurs duyuruları")}>
          <p>{copy("Güncel kurslar ve başvuru koşulları için Manavgat Halk Eğitim Merkezi duyurularını inceleyin.")}</p>
          <External to="https://manavgathem.meb.k12.tr/">{copy("Kurs Duyuruları")}</External>
        </InfoCard>
      </>}
    </>
  )
}

function Forestry() {
  const { copy } = useLanguage()
  return (
    <>
      <InfoCard title={copy("Türkbeleni Kent Ormanı")}>
        <p>{copy("Kent ormanındaki çalışmalar ve ziyaret bilgileri için belediye duyurularını izleyin.")}</p>
        <MapLink place="Türkbeleni Kent Ormanı" />
      </InfoCard>
      <InfoCard title={copy("Manavgat’ta fidan dikimi")}>
        <p>{copy("Dikmen’de düzenlenen Milli Ağaçlandırma Günü etkinliğini inceleyin. Yeni dikim etkinlikleri için belediye duyurularına bakın.")}</p>
        <External to={municipalitySite + 'guncel-haberler/baskan-vekili-cicek-11-kasim-milli-agaclandirma-gunu-fidan-dikimine-katildi'}>{copy("Dikmen Etkinliği")}</External>
      </InfoCard>
      <InfoCard title={copy("Fidan sahiplenme")}>
        <p>{copy("TEMA üzerinden fidan bağışı seçeneklerine bakabilir veya yerel dikim etkinliklerini Halk Masasından sorabilirsiniz.")}</p>
        <div className="flex flex-wrap gap-2"><External to="https://www.tema.org.tr/">{copy("TEMA Fidan Desteği")}</External><Call number={halkMasa} /></div>
      </InfoCard>
      <InfoCard title={copy("Orman yangınını önleme")}>
        <p>{copy("Ormanda ateş yakmayın ve izmarit bırakmayın. Giriş kısıtlamalarını takip edin. Duman veya yangın gördüğünüzde konumu 112’ye bildirin.")}</p>
        <Call number="112">{copy("Orman Yangını İhbar · 112")}</Call>
      </InfoCard>
    </>
  )
}

function Recycling() {
  const { copy } = useLanguage()
  return (
    <>
      <InfoCard title={copy(wasteCenter.name)}>
        <p>{wasteCenter.address}. {copy('Merkez cam, pil ve kullanılmış bitkisel yağ kabul ediyor. Mahallenizdeki ayrı toplama noktalarını ve teslim saatlerini telefonla doğrulayın.')}</p>
        <div className="flex flex-wrap gap-2">
          <MapLink place={wasteCenter.name + ' ' + wasteCenter.address} /><Call number={wasteCenter.phone} />
          <External to={wasteCenter.source}>{copy("Kabul Edilen Atıklar")}</External>
        </div>
      </InfoCard>
      <InfoCard title={copy("Yağ, pil ve cam teslimi")}>
        <dl className="space-y-2">
          <div><dt className="font-bold">{copy("Bitkisel atık yağ")}</dt><dd>{copy("Kapalı kapta biriktirin. Evden alım için randevu ve gün bilgisini sorabilirsiniz.")}</dd></div>
          <div><dt className="font-bold">{copy("Atık pil")}</dt><dd>{copy("Pil kutusuna veya Sanayi’deki merkeze teslim edin.")}</dd></div>
          <div><dt className="font-bold">{copy("Cam ambalaj")}</dt><dd>{copy("Mahallenizdeki cam kumbarasına veya merkeze bırakın.")}</dd></div>
        </dl>
        <Call number={wasteCenter.phone}>{copy("Teslim Gününü Sor")}</Call>
      </InfoCard>
      <InfoCard title={copy("Mahalle bazlı pilot toplama takvimi")}>
        <p>{copy("Belediyenin yayınladığı bu takvim bahçe atığı, moloz ve hacimli atıklar için geçerlidir.")}</p>
        <dl className="divide-y divide-slate-100">
          {wasteSchedule.map(([day, districts]) => (
            <div key={day} className="py-2">
              <dt className="text-xs font-extrabold">{copy(day)}</dt><dd className="text-xs">{districts}</dd>
            </div>
          ))}
        </dl>
        <External to={municipalitySite + 'guncel-haberler/manavgat-belediyesi-atik-yonetimini-guclendiriyor'}>{copy("Belediyenin Toplama Duyurusu")}</External>
      </InfoCard>
    </>
  )
}

function AssociationDirectory() {
  const { copy } = useLanguage()
  return associations.map(row => (
    <InfoCard key={row.name} title={copy(row.name)}>
      <p>{copy(row.description)}</p><External to={row.url}>{copy("Bilgi ve Başvuru")}</External>
    </InfoCard>
  ))
}

const details: Record<string, () => ReactNode> = {
  [servicePaths.municipality]: Municipality,
  [servicePaths.pharmacies]: Pharmacies,
  [servicePaths.emergency]: Contacts,
  [servicePaths.lost]: () => <ReportFeed animals={false} />,
  [servicePaths.animals]: () => <ReportFeed animals />,
  [servicePaths.associations]: AssociationDirectory,
  [servicePaths.beaches]: Tourism,
  [servicePaths.activities]: Activities,
  [servicePaths.forestry]: Forestry,
  [servicePaths.recycling]: Recycling,
}

export default function ServiceDetail() {
  const { service } = useParams()
  const { t } = useLanguage()
  const path = `/hizmetler/${service}`
  const entry = serviceGroups.flatMap(group => group.services).find(row => row.path === path)
  const Content = details[path]

  return (
    <div className="report-page grid gap-4">
      <Link to="/hizmetler" className="flex w-fit items-center gap-2 text-sm font-bold text-emerald-800">
        <ArrowLeft size={17} /> {t('services')}
      </Link>
      <h1 className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
        {entry && <entry.icon size={22} className="text-sea" />}
        {t(entry?.title ?? 'missing')}
      </h1>
      {Content && <Content />}
    </div>
  )
}
