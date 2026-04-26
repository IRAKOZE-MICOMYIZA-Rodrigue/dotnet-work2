import api from './api'
import type { Manager, CreateManagerDto } from '../types'

export const managerService = {
  getAll: async (): Promise<Manager[]> => {
    const res = await api.get('/users/managers')
    return res.data
  },

  create: async (dto: CreateManagerDto): Promise<Manager> => {
    const res = await api.post('/users/managers', dto)
    return res.data
  },

  deactivate: async (id: number): Promise<void> => {
    await api.delete(`/users/managers/${id}`)
  },

  resetPassword: async (id: number, newPassword: string): Promise<void> => {
    await api.put(`/users/${id}/reset-password`, { newPassword })
  },
}
