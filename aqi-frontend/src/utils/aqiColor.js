export const AQI_LEVELS = [
  { min:0,   max:50,  label:'Good',                          color:'#00e400', bg:'#e8fce8', text:'#1a5c1a' },
  { min:51,  max:100, label:'Moderate',                      color:'#e6c800', bg:'#fffde6', text:'#5c5c00' },
  { min:101, max:150, label:'Unhealthy for Sensitive Groups', color:'#ff7e00', bg:'#fff3e6', text:'#7a3800' },
  { min:151, max:200, label:'Unhealthy',                     color:'#ff0000', bg:'#ffeaea', text:'#7a0000' },
  { min:201, max:300, label:'Very Unhealthy',                color:'#8f3f97', bg:'#f5eaf7', text:'#5c2263' },
  { min:301, max:999, label:'Hazardous',                     color:'#7e0023', bg:'#f7e8ec', text:'#5c0018' },
]

export const getAqiLevel = (aqi) =>
  AQI_LEVELS.find(l => aqi >= l.min && aqi <= l.max) || AQI_LEVELS[AQI_LEVELS.length - 1]
