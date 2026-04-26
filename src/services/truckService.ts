import api from './api'
import type { Truck, CreateTruckDto, UpdateTruckDto, AssignDriversDto, AssignmentHistory } from '../types'

export const truckService = {
  getAll: async (): Promise<Truck[]> => {
    const res = await api.get('/trucks')
    return res.data
  },

  getById: async (id: number): Promise<Truck> => {
    const res = await api.get(`/trucks/${id}`)
    return res.data
  },

  create: async (dto: CreateTruckDto): Promise<Truck> => {
    const res = await api.post('/trucks', dto)
    return res.data
  },

  update: async (id: number, dto: UpdateTruckDto): Promise<Truck> => {
    const res = await api.put(`/trucks/${id}`, dto)
    return res.data
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/trucks/${id}`)
  },

  assignDrivers: async (id: number, dto: AssignDriversDto): Promise<void> => {
    await api.put(`/trucks/${id}/drivers`, dto)
  },

  getAssignmentHistory: async (id: number): Promise<AssignmentHistory[]> => {
    const res = await api.get(`/trucks/${id}/drivers/history`)
    return res.data
  },
}
