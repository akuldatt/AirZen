import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { apiLogin } from '../api/aqi.api'
import { useAuth } from '../context/AuthContext'

const AirZenLogo = () => (
  <div className="flex flex-col items-center justify-center mb-8 animate-fade-up">
    <div className="flex items-center justify-center w-16 h-16
                    rounded-2xl shadow-lg mb-4"
      style={{ background:'linear-gradient(135deg, #22c55e, #16a34a)' }}>
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"
          fill="white" fillOpacity="0.3"/>
        <path d="M8 12c0-2.21 1.79-4 4-4s4 1.79 4 4-1.79 4-4 4-4-1.79-4-4z"
          fill="white"/>
        <path d="M12 6v2M12 16v2M6 12H8M16 12h2"
          stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    </div>
    <h1 className="text-2xl font-bold text-gray-800">Welcome to AirZen</h1>
    <p className="text-sm text-gray-500 mt-1">
      Log in to check air quality
    </p>
  </div>
)

const EyeIcon = ({ open }) => open ? (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
) : (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/>
    <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
)

export default function LoginPage() {
  const { saveAuth } = useAuth()
  const navigate     = useNavigate()
  const [form, setForm]             = useState({ email:'', password:'' })
  const [error, setError]           = useState('')
  const [shake, setShake]           = useState(false)
  const [loading, setLoading]       = useState(false)
  const [showPass, setShowPass]     = useState(false)
  const [showForgot, setShowForgot] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotSent, setForgotSent]   = useState(false)

  const onChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await apiLogin(form)
      saveAuth(res.data.token, res.data.user)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
      setShake(true)
      setTimeout(() => setShake(false), 500)
    } finally {
      setLoading(false)
    }
  }

  const handleForgot = (e) => {
    e.preventDefault()
    if (!forgotEmail) return
    setForgotSent(true)
  }

  if (showForgot) {
    return (
      <div className="min-h-screen flex flex-col
                      items-center justify-center px-4">
        <div className="w-full max-w-md">
          <AirZenLogo />
          <div className="glass-white rounded-2xl shadow-lg p-8 animate-fade-up">
            {forgotSent ? (
              <div className="text-center py-4">
                <div className="text-5xl mb-4">📧</div>
                <h2 className="text-lg font-bold text-gray-800 mb-2">
                  Check your email
                </h2>
                <p className="text-sm text-gray-500 mb-6">
                  If <span className="font-semibold text-gray-700">
                    {forgotEmail}
                  </span> is registered you will receive a reset link shortly.
                </p>
                <button
                  onClick={() => {
                    setShowForgot(false)
                    setForgotSent(false)
                    setForgotEmail('')
                  }}
                  className="w-full py-3 bg-blue-500 text-white rounded-xl
                             font-semibold text-sm hover:bg-blue-600
                             transition-all duration-200">
                  Back to login
                </button>
              </div>
            ) : (
              <>
                <h2 className="text-lg font-bold text-gray-800 mb-1">
                  Reset your password
                </h2>
                <p className="text-sm text-gray-500 mb-6">
                  Enter your email and we'll send you a reset link.
                </p>
                <form onSubmit={handleForgot} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold
                                      text-gray-500 mb-1 uppercase tracking-wide">
                      Email address
                    </label>
                    <input type="email" required
                      value={forgotEmail}
                      onChange={e => setForgotEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200
                                 text-sm bg-gray-50 focus:outline-none focus:ring-2
                                 focus:ring-blue-400 focus:bg-white transition-all"
                    />
                  </div>
                  <button type="submit"
                    className="w-full py-3 bg-blue-500 text-white rounded-xl
                               font-semibold text-sm hover:bg-blue-600
                               transition-all duration-200 shadow-sm">
                    Send reset link
                  </button>
                </form>
                <button onClick={() => setShowForgot(false)}
                  className="w-full mt-3 py-2 text-sm text-gray-500
                             hover:text-gray-700 transition-all duration-200">
                  ← Back to login
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col
                    items-center justify-center px-4">
      <div className="w-full max-w-md">

        <AirZenLogo />

        <div className={`glass-white rounded-2xl shadow-lg p-8
                         ${shake ? 'animate-shake' : ''}`}>

          {error && (
            <div className="mb-5 px-4 py-3 bg-red-50 border border-red-200
                            rounded-xl text-sm text-red-600 animate-fade-in">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            <div className="animate-fade-up">
              <label className="block text-xs font-semibold text-gray-500
                                mb-1 uppercase tracking-wide">
                Email address
              </label>
              <input name="email" type="email" required
                value={form.email} onChange={onChange}
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-xl border border-gray-200
                           text-sm bg-gray-50 focus:outline-none focus:ring-2
                           focus:ring-blue-400 focus:bg-white transition-all duration-200"
              />
            </div>

            <div className="animate-fade-up" style={{ animationDelay:'0.05s' }}>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-gray-500
                                  uppercase tracking-wide">
                  Password
                </label>
                <button type="button" onClick={() => setShowForgot(true)}
                  className="text-xs text-blue-500 hover:underline font-medium">
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input name="password"
                  type={showPass ? 'text' : 'password'}
                  required
                  value={form.password} onChange={onChange}
                  placeholder="Your password"
                  className="w-full px-4 py-3 pr-12 rounded-xl border border-gray-200
                             text-sm bg-gray-50 focus:outline-none focus:ring-2
                             focus:ring-blue-400 focus:bg-white transition-all duration-200"
                />
                <button type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2
                             text-gray-400 hover:text-gray-600 transition-colors">
                  <EyeIcon open={showPass} />
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3 text-white rounded-xl font-semibold
                         text-sm active:scale-95 disabled:opacity-50
                         disabled:cursor-not-allowed transition-all duration-200
                         mt-2 shadow-sm hover:shadow-md"
              style={{ background:'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
              {loading
                ? <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white
                                     border-t-transparent rounded-full animate-spin"/>
                    Logging in...
                  </span>
                : 'Log in'}
            </button>

          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            No account?{' '}
            <Link to="/signup"
              className="text-blue-500 font-semibold hover:underline">
              Sign up free
            </Link>
          </p>

        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          AirZen — Real-time Air Quality Monitor
        </p>

      </div>
    </div>
  )
}