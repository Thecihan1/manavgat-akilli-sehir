import { createContext, useContext } from 'react'
import { citizenCopy } from './citizenCopy'

export const languages = ['TR', 'EN', 'DE', 'RU'] as const
export type Language = typeof languages[number]

const messages = {
  brand: ['Akıllı Şehir', 'Smart City', 'Smart City', 'Умный город'],
  language: ['Dil seçimi', 'Language', 'Sprache', 'Язык'],
  staffLogin: ['Belediye Personel Girişi', 'Municipal staff sign-in', 'Anmeldung für Stadtpersonal', 'Вход для сотрудников муниципалитета'],
  home: ['Ana Sayfa', 'Home', 'Startseite', 'Главная'],
  map: ['Harita', 'Map', 'Karte', 'Карта'],
  quickReport: ['Hızlı Bildir', 'Report', 'Melden', 'Сообщить'],
  mayor: ['Başkan Burada', 'Mayor’s Office', 'Rathaus', 'Мэрия'],
  services: ['Hizmetler', 'Services', 'Dienste', 'Услуги'],
  navigation: ['Ana menü', 'Main navigation', 'Hauptmenü', 'Главное меню'],
  close: ['Kapat', 'Close', 'Schließen', 'Закрыть'],
  assistantPrompt: ["Manavgat Asistan’a sor…", 'Ask the Manavgat Assistant…', 'Manavgat-Assistenten fragen…', 'Спросить помощника Манавгата…'],
  assistantExample: ["Örn. Sorgun’da su kesintisi var mı?", 'E.g. Is there a water outage in Sorgun?', 'Z. B. Gibt es in Sorgun einen Wasserausfall?', 'Например, в Соргуне отключили воду?'],
  alert: ['Planlı Kesinti Uyarısı', 'Planned Outage Notice', 'Geplante Versorgungsunterbrechung', 'Плановые отключения'],
  alertDescription: ['Elektrik ve su kesintileri için mahalle bazlı planları ve resmî duyuruları inceleyin.', 'Check neighbourhood schedules and official electricity and water notices.', 'Prüfen Sie Termine und amtliche Meldungen zu Strom- und Wasserausfällen.', 'Проверьте графики и официальные сообщения об отключениях света и воды по районам.'],
  actions: ['Bildirim ve takip', 'Reports and tracking', 'Meldungen und Status', 'Обращения и статус'],
  reportAction: ['Arıza / Sorun Bildir', 'Report an issue', 'Problem melden', 'Сообщить о проблеме'],
  reportHint: ['Fotoğraf çek, konum ekle', 'Add a photo and location', 'Foto und Standort hinzufügen', 'Добавьте фото и место'],
  trackAction: ['Talepler & Takip', 'Track requests', 'Anfragen verfolgen', 'Статус обращений'],
  trackHint: ['Canlı durum sorgula', 'Check live status', 'Aktuellen Status prüfen', 'Проверьте статус'],
  quickAccess: ['Hızlı Erişim', 'Quick access', 'Schnellzugriff', 'Быстрый доступ'],
  lookup: ['Talep Sorgula', 'Find a request', 'Anfrage suchen', 'Найти обращение'],
  outages: ['Kesintiler', 'Outages', 'Ausfälle', 'Отключения'],
  municipality: ['E-Belediye & İmar', 'E-services & planning', 'Online-Dienste & Bauplanung', 'Электронные услуги и застройка'],
  pharmacies: ['Nöbetçi Eczane', 'Duty pharmacies', 'Notdienstapotheken', 'Дежурные аптеки'],
  animalsLost: ['Hayvan & Kayıp', 'Animals & lost items', 'Tiere & Fundbüro', 'Животные и находки'],
  emergency: ['Acil & Zabıta', 'Emergency & municipal police', 'Notrufe & Ordnungsamt', 'Экстренные службы'],
  reportDamage: ['Hasar/Arıza Bildir', 'Report damage', 'Schaden melden', 'Сообщить о повреждении'],
  lost: ['Kayıp & Buluntu', 'Lost & found', 'Verloren & gefunden', 'Потери и находки'],
  animals: ['Sokak Hayvanı Destek', 'Help a stray animal', 'Streunertieren helfen', 'Помощь бездомным животным'],
  writeMayor: ['Başkana Yaz', 'Write to the mayor', 'Dem Bürgermeister schreiben', 'Написать мэру'],
  basicGroup: ['Temel Belediye & Acil', 'Municipal & emergency services', 'Verwaltung & Notdienste', 'Городские и экстренные службы'],
  supportGroup: ['Dayanışma & Canlılar', 'Community support & animals', 'Nachbarschaftshilfe & Tiere', 'Взаимопомощь и животные'],
  cityGroup: ['Şehir Yaşamı, Eğitim & Turizm', 'City life, education & tourism', 'Stadtleben, Bildung & Tourismus', 'Городская жизнь, образование и туризм'],
  greenGroup: ['Çevre & Sürdürülebilirlik', 'Environment & sustainability', 'Umwelt & Nachhaltigkeit', 'Экология и устойчивое развитие'],
  serviceSearch: ['Hizmet Ara', 'Search services', 'Dienste suchen', 'Поиск услуг'],
  serviceEmpty: ['Aramanıza uygun hizmet bulunamadı.', 'No matching services found.', 'Keine passenden Dienste gefunden.', 'Подходящих услуг нет.'],
  government: ['E-Belediye & E-İmar Yönlendirme', 'Online municipal & planning services', 'Online-Verwaltung und Bauplanung', 'Электронные услуги и градостроительство'],
  pharmacyDetail: ['Nöbetçi Eczaneler', 'Duty pharmacies', 'Notdienstapotheken', 'Дежурные аптеки'],
  contacts: ['Zabıta & Acil Hatlar', 'Municipal police & emergency numbers', 'Ordnungsamt & Notrufnummern', 'Муниципальная полиция и экстренные номера'],
  plannedOutages: ['Planlı Kesintiler', 'Planned outages', 'Geplante Ausfälle', 'Плановые отключения'],
  agriculture: ['Tarım, Sera & Hava', 'Farming, greenhouses & weather', 'Landwirtschaft, Gewächshäuser & Wetter', 'Сельское хозяйство, теплицы и погода'],
  classifieds: ['Kayıp & Buluntu İlanları', 'Lost & found notices', 'Verlust- und Fundanzeigen', 'Объявления о потерях и находках'],
  animalSupport: ['Sokak Hayvanları Destek', 'Support for stray animals', 'Hilfe für Streunertiere', 'Помощь бездомным животным'],
  associations: ['Bölgesel STK Rehberi', 'Local nonprofit directory', 'Regionale Vereinsübersicht', 'Справочник местных НКО'],
  tourism: ['Plajlar & Turistik Rehber', 'Beaches & visitor guide', 'Strände & Reiseführer', 'Пляжи и путеводитель'],
  marineConditions: ['Side kıyısında deniz durumu', 'Sea conditions off Side', 'Seegang vor Side', 'Состояние моря у берегов Сиде'],
  seaTemperature: ['Deniz suyu sıcaklığı', 'Sea surface temperature', 'Wassertemperatur', 'Температура морской воды'],
  waveHeight: ['Dalga yüksekliği', 'Wave height', 'Wellenhöhe', 'Высота волн'],
  marineForecastSource: ['Open-Meteo model tahmini', 'Open-Meteo model forecast', 'Open-Meteo-Modellvorhersage', 'Прогноз модели Open-Meteo'],
  activities: ['Etkinlikler, Kütüphane, Spor & Eğitim', 'Events, library, sports & education', 'Veranstaltungen, Bibliothek, Sport & Bildung', 'Мероприятия, библиотеки, спорт и образование'],
  forestry: ['Orman, Ağaç Dikme & Yangın Önleme', 'Forests, tree planting & fire prevention', 'Wald, Baumpflanzung & Brandschutz', 'Леса, посадка деревьев и профилактика пожаров'],
  recycling: ['Geri Dönüşüm & Atık Yönetimi', 'Recycling & waste management', 'Recycling & Abfallentsorgung', 'Переработка и обращение с отходами'],
  headline: ['Manavgat Gündem & Etkinlikler', 'Manavgat news & events', 'Aktuelles & Veranstaltungen', 'Новости и события Манавгата'],
  sheetTitle: ['Hızlı Bildir', 'Quick report', 'Schnellmeldung', 'Быстрое обращение'],
  all: ['Tümü', 'See all', 'Alle ansehen', 'Смотреть всё'],
  news: ['Gündem', 'News', 'Aktuelles', 'Новости'],
  event: ['Etkinlik', 'Event', 'Veranstaltung', 'Событие'],
  missing: ['Sayfa bulunamadı', 'Page not found', 'Seite nicht gefunden', 'Страница не найдена'],
} satisfies Record<string, readonly [string, string, string, string]>

export type Message = keyof typeof messages
export function translate(language: Language, message: Message) {
  return messages[message][languages.indexOf(language)]
}

export type Copy = (source: string, values?: Record<string, string | number>) => string

export function localize(language: Language, source: string, values?: Record<string, string | number>) {
  const translations = Object.hasOwn(citizenCopy, source) ? citizenCopy[source] : undefined
  const value = translations?.[languages.indexOf(language) - 1] ?? source
  return values ? value.replace(/\{(\w+)\}/g, (token, key: string) => String(values[key] ?? token)) : value
}

export const locales = { TR: 'tr-TR', EN: 'en-GB', DE: 'de-DE', RU: 'ru-RU' }

export const LanguageContext = createContext<{
  language: Language
  setLanguage: (language: Language) => void
  t: (message: Message) => string
  copy: Copy
}>({
  language: 'TR',
  setLanguage: () => {},
  t: (message: Message) => translate('TR', message),
  copy: source => source,
})

export function useLanguage() {
  return useContext(LanguageContext)
}
