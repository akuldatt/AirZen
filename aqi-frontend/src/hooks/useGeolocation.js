import { useState, useEffect } from 'react'

const useGeolocation = () => {
  const [coords,  setCoords]  = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation not supported by your browser.')
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: parseFloat(pos.coords.latitude.toFixed(4)),
          lon: parseFloat(pos.coords.longitude.toFixed(4)),
        })
        setLoading(false)
      },
      (err) => {
        const msgs = {
          1: 'Location access denied. Search by city below.',
          2: 'Location unavailable. Try searching by city.',
          3: 'Location timed out. Try again.',
        }
        setError(msgs[err.code] || 'Could not get location.')
        setLoading(false)
      },
      { timeout:10000, maximumAge:300000, enableHighAccuracy:false }
    )
  }

  useEffect(() => { requestLocation() }, [])

  return { coords, loading, error, retry: requestLocation }
}

export default useGeolocation
