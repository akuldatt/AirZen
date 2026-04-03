require('./WeatherData')
require('./PollutantData')

module.exports = {
  User:          require('./User'),
  AqiSnapshot:   require('./AqiSnapshot'),
  WeatherData:   require('./WeatherData'),
  PollutantData: require('./PollutantData'),
  SearchLog:     require('./SearchLog'),
  AqiPrediction: require('./AqiPrediction'),
  MlModel:       require('./MlModel'),
}