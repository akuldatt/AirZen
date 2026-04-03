import { useState } from "react";
import { getAqiLevel } from "../utils/aqiColor";

export default function ReportGenerator({ aqiData, advisory, prediction }) {
  const [generating, setGenerating] = useState(false);

  const generatePDF = () => {
    if (!aqiData) return;
    setGenerating(true);

    const level = getAqiLevel(aqiData.aqi);
    const cityName = aqiData.city.includes(",")
      ? "Your Location"
      : aqiData.city;
    const date = new Date(aqiData.fetchedAt).toLocaleString("en-IN", {
      dateStyle: "long",
      timeStyle: "short",
    });
    const genTime = new Date().toLocaleString("en-IN", {
      dateStyle: "long",
      timeStyle: "short",
    });

    const polls = [
      {
        label: "PM2.5",
        val: aqiData.pollutants?.pm25 || 0,
        safe: 12,
        unit: "ug/m3",
      },
      {
        label: "PM10",
        val: aqiData.pollutants?.pm10 || 0,
        safe: 54,
        unit: "ug/m3",
      },
      {
        label: "NO2",
        val: aqiData.pollutants?.no2 || 0,
        safe: 40,
        unit: "ug/m3",
      },
      {
        label: "SO2",
        val: aqiData.pollutants?.so2 || 0,
        safe: 20,
        unit: "ug/m3",
      },
      { label: "CO", val: aqiData.pollutants?.co || 0, safe: 4, unit: "mg/m3" },
      {
        label: "O3",
        val: aqiData.pollutants?.o3 || 0,
        safe: 100,
        unit: "ug/m3",
      },
    ];

    const weather = [
      {
        label: "Temperature",
        value: `${Math.round(aqiData.weather?.temperature || 0)}°C`,
      },
      {
        label: "Humidity",
        value: `${Math.round(aqiData.weather?.humidity || 0)}%`,
      },
      { label: "Wind Speed", value: `${aqiData.weather?.wind_speed || 0} m/s` },
      {
        label: "Rainfall",
        value:
          aqiData.weather?.rainfall_1h > 0
            ? `${aqiData.weather.rainfall_1h} mm`
            : "None",
      },
    ];

    const logoSVG = `
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="10" fill="white" fill-opacity="0.3"/>
        <circle cx="12" cy="12" r="4" fill="white"/>
        <line x1="12" y1="4" x2="12" y2="7" stroke="white"
          stroke-width="2" stroke-linecap="round"/>
        <line x1="12" y1="17" x2="12" y2="20" stroke="white"
          stroke-width="2" stroke-linecap="round"/>
        <line x1="4" y1="12" x2="7" y2="12" stroke="white"
          stroke-width="2" stroke-linecap="round"/>
        <line x1="17" y1="12" x2="20" y2="12" stroke="white"
          stroke-width="2" stroke-linecap="round"/>
      </svg>
    `;

    const win = window.open("", "_blank", "width=900,height=700");

    win.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8"/>
        <title>AirZen Report - ${cityName}</title>
        <style>
          @media print {
            body { -webkit-print-color-adjust: exact !important;
                   print-color-adjust: exact !important; }
            .no-print { display:none !important; }
            @page { margin: 0mm; size: A4 portrait; }
          }
          * { margin:0; padding:0; box-sizing:border-box; }
          body {
  font-family: -apple-system, BlinkMacSystemFont,
               'Segoe UI', Arial, sans-serif;
  background: linear-gradient(135deg,
    #e0f2fe 0%, #f0fdf4 50%, #eff6ff 100%);
  min-height: 100vh;
  color: #1f2937;
  margin: 0;
  padding: 0;
}
          .page {
  width: 100%;
  margin: 0;
  background: linear-gradient(135deg,
    #e0f2fe 0%, #f0fdf4 50%, #eff6ff 100%);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

          /* HEADER */
          .header {
  background: rgba(255,255,255,0.92);
  border-bottom: 3px solid #22c55e;
  padding: 18px 28px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}
          .logo-row { display:flex; align-items:center; gap:12px; }
          .logo-box {
            width:42px; height:42px;
            background: linear-gradient(135deg, #22c55e, #16a34a);
            border-radius: 10px;
            display: flex; align-items:center; justify-content:center;
          }
          .app-name { font-size:20px; font-weight:800; color:#166534; }
          .app-sub  { font-size:10px; color:#16a34a; margin-top:2px; }
          .header-right { text-align:right; }
          .report-title {
            font-size:13px; font-weight:700; color:#1f2937;
            text-transform:uppercase; letter-spacing:.06em;
          }
          .gen-date { font-size:9px; color:#6b7280; margin-top:4px; }
          .live-badge {
            display:inline-flex; align-items:center; gap:5px;
            background: rgba(34,197,94,0.1); color:#16a34a;
            font-size:9px; font-weight:600;
            padding:3px 10px; border-radius:20px; margin-top:5px;
            border:1px solid rgba(34,197,94,0.2);
          }
          .live-dot {
            width:6px; height:6px; background:#22c55e;
            border-radius:50%; display:inline-block;
          }

          /* BODY */
          .body { padding:20px 28px; flex:1; }

          /* AQI CARD */
          .aqi-card {
            background: ${level.bg};
            border: 1.5px solid ${level.color}66;
            border-radius: 16px;
            padding: 20px 22px;
            margin-bottom: 18px;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          .city-name {
            font-size:22px; font-weight:800; color:#1f2937; margin-bottom:4px;
          }
          .source-badge {
            display:inline-block;
            background:rgba(255,255,255,0.7);
            border:1px solid rgba(255,255,255,0.5);
            border-radius:20px; padding:2px 10px;
            font-size:9px; color:#6b7280; margin-bottom:6px;
          }
          .aqi-date { font-size:9px; color:#9ca3af; margin-bottom:12px; }
          .scale-bar {
            width:230px; height:10px; border-radius:999px;
            background: linear-gradient(to right,
              #00e400 0%,#e6c800 20%,#ff7e00 40%,
              #ff0000 60%,#8f3f97 80%,#7e0023 100%);
          }
          .scale-labels {
            display:flex; justify-content:space-between;
            font-size:8px; color:#9ca3af; width:230px; margin-top:3px;
          }
          .aqi-num {
            font-size:68px; font-weight:900;
            color:${level.color}; line-height:1; text-align:right;
          }
          .aqi-label {
            font-size:13px; font-weight:700;
            color:${level.text}; text-align:right; margin-top:4px;
          }
          .aqi-sub {
            font-size:9px; color:#9ca3af;
            text-align:right; margin-top:2px;
          }

          /* SECTIONS */
          .section { margin-bottom:16px; }
          .section-title {
            display:block; font-size:11px; font-weight:700;
            color:#374151; text-transform:uppercase; letter-spacing:.07em;
            padding-bottom:5px; border-bottom:2.5px solid #22c55e;
            margin-bottom:12px;
          }

          /* WEATHER */
          .w-grid {
            display:grid; grid-template-columns:repeat(4,1fr); gap:10px;
          }
          .w-card {
            background:rgba(255,255,255,0.85);
            border:1px solid rgba(255,255,255,0.9);
            border-radius:12px; overflow:hidden; text-align:center;
          }
          .w-top {
            background:linear-gradient(135deg,#22c55e,#16a34a);
            padding:8px;
          }
          .w-icon {
            font-size:8px; font-weight:700; color:#fff;
            text-transform:uppercase; letter-spacing:.05em;
          }
          .w-body { padding:9px 6px; }
          .w-label { font-size:8px; color:#6b7280; margin-bottom:3px; }
          .w-value { font-size:14px; font-weight:800; color:#1f2937; }

          /* POLLUTANTS */
          .p-grid {
            display:grid; grid-template-columns:repeat(3,1fr); gap:10px;
          }
          .p-card {
            border-radius:12px; padding:11px 12px;
            display:flex; align-items:center; gap:10px;
          }
          .p-safe   { background:rgba(240,253,244,0.95); border:1px solid #bbf7d0; }
          .p-danger { background:rgba(254,242,242,0.95); border:1px solid #fecaca; }
          .p-badge {
            padding:4px 7px; border-radius:6px;
            font-size:8px; font-weight:700; color:#fff;
            flex-shrink:0; min-width:34px; text-align:center;
          }
          .p-badge-safe   { background:#16a34a; }
          .p-badge-danger { background:#dc2626; }
          .p-name  { font-size:11px; font-weight:700; color:#374151; margin-bottom:2px; }
          .p-val-safe   { font-size:13px; font-weight:800; color:#16a34a; }
          .p-val-danger { font-size:13px; font-weight:800; color:#dc2626; }
          .p-unit  { font-size:8px; color:#9ca3af; margin-left:2px; }

          /* ADVISORY */
          .adv-banner {
            background:${level.bg};
            border:1.5px solid ${level.color}44;
            border-radius:10px; padding:10px 16px; margin-bottom:12px;
            display:flex; justify-content:space-between; align-items:center;
          }
          .adv-cat  { font-size:11px; font-weight:700; color:${level.color}; }
          .adv-mask { font-size:9px; color:#6b7280; }
          .adv-grid { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
          .dos-box {
            background:rgba(240,253,244,0.95);
            border:1px solid #bbf7d0; border-radius:12px; overflow:hidden;
          }
          .donts-box {
            background:rgba(254,242,242,0.95);
            border:1px solid #fecaca; border-radius:12px; overflow:hidden;
          }
          .box-head { padding:9px 14px; font-size:10px; font-weight:700; color:#fff; }
          .dos-box .box-head   { background:#22c55e; }
          .donts-box .box-head { background:#ef4444; }
          .box-body { padding:10px 14px; }
          .adv-item {
            font-size:9px; color:#374151; line-height:1.8;
            display:flex; gap:6px;
          }
          .dot-g { color:#22c55e; font-weight:700; }
          .dot-r { color:#ef4444; font-weight:700; }

          /* FOOTER */
          .footer {
  background: rgba(255,255,255,0.9);
  border-top: 2px solid #22c55e;
  padding: 14px 28px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
  width: 100%;
}
          .f-logo-box {
            width:28px; height:28px;
            background:linear-gradient(135deg,#22c55e,#16a34a);
            border-radius:7px;
            display:flex; align-items:center; justify-content:center;
          }
          .f-name { font-size:11px; font-weight:700; color:#166534; }
          .f-sub  { font-size:8px; color:#6b7280; margin-top:2px; }
          .f-note { font-size:8px; color:#9ca3af; text-align:right; }
          .f-page { font-size:8px; color:#9ca3af; text-align:right; margin-top:3px; }

          /* PRINT BUTTON */
          .print-btn {
            position:fixed; top:20px; right:20px;
            background:linear-gradient(135deg,#8b5cf6,#6366f1);
            color:white; border:none; border-radius:12px;
            padding:12px 24px; font-size:14px; font-weight:600;
            cursor:pointer; z-index:9999; box-shadow:0 4px 12px rgba(0,0,0,0.2);
          }
          .close-btn {
            position:fixed; top:20px; right:160px;
            background:#ef4444;
            color:white; border:none; border-radius:12px;
            padding:12px 20px; font-size:14px; font-weight:600;
            cursor:pointer; z-index:9999;
          }
        </style>
      </head>
      <body>

        <!-- Print buttons -->
        <div class="no-print">
          <button class="print-btn" onclick="window.print()">
            Save as PDF
          </button>
          <button class="close-btn" onclick="window.close()">
            Close
          </button>
        </div>

        <div class="page">

          <!-- HEADER -->
          <div class="header">
            <div class="logo-row">
              <div class="logo-box">${logoSVG}</div>
              <div>
                <div class="app-name">AirZen</div>
                <div class="app-sub">Air Quality Monitor</div>
              </div>
            </div>
            <div class="header-right">
              <div class="report-title">Air Quality Report</div>
              <div class="gen-date">Generated: ${genTime}</div>
              <div class="live-badge">
                <span class="live-dot"></span>
                Live Data
              </div>
            </div>
          </div>

          <!-- BODY -->
          <div class="body">

            <!-- AQI -->
            <div class="aqi-card">
              <div>
                <div class="city-name">${cityName}</div>
                <div class="source-badge">
                  via ${aqiData.source.toUpperCase()}
                </div>
                <div class="aqi-date">${date}</div>
                <div class="scale-bar"></div>
                <div class="scale-labels">
                  <span>0</span><span>100</span>
                  <span>200</span><span>300</span><span>500</span>
                </div>
              </div>
              <div>
                <div class="aqi-num">${aqiData.aqi}</div>
                <div class="aqi-label">${level.label}</div>
                <div class="aqi-sub">Air Quality Index</div>
              </div>
            </div>

            <!-- WEATHER -->
            <div class="section">
              <span class="section-title">Weather Conditions</span>
              <div class="w-grid">
                ${weather
                  .map(
                    (w) => `
                  <div class="w-card">
                    <div class="w-top">
                      <div class="w-icon">${w.label}</div>
                    </div>
                    <div class="w-body">
                      <div class="w-value">${w.value}</div>
                    </div>
                  </div>
                `,
                  )
                  .join("")}
              </div>
            </div>

            <!-- POLLUTANTS -->
            <div class="section">
              <span class="section-title">Pollutant Breakdown</span>
              <div class="p-grid">
                ${polls
                  .map((p) => {
                    const s = p.val <= p.safe;
                    return `
                    <div class="p-card ${s ? "p-safe" : "p-danger"}">
                      <div class="p-badge ${s ? "p-badge-safe" : "p-badge-danger"}">
                        ${s ? "SAFE" : "HIGH"}
                      </div>
                      <div>
                        <div class="p-name">${p.label}</div>
                        <span class="${s ? "p-val-safe" : "p-val-danger"}">
                          ${p.val.toFixed(1)}
                        </span>
                        <span class="p-unit">${p.unit}</span>
                      </div>
                    </div>
                  `;
                  })
                  .join("")}
              </div>
            </div>

            ${
              advisory
                ? `
            <!-- ADVISORY -->
            <div class="section">
              <span class="section-title">Health Advisory</span>
              <div class="adv-banner">
                <div class="adv-cat">${advisory.category}</div>
                <div class="adv-mask">Mask: ${advisory.mask}</div>
              </div>
              <div class="adv-grid">
                <div class="dos-box">
                  <div class="box-head">&#10003; Do's</div>
                  <div class="box-body">
                    ${advisory.dos
                      .slice(0, 4)
                      .map(
                        (i) => `
                      <div class="adv-item">
                        <span class="dot-g">&#8226;</span>
                        <span>${i}</span>
                      </div>
                    `,
                      )
                      .join("")}
                  </div>
                </div>
                <div class="donts-box">
                  <div class="box-head">&#10007; Don'ts</div>
                  <div class="box-body">
                    ${advisory.donts
                      .slice(0, 4)
                      .map(
                        (i) => `
                      <div class="adv-item">
                        <span class="dot-r">&#8226;</span>
                        <span>${i}</span>
                      </div>
                    `,
                      )
                      .join("")}
                  </div>
                </div>
              </div>
            </div>
            `
                : ""
            }

          </div>

          <!-- FOOTER -->
          <div class="footer">
            <div style="display:flex;align-items:center;gap:10px;">
              <div class="f-logo-box">${logoSVG}</div>
              <div>
                <div class="f-name">AirZen</div>
                <div class="f-sub">
                  Air Quality Analytics &amp; Prediction System
                </div>
              </div>
            </div>
            <div>
              <div class="f-note">
                Data: OpenWeatherMap / AQICN &nbsp;|&nbsp;
                For informational purposes only
              </div>
              <div class="f-page">Page 1 of 1</div>
            </div>
          </div>

        </div>

      </body>
      </html>
    `);

    win.document.close();
    setGenerating(false);
  };

  return (
    <button
      onClick={generatePDF}
      disabled={generating || !aqiData}
      className="flex items-center gap-2 px-4 py-2.5 rounded-xl
                 text-sm font-semibold text-white
                 disabled:opacity-40 disabled:cursor-not-allowed
                 active:scale-95 transition-all duration-200 shadow-sm"
      style={{ background: "linear-gradient(135deg, #8b5cf6, #6366f1)" }}
    >
      {generating ? (
        <>
          <span
            className="w-4 h-4 border-2 border-white
                           border-t-transparent rounded-full animate-spin"
          />
          Generating...
        </>
      ) : (
        <>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          >
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Download Report
        </>
      )}
    </button>
  );
}
