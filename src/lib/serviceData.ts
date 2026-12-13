export const municipalitySite = 'https://www.manavgat.bel.tr/'
export const municipalityContacts = municipalitySite + 'telefonlar'
export const pharmacyRoster = 'https://www.antalyaeo.org.tr/tr/nobetci-eczaneler/'
export const emergencySource = 'https://www.112.gov.tr/'
export const halkMasa = '444 96 07'

export const pharmacyAreas = ['Tümü', 'Manavgat Merkez', 'Side', 'Sorgun'] as const
export const pharmacies = [
  { name: 'Musa Murat Eczanesi', area: 'Manavgat Merkez', address: 'Bahçelievler Mah. 5044. Sok. No:46', phone: '0242 746 11 07' },
  { name: 'Akdeniz Eczanesi', area: 'Side', address: 'Side Mah. Turgutreis Cad. No:5', phone: '0242 753 52 50' },
  { name: 'Antik Side Eczanesi', area: 'Side', address: 'Side Mah. Liman Cad. No:47/C-1', phone: '0242 750 19 65' },
  { name: 'Tuğçe Suntur Eczanesi', area: 'Sorgun', address: 'Sorgun Mah. 8002. Sok. No:55/A', phone: '0242 742 17 64' },
]

export const contacts = [
  { name: 'Belediye Halk Masası', phone: halkMasa, detail: 'Belediye hizmetleri, talepler ve yerel ihbarlar.' },
  { name: 'Alo Zabıta', phone: '153', detail: 'Belediye denetimleri ve kamusal alan ihbarları.' },
  { name: '112 Acil Çağrı', phone: '112', detail: 'Sağlık, itfaiye ve güvenlik acilleri.' },
  { name: 'ASAT', phone: '185', detail: 'Su ve kanalizasyon arızaları.' },
  { name: 'AEDAŞ', phone: '186', detail: 'Elektrik arızaları ve kesintiler.' },
  { name: 'Orman Yangını İhbar', phone: '112', detail: 'Yangın veya duman görüldüğünde konumu bildirin.' },
]

export const associations = [
  { name: 'Side Gönüllüleri Derneği', description: 'Manavgat merkezli çevre ve hayvan koruma derneği.', url: 'https://estk.org/kutuk/side-gonulluleri-dernegi' },
  { name: 'Manavgat Dernek ve Vakıf Rehberi', description: 'İlçede kayıtlı yerel dernek ve vakıfları inceleyin.', url: 'https://estk.org/kutuk/il/antalya/manavgat' },
  { name: 'Türk Kızılay', description: 'Yerel dayanışma ve gönüllülük faaliyetlerine katılın.', url: 'https://gonulluol.org/' },
  { name: 'AFAD Gönüllülük', description: 'Afet hazırlığı eğitimleri ve gönüllülük başvuruları.', url: 'https://gonullu.afad.gov.tr/' },
  { name: 'TEMA Vakfı', description: 'Toprak ve orman koruma çalışmaları, gönüllülük ve fidan bağışı.', url: 'https://www.tema.org.tr/' },
]

export const destinations = [
  {
    name: 'Side Antik Kenti', image: '/side.jpg', district: 'Side', tags: ['Arkeoloji', 'Kıyı yürüyüşü'],
    description: 'Liman çevresindeki antik kalıntıları, tapınakları ve tiyatroyu keşfedin. Örenyeri saatleri ve bilet koşulları için resmî sayfaya bakın.',
    source: 'https://muze.gov.tr/muze-detay?distId=SDO&sectionId=SDO01',
  },
  {
    name: 'Manavgat Şelalesi', image: '/selale.jpg', district: 'Şelale', tags: ['Doğa', 'Seyir alanı'],
    description: 'Manavgat Irmağı üzerindeki geniş çağlayanı seyir alanlarından izleyebilirsiniz.',
  },
  {
    name: 'Köprülü Kanyon Milli Parkı', district: 'Beşkonak', tags: ['Milli park', 'Rafting'],
    description: 'Köprüçay boyunca kanyon manzaraları ve tarihî taş köprüler. Rafting için yetkili işletmelerin koşullarını kontrol edin.',
    source: 'https://muze.gov.tr/muze-detay?distId=SDO&sectionId=SDM01',
  },
  {
    name: 'Sorgun Çamiçi Halk Plajı', district: 'Sorgun', tags: ['Ücretsiz giriş', 'Duş', 'WC', 'Soyunma kabini'],
    description: 'Sorgun kıyısında belediyenin halka açtığı plaj. Sezonluk hizmetleri ziyaret öncesi kontrol edin.',
    source: municipalitySite + 'haber-arsivi/sorgun-camicine-ucretsiz-halk-plaji',
  },
  {
    name: 'Evrenseki Halk Plajı', district: 'Evrenseki', tags: ['Mavi Bayrak 2026', 'Kum', 'Toplu taşıma'],
    description: 'Belediyenin kumlu halk plajı. Plaj hizmetlerini ve sezon bilgilerini TÜRÇEV sayfasından kontrol edin.',
    source: 'https://mavibayrak.org.tr/turkiye/plaj.aspx?plaj_refno=1395',
  },
]

export const wasteCenter = {
  name: '1. Sınıf Atık Getirme Merkezi', address: 'Sanayi Mah. 2058. Sok. No:4', phone: '0242 778 10 56',
  source: municipalitySite + 'haber-arsivi/belediye-bunyesinde-1-sinif-atik-merkezi',
}

export const wasteSchedule = [
  ['Pazartesi', 'Aşağıhisar, Bahçelievler, Emek, Eski Hisar, Salkım Evler, Yayla, Yukarıhisar'],
  ['Salı', 'Aşağı Pazarcı, Çağlayan, Çayyazı, Kasaplar, Milli Egemenlik, Örnek, Sanayi'],
  ['Çarşamba', 'Aşağı Işıklar, Aydınevler, Çeltikçi, Demirciler, Kavaklı, Mimar Sinan, Ulukapı'],
  ['Perşembe', 'Aşağı Işıklar, Çeltikçi, Demirciler, Sorgun, Ulukapı'],
  ['Cuma', 'Sorgun, Şelale, Yukarı Pazarcı'],
] as const
