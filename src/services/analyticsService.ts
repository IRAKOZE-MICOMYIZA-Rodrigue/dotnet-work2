import api from './api'

export const analyticsService = {
  getTheftDetection: async () => {
    const res = await api.get('/analytics/theft-detection')
    return res.data
  },

  getCostPerKm: async () => {
    const res = await api.get('/analytics/cost-per-km')
    return res.data
  },

  getEfficiencyPredictions: async () => {
    const res = await api.get('/analytics/efficiency-prediction')
    return res.data
  },

  getDriverRanking: async () => {
    const res = await api.get('/analytics/driver-ranking')
    return res.data
  },

  getDriverComparison: async (driverIds: number[]) => {
    const res = await api.post('/analytics/driver-comparison', driverIds)
    return res.data
  },

  getStationIntelligence: async () => {
    const res = await api.get('/analytics/station-intelligence')
    return res.data
  },

  getStationPatterns: async () => {
    const res = await api.get('/analytics/station-patterns')
    return res.data
  },

  getFuelPredictions: async () => {
    const res = await api.get('/analytics/fuel-predictions')
    return res.data
  },

  getPriceComparison: async () => {
    const res = await api.get('/analytics/price-comparison')
    return res.data
  },

  getWeatherImpact: async () => {
    const res = await api.get('/analytics/weather-impact')
    return res.data
  },

  getCargoWeightImpact: async () => {
    const res = await api.get('/analytics/cargo-weight-impact')
    return res.data
  },

  getRouteEfficiency: async () => {
    const res = await api.get('/analytics/route-efficiency')
    return res.data
  },
}
