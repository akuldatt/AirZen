import { useState } from 'react'
import { fetchPrediction } from '../api/aqi.api'
import { getAqiLevel } from '../utils/aqiColor'

const SliderInput = ({ label, name, value, onChange, min, max, step, unit }) => {
  const pct = ((value - min) / (max - min)) * 100

  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <label className="text-xs font-semibold text-gray-500">
          {label}
        </label>
        <div className="flex items-center gap-1">
          <input
            type="number"
            name={name}
            value={value}
            min={min}
            max={max}
            step={step}
            onChange={e => {
              let v = parseFloat(e.target.value)
              if (isNaN(v)) v = min
              v = Math.min(max, Math.max(min, v))
              onChange({ target: { name, value: v } })
            }}
            className="w-16 text-center text-xs font-bold text-gray-700
                       border border-gray-200 rounded-lg py-1 px-1
                       focus:outline-none focus:ring-2 focus:ring-blue-300
                       bg-gray-50"
          />
          <span className="text-xs text-gray-400 w-8">{unit}</span>
        </div>
      </div>
      <input
        type="range"
        name={name}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={onChange}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
        style={{
          background: `linear-gradient(to right,
            #3b82f6 ${pct}%,
            #e5e7eb ${pct}%)`
        }}
      />
      <div className="flex justify-between text-xs text-gray-300 mt-0.5">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  )
}

export default function PredictionPanel({ currentData }) {
  const [prediction, setPrediction] = useState(null)
  const [loading,    setLoading]    = useState(false)
  const [error,      setError]      = useState(null)
  const [form, setForm] = useState({
    temperature: currentData?.weather?.temperature  || 25,
    humidity:    currentData?.weather?.humidity     || 50,
    wind_speed:  currentData?.weather?.wind_speed   || 3,
    rainfall_1h: currentData?.weather?.rainfall_1h  || 0,
    pressure:    currentData?.weather?.pressure     || 1013,
    pm25:        currentData?.pollutants?.pm25      || 30,
    pm10:        currentData?.pollutants?.pm10      || 60,
    no2:         currentData?.pollutants?.no2       || 20,
  })

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: parseFloat(e.target.value) })
  }

  const handlePredict = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetchPrediction(form)
      setPrediction(res)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setForm({
      temperature: currentData?.weather?.temperature  || 25,
      humidity:    currentData?.weather?.humidity     || 50,
      wind_speed:  currentData?.weather?.wind_speed   || 3,
      rainfall_1h: currentData?.weather?.rainfall_1h  || 0,
      pressure:    currentData?.weather?.pressure     || 1013,
      pm25:        currentData?.pollutants?.pm25      || 30,
      pm10:        currentData?.pollutants?.pm10      || 60,
      no2:         currentData?.pollutants?.no2       || 20,
    })
    setPrediction(null)
    setError(null)
  }

  const level = prediction ? getAqiLevel(prediction.predicted) : null

  const fields = [
    { key:'temperature', label:'Temperature', unit:'°C',  min:-10, max:50,  step:0.5 },
    { key:'humidity',    label:'Humidity',    unit:'%',   min:0,   max:100, step:1   },
    { key:'wind_speed',  label:'Wind speed',  unit:'m/s', min:0,   max:30,  step:0.5 },
    { key:'rainfall_1h', label:'Rainfall',    unit:'mm',  min:0,   max:50,  step:0.5 },
    { key:'pressure',    label:'Pressure',    unit:'hPa', min:900, max:1100,step:1   },
    { key:'pm25',        label:'PM2.5',       unit:'μg',  min:0,   max:300, step:1   },
    { key:'pm10',        label:'PM10',        unit:'μg',  min:0,   max:400, step:1   },
    { key:'no2',         label:'NO₂',         unit:'μg',  min:0,   max:200, step:1   },
  ]

  return (
    <div className="glass-white rounded-2xl shadow-sm p-5 animate-fade-up"
      style={{ animationDelay:'0.35s' }}>

      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span style={{ fontSize:'20px' }}>🤖</span>
          <div>
            <h3 className="text-sm font-bold text-gray-700">
              AQI Prediction
            </h3>
            <p className="text-xs text-gray-400">
              Adjust values to predict AQI
            </p>
          </div>
        </div>
        <button
          onClick={handleReset}
          className="text-xs px-2.5 py-1.5 rounded-lg border border-gray-200
                     text-gray-400 hover:text-gray-600 hover:bg-gray-50
                     transition-all duration-200">
          Reset
        </button>
      </div>

      {/* Sliders + number inputs */}
      <div className="space-y-3 mb-4">
        {fields.map(f => (
          <SliderInput
            key={f.key}
            label={f.label}
            name={f.key}
            value={form[f.key]}
            onChange={handleChange}
            min={f.min}
            max={f.max}
            step={f.step}
            unit={f.unit}
          />
        ))}
      </div>

      {/* Predict button */}
      <button
        onClick={handlePredict}
        disabled={loading}
        className="w-full py-3 text-white rounded-xl font-semibold
                   text-sm active:scale-95 disabled:opacity-50
                   transition-all duration-200 shadow-sm mb-4"
        style={{ background:'linear-gradient(135deg, #8b5cf6, #6366f1)' }}>
        {loading
          ? <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white
                               border-t-transparent rounded-full animate-spin"/>
              Predicting...
            </span>
          : '🔮 Predict AQI'}
      </button>

      {/* Error */}
      {error && (
        <div className="p-3 rounded-xl text-xs text-red-600 mb-3"
          style={{ background:'rgba(239,68,68,0.1)' }}>
          {error}
        </div>
      )}

      {/* Prediction result */}
      {prediction && level && (
        <div className="rounded-xl p-4 animate-fade-up"
          style={{
            background: level.bg,
            border:     `1.5px solid ${level.color}44`,
          }}>
          <p className="text-xs text-gray-500 mb-1 font-medium">
            Predicted AQI
          </p>
          <div className="flex items-end gap-3 mb-3">
            <p className="text-4xl font-black"
              style={{ color: level.color }}>
              {prediction.predicted}
            </p>
            <div className="pb-1">
              <p className="text-sm font-bold"
                style={{ color: level.text }}>
                {prediction.category}
              </p>
              <p className="text-xs text-gray-400">
                Based on your inputs
              </p>
            </div>
          </div>

          {/* Scale bar */}
          <div className="h-2 rounded-full overflow-hidden relative"
            style={{ background:'linear-gradient(to right,#00e400,#e6c800,#ff7e00,#ff0000,#8f3f97,#7e0023)' }}>
            <div
              className="absolute top-1/2 -translate-y-1/2 w-3 h-3
                         rounded-full bg-white shadow-md border-2
                         transition-all duration-700"
              style={{
                left:        `calc(${Math.min((prediction.predicted/500)*100,97)}% - 6px)`,
                borderColor: level.color,
              }}/>
          </div>

          {/* Input summary */}
          <div className="grid grid-cols-2 gap-1.5 mt-3">
            {[
              { label:'Temp',     value:`${form.temperature}°C`   },
              { label:'Humidity', value:`${form.humidity}%`       },
              { label:'Wind',     value:`${form.wind_speed} m/s`  },
              { label:'PM2.5',    value:`${form.pm25} μg`         },
            ].map(s => (
              <div key={s.label}
                className="flex justify-between items-center px-2 py-1
                           rounded-lg bg-white bg-opacity-60">
                <span className="text-xs text-gray-400">{s.label}</span>
                <span className="text-xs font-bold text-gray-600">
                  {s.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  )
}