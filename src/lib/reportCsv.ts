import { reportKinds } from '../city'
import { trackingCode, type Report } from './reports'

const headings = ['Takip Kodu', 'Tarih', 'Tip', 'Kategori', 'Mahalle', 'Başlık', 'Durum', 'Destek Sayısı']
const csvDate = new Intl.DateTimeFormat('tr-TR', {
  day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Istanbul',
})

function csvField(value: string | number) {
  let field = String(value)
  // Keep user-entered text from being evaluated as an Excel formula.
  if (/^(?:[\t\r\n]|\s*[=+\-@＝＋－＠])/u.test(field)) field = "'" + field
  return '"' + field.replaceAll('"', '""') + '"'
}

export function downloadReportCsv(rows: Report[]) {
  const records = rows.map(row => [
    // The list's visible # prefix keeps Excel from coercing numeric tracking codes.
    `#${trackingCode(row.id)}`, csvDate.format(new Date(row.created_at)),
    reportKinds.find(kind => kind.type === row.type)?.label ?? row.type,
    row.category, row.neighborhood ?? '', row.title, row.status, row.upvotes,
  ])
  const content = [headings, ...records].map(fields => fields.map(csvField).join(';')).join('\r\n')
  const url = URL.createObjectURL(new Blob(['\uFEFF', content], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'manavgat-bildirimler.csv'
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
