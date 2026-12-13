import { locales, useLanguage } from './lib/language'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, CircleCheck, Landmark, Mail, MapPin, Vote } from 'lucide-react'
import { loadPolls, storedChoice, voteInPoll, voteKey, type Choice, type Poll } from './lib/polls'
import { supabase } from './lib/supabase'
import { useReports } from './lib/useReports'
import { ReportPhotos, StatusBadge } from './ReportParts'

function PollCard({ poll, onVote }: {
  poll: Poll
  onVote: (counts: Pick<Poll, 'votes_a' | 'votes_b'>) => void
}) {
  const { copy, language } = useLanguage()
  const [choice, setChoice] = useState(() => storedChoice(poll.id))
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(false)
  const percent = new Intl.NumberFormat(locales[language], { style: 'percent' })
  const total = poll.votes_a + poll.votes_b
  const percentA = total ? Math.round(poll.votes_a * 100 / total) : 0

  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key === voteKey(poll.id) || event.key === null) setChoice(storedChoice(poll.id))
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [poll.id])

  async function vote(value: Choice) {
    setError(false)
    setPending(true)
    try {
      const result = await voteInPoll(poll.id, value)
      if (result.counts) onVote(result.counts)
      setChoice(result.choice)
    } catch {
      setError(true)
    } finally {
      setPending(false)
    }
  }

  return (
    <article className="panel grid gap-3 p-4">
      <h3 className="text-sm font-extrabold leading-relaxed">{copy(poll.question)}</h3>
      {([
        ['a', poll.option_a, percentA],
        ['b', poll.option_b, total ? 100 - percentA : 0],
      ] as const).map(([value, label, percentage]) => (
        <button key={value} type="button" disabled={pending || !!choice} onClick={() => vote(value)}
          className="relative isolate overflow-hidden rounded-xl border border-emerald-100 bg-emerald-50/50 px-3 py-2.5 text-left text-xs font-bold disabled:cursor-default disabled:opacity-100">
          <span className="absolute inset-y-0 left-0 -z-10 bg-emerald-100 motion-safe:transition-[width]"
            style={{ width: percentage + '%' }} />
          <span className="flex items-center gap-2">
            {choice === value && <Check size={15} className="text-emerald-800" />}
            <span className="flex-1">{copy(label)}</span><span>{percent.format(percentage / 100)}</span>
          </span>
        </button>
      ))}
      <p role="status" className="text-xs text-slate-600">
        {copy('{count} oy', { count: total })}{choice ? ' · ' + copy('Bu tarayıcıda oy kullanıldı') : ''}
      </p>
      {error && <p role="alert" className="error-box">{copy("Oy kaydedilemedi. Bağlantıyı ve tarayıcı depolama iznini kontrol edip tekrar deneyin.")}</p>}
    </article>
  )
}

let channelNumber = 0

