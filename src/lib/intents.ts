import { neighborhoods } from '../city'
import { servicePaths } from './services'
import { normalize } from './text'

export const quickQuestions = [
  "Sorgun'da su kesintisi var mı?",
  'Yoldaki çukuru nasıl bildiririm?',
  'Bugün hava ve toprak nemi nasıl?',
  'Nöbetçi eczaneler',
  'Yaralı hayvan ihbarı',
  'Side plaj bilgileri',
]

type Reply = { text: string, label: string, to: string, district?: string }

export function replyTo(question: string): Reply {
  const text = normalize(question).replace(/[^\p{L}\d]+/gu, ' ')
  const district = neighborhoods.find(name => new RegExp(`\\b${normalize(name)}\\b`).test(text))

  if (/\b(orman yangin|yangin ihbar|alev|duman)/.test(text)) return {
    text: 'Orman yangını veya duman görüyorsanız 112’yi arayıp konumu bildirin.',
    label: 'Orman ve yangın rehberi', to: servicePaths.forestry,
  }
  if (/\b(acil hat|acil durum|zabita|halk masa|112|153|185|186)/.test(text)) return {
    text: 'Manavgat Halk Masası ve ilgili arıza hatlarını rehberden arayabilirsiniz. Acil durumlarda 112’yi arayın.',
    label: 'Zabıta ve acil hatlar', to: servicePaths.emergency,
  }
  if (/\b(kesinti|(?:su(?:lar)?|elektrik(?:ler)?) (yok|kesik|kesildi|gelmiyor|ne zaman)|asat|aedas)/.test(text)) return {
    district,
    text: '{name} için güncel durumu ASAT veya AEDAŞ’ın resmî duyurusundan kontrol edin. Kesintiler sayfasında iki kurumun bağlantısı da var.',
    label: 'Planlı kesintilere bak', to: '/kesintiler',
  }
  if (/\b(eczane|nobetci|ilac)/.test(text)) return {
    text: 'Merkez, Side ve Sorgun eczanelerini rehberde arayabilirsiniz. Yola çıkmadan önce Antalya Eczacı Odası’nın günlük nöbet listesini kontrol edin.',
    label: 'Eczane rehberini aç', to: servicePaths.pharmacies,
  }
  if (/\b(kayip|buluntu|kaybettim|esya buldum|cuzdan buldum)/.test(text)) return {
    text: 'Manavgat’taki kayıp ve buluntu ilanlarını inceleyebilir veya konum ve fotoğrafla yeni ilan açabilirsiniz.',
    label: 'Kayıp ve buluntu ilanları', to: servicePaths.lost,
  }
  if (/\b(yarali|hayvan|kedi|kopek|mama|barinak)/.test(text)) return {
    text: 'Yaralı hayvan ihbarında mahalleyi ve haritadaki konumu belirtin. Güvenliyse fotoğraf ekleyin. Acil müdahale için belediyenin Halk Masasını arayabilirsiniz.',
    label: 'Hayvan desteği ve ihbar', to: servicePaths.animals,
  }
  if (/\b(tarim|sera|hava|toprak|nem|simsek|firtina|yagmur|hal|sulama|ruzgar|cape|sicaklik)/.test(text)) return {
    text: 'Manavgat için anlık hava, toprak nemi ve beş günlük tahmin Tarım, Sera & Hava sayfasında. Hal fiyat aralıklarına da oradan bakabilirsiniz.',
    label: 'Tarım, Sera & Hava', to: '/tarim',
  }
  if (/\b(baskan|anket|oylama|belediye baskani|oneri)/.test(text)) return {
    text: 'Başkan Burada’dan mahalle anketlerine katılabilir, çözülen talepleri görebilir veya başkana yazabilirsiniz.',
    label: 'Başkan Burada', to: '/baskan',
  }
  if (/\b(plaj|deniz|turis|antik|selale|kanyon|mavi bayrak)/.test(text)) return {
    text: 'Side Antik Kenti, Sorgun ve Evrenseki halk plajları ile Şelale ve Köprülü Kanyon bilgileri gezi rehberinde.',
    label: 'Plaj ve gezi rehberi', to: servicePaths.beaches,
  }
  if (/\b(kutuphane|kitap|kurs|spor|egitim|etkinlik|konser|genclik)/.test(text)) return {
    text: 'Etkinlik duyuruları, halk kütüphanesi ve spor ile eğitim başvurularına Şehir Yaşamı bölümünden ulaşabilirsiniz.',
    label: 'Etkinlik, kütüphane ve spor', to: servicePaths.activities,
  }
  if (/\b(fidan|orman|agac|turkbeleni)/.test(text)) return {
    text: 'Türkbeleni ve Manavgat’taki ağaçlandırma çalışmaları, fidan desteği ve orman yangını ihbar bilgileri orman rehberinde.',
    label: 'Orman ve fidan rehberi', to: servicePaths.forestry,
  }
  if (/\b(stk|gonullu|dernek|afad|kizilay|tema)/.test(text)) return {
    text: 'Manavgat’taki yerel girişimler ve AFAD, Kızılay, TEMA gönüllülük bağlantıları STK rehberinde.',
    label: 'Bölgesel STK rehberi', to: servicePaths.associations,
  }
  if (/\b(imar|vergi|borc|parsel|e belediye|ruhsat)/.test(text)) return {
    text: 'Vergi ve borç sorgulama için E-Belediye, ada/parsel bilgisiyle imar durumunu incelemek için E-İmar bağlantısını kullanın.',
    label: 'E-Belediye ve E-İmar', to: servicePaths.municipality,
  }
  if (/\b(cukur|ariza|hasar|asfalt|aydinlatma|kaldirim|kanalizasyon)/.test(text)) return {
    text: 'Arıza formunda ilgili kategoriyi seçin. Mahalle ve konum ekleyip mümkünse fotoğrafla gönderin. Takip kodu başvurunuzun durumunu gösterir.',
    label: 'Arıza bildir', to: '/bildir?tip=ariza',
  }
  if (/\b(atik|geri donusum|cop|cevre|cam|bitkisel yag|pil)\b/.test(text)) return {
    text: 'Cam, pil ve kullanılmış bitkisel yağ için teslim bilgilerini ve Manavgat Atık Getirme Merkezi’ni geri dönüşüm rehberinde bulabilirsiniz.',
    label: 'Geri dönüşüm rehberi', to: servicePaths.recycling,
  }
  if (/\b(takip|talep|basvuru kod)/.test(text)) return {
    text: 'Takip kodunuzu veya mahallenizi yazarak bildirim durumunu sorgulayabilirsiniz.',
    label: 'Talepler & Takip', to: '/talepler',
  }
  return {
    text: 'Bu soruyu bir hizmetle eşleştiremedim. Kesinti, arıza, hava, eczane, plaj veya kütüphane gibi bir konu yazabilir ya da hizmetleri arayabilirsiniz.',
    label: 'Hizmetler merkezine git', to: '/hizmetler',
  }
}
