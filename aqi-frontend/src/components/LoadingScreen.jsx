export default function LoadingScreen({ message = 'Fetching air quality data...' }) {
  return (
    <div className="flex flex-col items-center justify-center
                    py-20 gap-4 animate-fade-in">

      {/* Animated rings */}
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 rounded-full"
          style={{
            border:    '3px solid rgba(34,197,94,0.15)',
          }}/>
        <div className="absolute inset-0 rounded-full animate-spin"
          style={{
            border:      '3px solid transparent',
            borderTop:   '3px solid #22c55e',
          }}/>
        <div className="absolute inset-2 rounded-full animate-spin"
          style={{
            border:         '2px solid transparent',
            borderTop:      '2px solid #3b82f6',
            animationDelay: '0.15s',
          }}/>
        <div className="absolute inset-4 rounded-full flex
                        items-center justify-center">
          <span style={{ fontSize:'14px' }}>🌍</span>
        </div>
      </div>

      {/* Message */}
      <div className="text-center">
        <p className="text-sm font-semibold text-gray-600">
          {message}
        </p>
        <p className="text-xs text-gray-400 mt-1">
          Connecting to air quality stations...
        </p>
      </div>

      {/* Animated dots */}
      <div className="flex gap-1.5">
        {[0, 1, 2].map(i => (
          <div key={i}
            className="w-2 h-2 rounded-full animate-pulse"
            style={{
              background:      '#22c55e',
              animationDelay:  `${i * 0.2}s`,
              opacity:         0.6,
            }}/>
        ))}
      </div>

    </div>
  )
}