function Polls() {
  const { copy } = useLanguage()
  const [polls, setPolls] = useState<Poll[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let active = true
    let latest = 0
    async function refresh() {
      const request = ++latest
      try {
        const rows = await loadPolls()
        if (active && request === latest) {
          setPolls(previous => rows.map(row => {
            const old = previous?.find(poll => poll.id === row.id)
            return old ? {
              ...row,
              votes_a: Math.max(old.votes_a, row.votes_a),
              votes_b: Math.max(old.votes_b, row.votes_b),
            } : row
          }))
          setFailed(false)
        }
      } catch {
        if (active && request === latest) setFailed(true)
      }
    }
    const channel = supabase.channel(`mayor-polls-${++channelNumber}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'polls' }, refresh)
      .subscribe(status => { if (status === 'SUBSCRIBED') void refresh() })
    void refresh()
    const interval = window.setInterval(() => { if (!document.hidden) void refresh() }, 30000)
    return () => {
      active = false
      window.clearInterval(interval)
      void supabase.removeChannel(channel)
    }
  }, [retry])

  return (
    <section aria-labelledby="polls-title" className="grid gap-3">
      <div>
        <h2 id="polls-title" className="flex items-center gap-2 font-extrabold"><Vote size={21} className="text-emerald-700" /> {copy("Söz Sende")}</h2>
        <p className="mt-1 text-xs text-slate-600">{copy("Canlı mahalle anketleri")}</p>
      </div>
      {failed && <p role="alert" className="error-box">{copy("Anketler alınamadı.")} <button className="font-bold underline" onClick={() => setRetry(n => n + 1)}>{copy("Tekrar dene")}</button></p>}
      {!polls && !failed && <p role="status" className="panel p-4 text-sm text-slate-600">{copy("Anketler yükleniyor…")}</p>}
      {polls?.map(poll => <PollCard key={poll.id} poll={poll} onVote={counts =>
        setPolls(current => current?.map(row => row.id === poll.id ? {
          ...row,
          votes_a: Math.max(row.votes_a, counts.votes_a),
          votes_b: Math.max(row.votes_b, counts.votes_b),
        } : row) ?? null)
      } />)}
    </section>
  )
}

function ResolvedWall() {
  const { copy, language } = useLanguage()
  const date = new Intl.DateTimeFormat(locales[language], { dateStyle: 'medium', timeZone: 'Europe/Istanbul' })
  const { reports, failed, retry } = useReports(false, true)
  return (
    <section aria-labelledby="resolved-title" className="grid gap-3">
      <h2 id="resolved-title" className="flex items-center gap-2 font-extrabold"><CircleCheck size={20} className="text-emerald-700" /> {copy("Şeffaf Çözüm Duvarı")}</h2>
      {failed && <p role="alert" className="error-box">{copy("Çözülen talepler alınamadı.")} <button className="font-bold underline" onClick={retry}>{copy("Tekrar dene")}</button></p>}
      {!reports && !failed && <p role="status" className="text-sm text-slate-600">{copy("Çözülen talepler yükleniyor…")}</p>}
      {reports?.length === 0 && !failed && <p className="panel p-4 text-sm text-slate-600">{copy("Çözülen talepler burada şeffaf şekilde yayınlanır.")}</p>}
      {reports?.map(report => (
        <article key={report.id} className="panel overflow-hidden">
          <ReportPhotos report={report} />
          <div className="grid gap-2 p-4">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <p className="text-xs font-bold text-slate-600">{copy(report.category)}</p>
              <StatusBadge status={report.status} />
            </div>
            <h3 className="text-sm font-extrabold wrap-anywhere">{report.title}</h3>
            <p className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600">
              <MapPin size={14} /> {report.neighborhood || copy('Mahalle belirtilmedi')} · {copy('Bildirim')} {date.format(new Date(report.created_at))}
            </p>
          </div>
        </article>
      ))}
    </section>
  )
}

export default function Mayor() {
  const { copy } = useLanguage()
  return (
    <div className="report-page grid gap-6">
      <header className="rounded-[22px] bg-linear-to-br from-[#123447] to-[#08634e] p-5 text-white">
        <Landmark size={26} className="mb-3 text-emerald-200" />
        <h1 className="text-2xl font-extrabold tracking-tight">{copy("Başkan Burada")}</h1>
        <p className="mt-2 text-sm leading-relaxed text-emerald-50">{copy("Manavgat Belediyesi olarak öneri ve taleplerinizi dinliyoruz. Mahallenizle ilgili kararlara katılabilir ve çözülen talepleri takip edebilirsiniz.")}</p>
        <Link to="/bildir?tip=baskan_burada" className="mt-4 flex items-center gap-2 rounded-xl bg-white px-3 py-3 text-sm font-extrabold text-emerald-900">
          <Mail size={18} /> {copy("Başkana Doğrudan Yaz")} <ArrowRight size={17} className="ml-auto" />
        </Link>
      </header>
      <Polls />
      <ResolvedWall />
    </div>
  )
}
