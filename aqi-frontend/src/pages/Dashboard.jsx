import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchAqiByCity, fetchAqiByCoords, fetchAdvisory } from '../api/aqi.api'
import { useAuth } from '../context/AuthContext'
import useGeolocation    from '../hooks/useGeolocation'
import Navbar            from '../components/Navbar'
import SearchBar         from '../components/SearchBar'
import AqiCard           from '../components/AqiCard'
import PollutantGrid     from '../components/PollutantGrid'
import AdvisoryPanel     from '../components/AdvisoryPanel'
import AqiMap            from '../components/AqiMap'
import TrendChart        from '../components/TrendChart'
import LoadingScreen     from '../components/LoadingScreen'
import ErrorMessage      from '../components/ErrorMessage'
import PredictionPanel   from '../components/PredictionPanel'
import CorrelationChart  from '../components/CorrelationChart'
import ReportGenerator   from '../components/ReportGenerator'
import AqiAlert          from '../components/AqiAlert'
import AiChatbot         from '../components/AiChatbot'
import QuickStats        from '../components/QuickStats'
import Footer            from '../components/Footer'

export default function Dashboard() {
  const { user }  = useAuth()
  const { coords, loading:gpsLoading, error:gpsError, retry } = useGeolocation()
  const [search,  setSearch]  = useState(null)

  useEffect(() => {
    if (coords && !search) {
      setSearch({ type:'coords', value:coords })
    }
  }, [coords])

  const {
    data:      aqiData,
    isLoading: aqiLoading,
    error:     aqiError,
    refetch,
  } = useQuery({
    queryKey: ['aqi', search],
    queryFn:  () => search?.type === 'city'
      ? fetchAqiByCity(search.value)
      : fetchAqiByCoords(search.value.lat, search.value.lon),
    enabled: !!search,
  })

  const {
    data:      advisory,
    isLoading: advLoading,
  } = useQuery({
    queryKey: ['advisory', aqiData?.aqi],
    queryFn:  () => fetchAdvisory(aqiData.aqi),
    enabled:  !!aqiData?.aqi,
  })

  const handleCitySearch   = (city) => setSearch({ type:'city', value:city })
  const handleCoordsSearch = (lat, lon, name) => setSearch({
    type:'coords', value:{ lat, lon }, label:name,
  })
  const handleLiveLocation = () => {
    if (coords) setSearch({ type:'coords', value:coords })
    else retry()
  }

  const isLoading = aqiLoading || advLoading

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good Morning'
    if (h < 17) return 'Good Afternoon'
    return 'Good Evening'
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="container-main py-6 flex-1">

        {/* Welcome banner */}
        <div className="mb-4 rounded-2xl p-5 animate-fade-up glass-white">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-800">
                {greeting()}, {user?.name?.split(' ')[0]}! 👋
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Here is the current air quality around you
              </p>
            </div>
            {aqiData && (
              <ReportGenerator
                aqiData={aqiData}
                advisory={advisory}
                prediction={null}
              />
            )}
          </div>
        </div>

        {/* Search bar */}
        <div className="mb-4" style={{ position:'relative', zIndex:500 }}>
          <SearchBar
            onCitySearch={handleCitySearch}
            onCoordsSearch={handleCoordsSearch}
            onLiveLocation={handleLiveLocation}
            gpsLoading={gpsLoading}
            gpsError={gpsError}
            onRetryGps={retry}
            hasSearched={search?.type === 'city'}
          />
        </div>

        {/* Loading */}
        {isLoading && (
          <LoadingScreen message={
            search?.type === 'coords'
              ? 'Fetching AQI for your location...'
              : `Fetching AQI for ${search?.value}...`
          }/>
        )}

        {/* Error */}
        {aqiError && !isLoading && (
          <ErrorMessage
            message={aqiError.message}
            onRetry={refetch}
          />
        )}

        {/* Results */}
        {aqiData && !isLoading && (
          <>
            <AqiAlert aqiData={aqiData} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">

              {/* Left column */}
              <div className="lg:col-span-2 space-y-4">
                <AqiCard data={{
                  ...aqiData,
                  city: search?.label || aqiData.city
                }}/>
                <AqiMap data={{
                  ...aqiData,
                  city: search?.label || aqiData.city
                }}/>
                <TrendChart
                  city={aqiData.city.includes(',') ? null : aqiData.city}
                  coords={aqiData.city.includes(',') ? {
                    lat: aqiData.lat,
                    lon: aqiData.lon,
                  } : null}
                />
                <CorrelationChart
                  city={aqiData.city.includes(',') ? 'Delhi' : aqiData.city}
                  coords={aqiData.city.includes(',') ? {
                    lat: aqiData.lat,
                    lon: aqiData.lon,
                  } : null}
                />
                <AiChatbot aqiData={aqiData} advisory={advisory} />
              </div>

              {/* Right column */}
              <div className="lg:col-span-1 space-y-4">
                <PollutantGrid pollutants={aqiData.pollutants} />
                {advisory && <AdvisoryPanel advisory={advisory} />}
                <PredictionPanel currentData={aqiData} />
                <QuickStats aqiData={aqiData} />
              </div>

            </div>
          </>
        )}

        {/* Empty state */}
        {!search && !isLoading && !gpsLoading && (
          <div className="flex flex-col items-center justify-center
                          py-24 animate-fade-up">
            <div className="glass-white rounded-3xl p-10 text-center
                            max-w-sm mx-auto">
              <div className="text-6xl mb-4">🌤️</div>
              <p className="text-lg font-bold text-gray-700">
                {gpsError
                  ? 'Search a city to check air quality'
                  : 'Detecting your location...'}
              </p>
              <p className="text-sm text-gray-400 mt-2">
                Or type any city name in the search bar above
              </p>
            </div>
          </div>
        )}

      </main>
      <Footer />
    </div>
  )
}