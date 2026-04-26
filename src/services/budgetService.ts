import api from './api'

export const budgetService = {
  setBudget: async (data: {
    truckId: number
    month: number
    year: number
    budgetAmount: number
  }): Promise<void> => {
    await api.post('/budget', data)
  },

  getStatusByMonth: async (month: number, year: number): Promise<any[]> => {
    const res = await api.get(`/budget/${month}/${year}`)
    return res.data
  },

  getTruckStatus: async (truckId: number, month: number, year: number): Promise<any> => {
    const res = await api.get(`/budget/truck/${truckId}/${month}/${year}`)
    return res.data
  },
}
