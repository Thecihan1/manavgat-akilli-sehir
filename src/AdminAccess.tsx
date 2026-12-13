import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Landmark, LogOut } from 'lucide-react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'

export function AdminLogout() {
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  async function logout() {
    setBusy(true)
    setFailed(false)
    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' })
      if (error) setFailed(true)
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button type="button" disabled={busy} onClick={logout}>
        <LogOut size={18} />{busy ? 'Çıkış yapılıyor…' : 'Çıkış Yap'}
      </button>
      {failed && <p role="alert" className="px-3 text-xs text-red-200">Çıkış yapılamadı. Tekrar deneyin.</p>}
    </>
  )
}

type Access = 'checking' | 'signed-out' | 'staff' | 'unavailable'

export default function AdminAccess({ children }: { children: ReactNode }) {
  const [access, setAccess] = useState<Access>('checking')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    let generation = 0
    let verifiedToken: string | undefined
    let timer: number | undefined

    function check(session: Session | null) {
      if (!active) return
      if (session && verifiedToken === session.access_token) return

      const request = ++generation
      window.clearTimeout(timer)
      verifiedToken = undefined
      if (!session) {
        setAccess('signed-out')
        return
      }

      setAccess('checking')
      // Run the Auth request after the auth-state callback has returned.
      timer = window.setTimeout(async () => {
        try {
          const { data, error } = await supabase.auth.getUser(session.access_token)
          if (!active || request !== generation) return
          if (error) {
            setAccess('unavailable')
            return
          }
          if (data.user?.app_metadata.role !== 'municipal_admin') {
            setError('Bu hesabın belediye yönetim paneline erişim yetkisi yok.')
            const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' })
            if (active && request === generation) {
              setAccess(signOutError ? 'unavailable' : 'signed-out')
            }
            return
          }
          verifiedToken = session.access_token
          setAccess('staff')
        } catch {
          if (active && request === generation) setAccess('unavailable')
        }
      }, 0)
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== 'INITIAL_SESSION') check(session)
    })
    const initialGeneration = generation
    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active || generation !== initialGeneration) return
      if (error) setAccess('unavailable')
      else check(data.session)
    }).catch(() => {
      if (active && generation === initialGeneration) setAccess('unavailable')
    })

    return () => {
      active = false
      window.clearTimeout(timer)
      subscription.unsubscribe()
    }
  }, [])

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const values = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: String(values.get('email')).trim(),
        password: String(values.get('password')),
      })
      if (error || !data.session) setError('Giriş yapılamadı. E-posta ve şifrenizi kontrol edin.')
    } catch {
      setError('Giriş yapılamadı. Bağlantınızı kontrol edin.')
    } finally {
      setBusy(false)
    }
  }

  if (access === 'staff') return children

  return (
    <main className="grid min-h-dvh place-items-center bg-slate-100 p-5">
      <section className="panel grid w-full max-w-sm gap-4 p-7" aria-labelledby="staff-title">
        <div className="flex items-center gap-3">
          <img src="/icon.svg" width="44" height="44" alt="" />
          <div>
            <p className="text-xs font-bold text-slate-600">Manavgat Belediyesi</p>
            <h1 id="staff-title" className="text-lg font-extrabold">Belediye Personel Girişi</h1>
          </div>
        </div>
        {access === 'checking' ? (
          <p role="status" className="text-sm text-slate-600">Oturum doğrulanıyor…</p>
        ) : (
          <form onSubmit={login} className="grid gap-4">
            <label><span className="field-title">E-posta</span><input className="field" name="email" type="email" autoComplete="username" required /></label>
            <label><span className="field-title">Şifre</span><input className="field" name="password" type="password" autoComplete="current-password" required /></label>
            {(error || access === 'unavailable') && (
              <p className="error-box" role="alert">{error || 'Oturum doğrulanamadı. Tekrar giriş yapın.'}</p>
            )}
            <button type="submit" className="primary-button" disabled={busy}>
              <Landmark size={17} />{busy ? 'Giriş yapılıyor…' : 'Giriş Yap'}
            </button>
          </form>
        )}
        <Link to="/" className="text-center text-sm font-bold text-emerald-700">Vatandaş Uygulamasına Dön</Link>
      </section>
    </main>
  )
}
