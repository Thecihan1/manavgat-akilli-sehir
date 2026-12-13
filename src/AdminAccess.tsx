import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { supabase } from './lib/supabase'

const requireAdmin = import.meta.env.VITE_ADMIN_AUTH_REQUIRED === 'true'

export function AdminLogout() {
  if (!requireAdmin) return null
  return <button onClick={() => supabase.auth.signOut({ scope: 'local' })}><LogOut size={18} />Çıkış yap</button>
}

export default function AdminAccess({ children }: { children: ReactNode }) {
  const [allowed, setAllowed] = useState(!requireAdmin)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!requireAdmin) return
    const { data } = supabase.auth.onAuthStateChange((_, session) => {
      setAllowed(session?.user.app_metadata.role === 'municipal_admin')
    })
    return () => data.subscription.unsubscribe()
  }, [])

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: String(values.get('email')).trim(), password: String(values.get('password')),
      })
      if (error || data.user?.app_metadata.role !== 'municipal_admin') {
        if (data.session) await supabase.auth.signOut({ scope: 'local' })
        setError('Yönetici oturumu açılamadı. Bilgilerinizi ve yetkinizi kontrol edin.')
      }
    } catch {
      setError('Oturum açılamadı. Bağlantınızı kontrol edin.')
    } finally {
      setBusy(false)
    }
  }

  if (allowed) return children
  return (
    <main className="grid min-h-dvh place-items-center bg-slate-100 p-5">
      <form className="panel grid w-full max-w-sm gap-4 p-7" onSubmit={login}>
        <img src="/favicon.svg" width="44" alt="" />
        <h1 className="text-xl font-extrabold">Belediye Yönetim Paneli</h1>
        <label><span className="field-title">E-posta</span><input className="field" name="email" type="email" autoComplete="username" required /></label>
        <label><span className="field-title">Parola</span><input className="field" name="password" type="password" autoComplete="current-password" required /></label>
        {error && <p className="error-box" role="alert">{error}</p>}
        <button className="primary-button" disabled={busy}>Giriş yap</button>
        <Link to="/" className="text-center text-sm font-bold text-emerald-700">Vatandaş Uygulamasına Dön</Link>
      </form>
    </main>
  )
}
