import api from './api'
import type { FuelLog } from '../types'

export const fuelLogService = {
  getAll: async (params?: {
    truckId?: number
    driverId?: number
    fromDate?: string
    toDate?: string
  }): Promise<FuelLog[]> => {
    const res = await api.get('/fuellogs', { params })
    return res.data
  },

  getSuspicious: async (): Promise<FuelLog[]> => {
    const res = await api.get('/fuellogs/suspicious')
    return res.data
  },

  markAsReviewed: async (id: number): Promise<void> => {
    await api.put(`/fuellogs/${id}/review`)
  },

  exportCsv: async (params: {
    fromDate: string
    toDate: string
    truckId?: number
    driverId?: number
  }): Promise<Blob> => {
    const res = await api.post('/reports/export-csv', params, {
      responseType: 'blob'
    })
    return res.data
  },
}
