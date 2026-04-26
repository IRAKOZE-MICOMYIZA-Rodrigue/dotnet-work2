import api from './api'
import type { Driver, CreateDriverDto, DriverNote, DriverPerformance } from '../types'

export const driverService = {
  getAll: async (): Promise<Driver[]> => {
    const res = await api.get('/users/drivers')
    return res.data
  },

  create: async (dto: CreateDriverDto): Promise<Driver> => {
    const res = await api.post('/users/drivers', dto)
    return res.data
  },

  deactivate: async (id: number): Promise<void> => {
    await api.delete(`/users/drivers/${id}`)
  },

  resetPassword: async (id: number, newPassword: string): Promise<void> => {
    await api.put(`/users/${id}/reset-password`, { newPassword })
  },

  // Notes
  getNotes: async (driverId: number): Promise<DriverNote[]> => {
    const res = await api.get(`/drivernotes/driver/${driverId}`)
    return res.data
  },

  addNote: async (driverId: number, note: string, category: string): Promise<DriverNote> => {
    const res = await api.post('/drivernotes', { driverId, note, category })
    return res.data
  },

  deleteNote: async (noteId: number): Promise<void> => {
    await api.delete(`/drivernotes/${noteId}`)
  },

  // Analytics
  getPerformance: async (): Promise<DriverPerformance[]> => {
    const res = await api.get('/analytics/driver-ranking')
    return res.data
  },
}
