import {
  Building2, ClipboardList, Cross, HandHeart, LayoutGrid, Mail, MapPinned,
  PackageSearch, PawPrint, ShieldAlert, Sparkles, Sprout, UserRound, Wrench, Zap, type LucideIcon,
} from 'lucide-react'

export type CityModule = {
  path: string
  label: string
  icon: LucideIcon
  color: string
}

export const outages = {
  path: '/kesintiler', label: 'Kesintiler', icon: Zap, color: 'bg-red-100 text-alert',
}
export const map = { path: '/harita', label: 'Harita', icon: MapPinned, color: 'bg-sky-100 text-sea' }
export const mayor = { path: '/baskan', label: 'Başkan Burada', icon: UserRound, color: 'bg-emerald-100 text-leaf' }
export const services = { path: '/hizmetler', label: 'Hizmetler', icon: LayoutGrid, color: 'bg-sky-100 text-sea' }
export const assistant = { path: '/asistan', label: 'Manavgat Asistan', icon: Sparkles, color: 'bg-teal-100 text-leaf' }
export const agriculture = { path: '/tarim', label: 'Tarım & Hava', icon: Sprout, color: 'bg-green-100 text-green-800' }
export const shortcuts = [
  { path: '/talepler', label: 'lookup', icon: ClipboardList, color: 'bg-sky-100 text-sky-700' },
  { ...outages, label: 'outages' },
  { path: '/hizmetler/e-belediye', label: 'municipality', icon: Building2, color: 'bg-emerald-100 text-emerald-700' },
  { path: '/hizmetler/eczaneler', label: 'pharmacies', icon: Cross, color: 'bg-rose-100 text-rose-700' },
  { path: '/hizmetler/hayvanlar', label: 'animalsLost', icon: PawPrint, color: 'bg-teal-100 text-teal-700' },
  { path: '/hizmetler/acil-hatlar', label: 'emergency', icon: ShieldAlert, color: 'bg-blue-100 text-blue-700' },
] as const

export const reportKinds = [
  {
    type: 'ariza', label: 'Hasar/Arıza Bildir', icon: Wrench, color: 'bg-emerald-100 text-leaf',
    categories: ['Yol / Asfalt Çukur', 'Sokak Aydınlatması', 'Su / Kanalizasyon', 'Çöp / Temizlik', 'Park / Yeşil Alan', 'Kaldırım / Trafik'],
  },
  {
    type: 'kayip_buluntu', label: 'Kayıp & Buluntu', icon: PackageSearch, color: 'bg-violet-100 text-violet-600',
    categories: ['Kayıp Eşya', 'Bulunan Eşya', 'Kayıp Hayvan', 'Bulunan Hayvan'],
  },
  {
    type: 'sokak_hayvani', label: 'Sokak Hayvanı Destek', icon: HandHeart, color: 'bg-teal-100 text-teal-700',
    categories: ['Yaralı Hayvan', 'Hasta Hayvan', 'Mama / Su', 'Barınma', 'Diğer'],
  },
  {
    type: 'baskan_burada', label: 'Başkana Yaz', icon: Mail, color: 'bg-sky-100 text-sea',
    categories: ['Talep', 'Öneri', 'Şikâyet', 'Teşekkür'],
  },
] as const

export const neighborhoodCenters: Record<string, [number, number]> = {
  Bahçelievler: [36.7843, 31.4355],
  'Yukarı Pazarcı': [36.7885, 31.4455],
  'Aşağı Pazarcı': [36.7832, 31.4480],
  Sorgun: [36.7738, 31.4273],
  Side: [36.7724, 31.3973],
  Sarılar: [36.8050, 31.4250],
  Evrenseki: [36.8383, 31.3556],
  Ilıca: [36.8170, 31.3628],
  Yayla: [36.7880, 31.4545],
  Kasaplar: [36.7858, 31.4412],
  Emek: [36.7852, 31.4605],
  Türkbeleni: [36.7985, 31.4490],
  Çağlayan: [36.7915, 31.4385],
}
export const neighborhoods = Object.keys(neighborhoodCenters)

export const stories = [
  {
    slug: 'side-konserleri', category: 'Etkinlik', image: '/side.jpg',
    title: 'Side Antik Kenti Akşam Konserleri',
    description: 'Gün batımında Side’de buluşuyoruz. Antik kentin tarihi dokusu içinde düzenlenen açık hava konserlerinde yerel müzisyenler sahne alacak.',
  },
  {
    slug: 'selale', category: 'Gündem', image: '/selale.jpg',
    title: 'Manavgat Şelalesi Çevre Düzenlemesi',
    description: 'Şelale çevresindeki yürüyüş yolları ve seyir alanları yenileniyor. Çalışmalar kapsamında gölgeli dinlenme alanları da artırılacak.',
  },
  {
    slug: 'turkbeleni', category: 'Gündem', image: '/turkbeleni.jpg',
    title: 'Türkbeleni Kent Ormanı Amfi Tiyatro Yeni Sezon Hazırlıkları',
    description: 'Türkbeleni’nde açık hava gösterileri için hazırlıklar başladı. Yeni sezon öncesinde sahne aydınlatması ve oturma alanları bakımdan geçiriliyor.',
  },
]
