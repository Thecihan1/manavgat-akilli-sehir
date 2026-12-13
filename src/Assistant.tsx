import { useLanguage } from './lib/language'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, Send, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { quickQuestions, replyTo } from './lib/intents'

type Exchange = { question: string, suggested: boolean, answer: ReturnType<typeof replyTo> }

export default function Assistant() {
  const { copy } = useLanguage()
  const [input, setInput] = useState('')
  const [exchanges, setExchanges] = useState<Exchange[]>([])
  const messages = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (exchanges.length && messages.current) messages.current.scrollTop = messages.current.scrollHeight
  }, [exchanges])

  function ask(value: string, suggested = false) {
    const question = value.trim()
    if (!question) return
    setExchanges(previous => [...previous, { question, suggested, answer: replyTo(question) }])
    setInput('')
  }

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    ask(input)
  }

  return (
    <section className="assistant-screen">
      <header className="px-4 pt-4">
        <h1 className="flex items-center gap-2 text-lg font-extrabold leading-tight tracking-tight">
          <span className="spark"><Sparkles size={20} /></span>
          <span>{copy("Manavgat Akıllı Asistan")} <small className="block text-xs font-bold text-slate-600">{copy("Deneysel")}</small></span>
        </h1>
        <div className="my-3 flex gap-2 overflow-x-auto pb-2" role="group" aria-label={copy("Hızlı sorular")}>
          {quickQuestions.map(question => (
            <button key={question} type="button" className="category-chip shrink-0 hover:border-leaf"
              onClick={() => ask(question, true)}>{copy(question)}</button>
          ))}
        </div>
      </header>
      <div className="min-h-0 flex-1 space-y-4 overflow-auto px-4 pb-4" role="log"
        aria-label={copy("Sohbet")} aria-live="polite" ref={messages}>
        {exchanges.length === 0 && (
          <p className="panel mr-6 p-4 text-sm text-slate-700">{copy("Merhaba! Manavgat’ta bir hizmet mi arıyorsunuz? Bir soru yazın veya yukarıdaki sorulardan birini seçin.")}</p>
        )}
        {exchanges.map(({ question, suggested, answer }, index) => (
          <div className="space-y-2" key={index}>
            <p className="ml-auto max-w-[88%] rounded-2xl rounded-br-sm bg-sky-100 px-3.5 py-2.5 text-sm text-sky-950 wrap-anywhere">
              <span className="sr-only">{copy("Siz:")} </span>{suggested ? copy(question) : question}
            </p>
            <div className="panel mr-5 p-3.5 text-sm leading-relaxed">
              <p><span className="sr-only">{copy("Asistan:")} </span>{copy(answer.text, { name: answer.district ?? 'Manavgat' })}</p>
              <Link to={answer.to} className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-extrabold text-emerald-900 hover:bg-emerald-100">
                {copy(answer.label)}<ArrowRight size={15} />
              </Link>
            </div>
          </div>
        ))}
      </div>
      <form className="flex shrink-0 items-center gap-2 border-t border-slate-200 bg-white px-4 pt-3 pb-8" onSubmit={send}>
        <input className="field min-w-0" aria-label={copy("Mesajınız")} placeholder={copy("Manavgat hakkında bir soru yazın…")}
          value={input} onChange={event => setInput(event.target.value)} maxLength={500} />
        <button className="grid size-11 shrink-0 place-items-center rounded-xl bg-emerald-700 text-white"
          aria-label={copy("Gönder")} type="submit" disabled={!input.trim()}><Send size={19} /></button>
      </form>
    </section>
  )
}
