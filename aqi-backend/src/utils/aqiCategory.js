const AQI_LEVELS = [
  { min:0,   max:50,  category:'Good',                          color:'#00e400', bgColor:'#e8fce8' },
  { min:51,  max:100, category:'Moderate',                      color:'#e6c800', bgColor:'#fffde6' },
  { min:101, max:150, category:'Unhealthy for Sensitive Groups', color:'#ff7e00', bgColor:'#fff3e6' },
  { min:151, max:200, category:'Unhealthy',                     color:'#ff0000', bgColor:'#ffeaea' },
  { min:201, max:300, category:'Very Unhealthy',                color:'#8f3f97', bgColor:'#f5eaf7' },
  { min:301, max:999, category:'Hazardous',                     color:'#7e0023', bgColor:'#f7e8ec' },
]

const getAqiCategory = (aqi) =>
  AQI_LEVELS.find(l => aqi >= l.min && aqi <= l.max) || AQI_LEVELS[AQI_LEVELS.length - 1]

module.exports = { getAqiCategory, AQI_LEVELS }