import {
  BookOpen, Building2, Cross, HandHeart, Landmark, Leaf, PackageSearch, PawPrint, Recycle,
  ShieldAlert, Sprout, TreePine, Umbrella, Users, Zap, type LucideIcon,
} from 'lucide-react'
import type { Message } from './language'

export const servicePaths = {
  municipality: '/hizmetler/e-belediye',
  pharmacies: '/hizmetler/eczaneler',
  emergency: '/hizmetler/acil-hatlar',
  lost: '/hizmetler/kayip-buluntu',
  animals: '/hizmetler/hayvanlar',
  associations: '/hizmetler/stk',
  beaches: '/hizmetler/plajlar',
  activities: '/hizmetler/etkinlik-kultur',
  forestry: '/hizmetler/orman',
  recycling: '/hizmetler/geri-donusum',
}

type Service = { title: Message, path: string, icon: LucideIcon, keywords: string }
type Group = { title: Message, icon: LucideIcon, color: string, services: Service[] }

export const serviceGroups: Group[] = [
  {
    title: 'basicGroup', icon: Landmark, color: 'bg-sky-50 text-sky-800',
    services: [
      { title: 'government', path: servicePaths.municipality, icon: Building2, keywords: 'vergi borç ödeme parsel ada ruhsat' },
      { title: 'pharmacyDetail', path: servicePaths.pharmacies, icon: Cross, keywords: 'ilaç sağlık nöbet merkez Side Sorgun' },
      { title: 'contacts', path: servicePaths.emergency, icon: ShieldAlert, keywords: 'telefon ara halk masa 444 96 07 112 153 185 186 asat aedaş' },
      { title: 'plannedOutages', path: '/kesintiler', icon: Zap, keywords: 'su elektrik planlı kesinti asat aedaş' },
      { title: 'agriculture', path: '/tarim', icon: Sprout, keywords: 'ziraat hava nem toprak şimşek tarım hal fırtına' },
    ],
  },
  {
    title: 'supportGroup', icon: HandHeart, color: 'bg-emerald-50 text-emerald-800',
    services: [
      { title: 'classifieds', path: servicePaths.lost, icon: PackageSearch, keywords: 'ilan eşya cüzdan kayıp buluntu' },
      { title: 'animalSupport', path: servicePaths.animals, icon: PawPrint, keywords: 'kedi köpek yaralı mama besleme su barınak' },
      { title: 'associations', path: servicePaths.associations, icon: Users, keywords: 'kızılay afad tema dernek vakıf gönüllü' },
    ],
  },
  {
    title: 'cityGroup', icon: Umbrella, color: 'bg-sky-50 text-sky-800',
    services: [
      { title: 'tourism', path: servicePaths.beaches, icon: Umbrella, keywords: 'Side Sorgun evrenseki antik kent şelale köprülü kanyon deniz mavi bayrak' },
      { title: 'activities', path: servicePaths.activities, icon: BookOpen, keywords: 'kitap kültür konser spor kulüp kurs gençlik çalışma saatleri' },
    ],
  },
  {
    title: 'greenGroup', icon: Leaf, color: 'bg-emerald-50 text-emerald-800',
    services: [
      { title: 'forestry', path: servicePaths.forestry, icon: TreePine, keywords: 'Türkbeleni fidan orman yangın ağaç' },
      { title: 'recycling', path: servicePaths.recycling, icon: Recycle, keywords: 'çöp çevre atık cam pil yağ toplama' },
    ],
  },
]
