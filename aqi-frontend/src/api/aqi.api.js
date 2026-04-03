import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('aqi_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res.data,
  (err) => Promise.reject(new Error(
    err.response?.data?.error?.message || err.message || 'Something went wrong.'
  ))
)

export const apiSignup        = (data)     => api.post('/auth/signup', data)
export const apiLogin         = (data)     => api.post('/auth/login', data)
export const fetchAqiByCity   = (city)     => api.get('/aqi/city',   { params:{ name:city } }).then(r => r.data)
export const fetchAqiByCoords = (lat, lon) => api.get('/aqi/coords', { params:{ lat, lon }  }).then(r => r.data)
export const fetchAdvisory    = (aqi)      => api.get('/advisory',   { params:{ aqi }       }).then(r => r.data)
export const fetchPrediction      = (data)  => api.post('/ml/predict', data).then(r => r)
export const fetchCorrelation     = (city)  => api.get('/ml/correlation', { params:{ city } }).then(r => r)
export const fetchFeatureImportance = ()    => api.get('/ml/feature-importance').then(r => r)
export const fetchMlStats         = (city)  => api.get('/ml/stats', { params:{ city } }).then(r => r)
export const fetchHistory        = (params) => api.get('/history',            { params }).then(r => r)
export const fetchHistoryCities  = ()        => api.get('/history/cities').then(r => r)
export const fetchHistoryStats   = ()        => api.get('/history/stats').then(r => r)
export const savePrediction      = (data)    => api.post('/predictions/predict', data).then(r => r)
export const fetchPredHistory    = (params)  => api.get('/predictions/history',  { params }).then(r => r)
export const fetchCityTrend = (city, days) =>
  api.get('/history/trend', { params:{ city, days } }).then(r => r)
export const fetchHistoryByCoords = (lat, lon) =>
  api.get('/aqi/history-coords', { params:{ lat, lon } }).then(r => r)