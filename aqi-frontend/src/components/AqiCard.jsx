import { useEffect, useState } from "react";
import { getAqiLevel } from "../utils/aqiColor";

function useCountUp(target, duration = 1200) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setVal(target);
        clearInterval(timer);
      } else {
        setVal(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [target]);
  return val;
}

export default function AqiCard({ data }) {
  const level = getAqiLevel(data.aqi);
  const countedAqi = useCountUp(data.aqi);
  const barPct = Math.min((data.aqi / 500) * 100, 100);

  return (
    <div
      className="rounded-2xl shadow-lg p-6 animate-fade-up"
      style={{
        backgroundColor: level.bg,
        border: `1.5px solid ${level.color}44`,
        backdropFilter: "blur(20px)",
        position: "relative",
        zIndex: 1,
      }}
    >
      {/* Top row */}
      <div className="flex justify-between items-start mb-5">
        <div>
          <h2 className="text-xl font-bold text-gray-800">
            {data.city.includes(",") ? "Your Location" : data.city}
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            {new Date(data.fetchedAt).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
            {data.cached && (
              <span
                className="ml-2 px-1.5 py-0.5 bg-white
                               bg-opacity-70 text-gray-500
                               rounded text-xs"
              >
                cached
              </span>
            )}
          </p>
        </div>
        <span
          className="text-xs px-3 py-1 bg-white bg-opacity-70
                         rounded-full text-gray-500 capitalize shadow-sm
                         border border-white border-opacity-50"
        >
          via {data.source}
        </span>
      </div>

      {/* AQI hero */}
      <div className="flex items-end gap-4 mb-6">
        <div
          className="text-7xl font-black leading-none tabular-nums"
          style={{ color: level.color }}
        >
          {countedAqi}
        </div>
        <div className="pb-2">
          <div className="text-base font-bold" style={{ color: level.text }}>
            {level.label}
          </div>
          <div className="text-xs text-gray-500 mt-0.5">Air Quality Index</div>
        </div>
      </div>

      {/* Scale bar */}
      <div className="mb-2">
        <div
          className="flex justify-between text-xs
                        text-gray-400 mb-1.5"
        >
          {["0", "100", "200", "300", "500"].map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
        <div
          className="h-3 rounded-full overflow-hidden relative"
          style={{
            background:
              "linear-gradient(to right,#00e400,#e6c800,#ff7e00,#ff0000,#8f3f97,#7e0023)",
          }}
        >
          <div
            className="absolute top-1/2 -translate-y-1/2 w-5 h-5
                          rounded-full border-[3px] border-white
                          shadow-md transition-all duration-1000"
            style={{
              left: `calc(${barPct}% - 10px)`,
              background: level.color,
            }}
          />
        </div>
      </div>

      {/* Weather stats */}
      <div className="grid grid-cols-4 gap-2 mt-5">
        {[
          {
            icon: "🌡",
            label: "Temp",
            value:
              data.weather.temperature != null
                ? `${Math.round(data.weather.temperature)}°C`
                : "—",
          },
          {
            icon: "💧",
            label: "Humidity",
            value:
              data.weather.humidity != null
                ? `${Math.round(data.weather.humidity)}%`
                : "—",
          },
          {
            icon: "💨",
            label: "Wind",
            value:
              data.weather.wind_speed != null
                ? `${data.weather.wind_speed} m/s`
                : "—",
          },
          {
            icon: "🌧",
            label: "Rain",
            value:
              data.weather.rainfall_1h > 0
                ? `${data.weather.rainfall_1h}mm`
                : "None",
          },
        ].map((s, i) => (
          <div
            key={s.label}
            className="bg-white bg-opacity-60 rounded-xl p-3
                       text-center animate-fade-up backdrop-blur-sm"
            style={{ animationDelay: `${0.1 + i * 0.07}s` }}
          >
            <div className="text-lg">{s.icon}</div>
            <div className="text-xs text-gray-500 mt-1">{s.label}</div>
            <div className="text-sm font-bold text-gray-700 mt-0.5">
              {s.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
