export default function Footer() {
  return (
    <footer className="glass-nav mt-6">
      <div className="container-main py-3">

        {/* Main row */}
        <div className="flex flex-wrap items-center justify-between gap-3">

          {/* Brand — same as navbar */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center w-9 h-9
                            rounded-xl shadow-sm flex-shrink-0"
              style={{ background:'linear-gradient(135deg,#22c55e,#16a34a)' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10"
                  fill="white" fillOpacity="0.3"/>
                <circle cx="12" cy="12" r="4" fill="white"/>
                <line x1="12" y1="4" x2="12" y2="7"
                  stroke="white" strokeWidth="2" strokeLinecap="round"/>
                <line x1="12" y1="17" x2="12" y2="20"
                  stroke="white" strokeWidth="2" strokeLinecap="round"/>
                <line x1="4" y1="12" x2="7" y2="12"
                  stroke="white" strokeWidth="2" strokeLinecap="round"/>
                <line x1="17" y1="12" x2="20" y2="12"
                  stroke="white" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <div>
              <p className="text-base font-bold leading-none"
                style={{ color:'#166534' }}>
                AirZen
              </p>
              <p className="text-xs leading-none mt-0.5"
                style={{ color:'#16a34a' }}>
                Air quality monitor
              </p>
            </div>
          </div>

          {/* Data Sources */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-gray-500">
              Data Sources:
            </span>
            {['OpenAQ','WAQI','OpenWeatherMap','Open-Meteo'].map((s,i,arr) => (
              <span key={s} className="flex items-center gap-2">
                <span className="text-xs text-gray-500">{s}</span>
                {i < arr.length-1 && (
                  <span className="text-gray-300 text-xs">|</span>
                )}
              </span>
            ))}
          </div>

          {/* Disclaimer */}
          <div className="hidden md:block text-right">
            <p className="text-xs text-gray-400">
              For informational use only
            </p>
            <p className="text-gray-300 mt-0.5" style={{ fontSize:'11px' }}>
              Data may vary from ground sensors
            </p>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="border-t border-gray-100 mt-2.5 pt-2.5
                        flex flex-wrap items-center
                        justify-between w-full gap-1">
          <p className="text-xs text-gray-400">
            © {new Date().getFullYear()} AirZen — Air Quality Analytics
            &amp; Prediction System. All rights reserved.
          </p>
          <p className="text-xs text-gray-400">
            MCA Final Year Project &nbsp;·&nbsp;
            Developed by&nbsp;
            <span className="font-semibold" style={{ color:'#16a34a' }}>
              Akul Datt
            </span>
            &nbsp;·&nbsp;
            <a href="https://github.com" target="_blank" rel="noreferrer"
              className="text-gray-400 hover:text-green-500
                         transition-colors duration-200">
              GitHub
            </a>
            &nbsp;|&nbsp;
            <a href="https://linkedin.com" target="_blank" rel="noreferrer"
              className="text-gray-400 hover:text-blue-500
                         transition-colors duration-200">
              LinkedIn
            </a>
          </p>
        </div>

      </div>
    </footer>
  )
}