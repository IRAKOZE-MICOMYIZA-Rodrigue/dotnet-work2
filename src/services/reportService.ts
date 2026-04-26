import api from './api'

export const reportService = {
  generate: async (params: {
    fromDate: string
    toDate: string
    truckId?: number
    driverId?: number
  }): Promise<any> => {
    const res = await api.post('/reports/generate', params)
    return res.data
  },

  exportCsv: async (params: {
    fromDate: string
    toDate: string
    truckId?: number
    driverId?: number
  }): Promise<Blob> => {
    const res = await api.post('/reports/export-csv', params, { responseType: 'blob' })
    return res.data
  },
}
