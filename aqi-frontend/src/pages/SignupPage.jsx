import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { apiSignup } from '../api/aqi.api'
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
    <h1 className="text-2xl font-bold text-gray-800">Join AirZen</h1>
    <p className="text-sm text-gray-500 mt-1">
      Monitor air quality around you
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

export default function SignupPage() {
  const { saveAuth } = useAuth()
  const navigate     = useNavigate()
  const [form, setForm]         = useState({ name:'', email:'', password:'', mobile_number:'' })
  const [error, setError]       = useState('')
  const [shake, setShake]       = useState(false)
  const [loading, setLoading]   = useState(false)
  const [showPass, setShowPass] = useState(false)

  const onChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await apiSignup(form)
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

  return (
    <div className="min-h-screen flex flex-col
                    items-center justify-center px-4 py-8">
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

            {/* Name */}
            <div className="animate-fade-up">
              <label className="block text-xs font-semibold text-gray-500
                                mb-1 uppercase tracking-wide">
                Full name
              </label>
              <input name="name" type="text" required
                value={form.name} onChange={onChange}
                placeholder="Akul Datt"
                className="w-full px-4 py-3 rounded-xl border border-gray-200
                           text-sm bg-gray-50 focus:outline-none focus:ring-2
                           focus:ring-blue-400 focus:bg-white transition-all duration-200"
              />
            </div>

            {/* Email */}
            <div className="animate-fade-up" style={{ animationDelay:'0.05s' }}>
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

            {/* Password */}
            <div className="animate-fade-up" style={{ animationDelay:'0.1s' }}>
              <label className="block text-xs font-semibold text-gray-500
                                mb-1 uppercase tracking-wide">
                Password
              </label>
              <div className="relative">
                <input name="password"
                  type={showPass ? 'text' : 'password'}
                  required
                  value={form.password} onChange={onChange}
                  placeholder="Minimum 6 characters"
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

            {/* Mobile */}
            <div className="animate-fade-up" style={{ animationDelay:'0.15s' }}>
              <label className="block text-xs font-semibold text-gray-500
                                mb-1 uppercase tracking-wide">
                Mobile number
                <span className="font-normal normal-case text-gray-400 ml-1">
                  (optional)
                </span>
              </label>
              <input name="mobile_number" type="tel"
                value={form.mobile_number} onChange={onChange}
                placeholder="9876543210"
                className="w-full px-4 py-3 rounded-xl border border-gray-200
                           text-sm bg-gray-50 focus:outline-none focus:ring-2
                           focus:ring-blue-400 focus:bg-white transition-all duration-200"
              />
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3 text-white rounded-xl font-semibold
                         text-sm active:scale-95 disabled:opacity-50
                         disabled:cursor-not-allowed transition-all duration-200
                         mt-2 shadow-sm hover:shadow-md"
              style={{ background:'linear-gradient(135deg, #22c55e, #16a34a)' }}>
              {loading
                ? <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white
                                     border-t-transparent rounded-full animate-spin"/>
                    Creating account...
                  </span>
                : 'Sign up free'}
            </button>

          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{' '}
            <Link to="/login"
              className="text-blue-500 font-semibold hover:underline">
              Log in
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