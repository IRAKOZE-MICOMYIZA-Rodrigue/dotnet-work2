import api from './api'
import type { Trip, CreateTripDto, TripSuggestion } from '../types'

export const tripService = {
  getAll: async (): Promise<Trip[]> => {
    const res = await api.get('/trips')
    return res.data
  },

  getActive: async (): Promise<Trip[]> => {
    const res = await api.get('/trips/active')
    return res.data
  },

  getById: async (id: number): Promise<Trip> => {
    const res = await api.get(`/trips/${id}`)
    return res.data
  },

  create: async (dto: CreateTripDto): Promise<Trip> => {
    const res = await api.post('/trips', dto)
    return res.data
  },

  activate: async (id: number): Promise<Trip> => {
    const res = await api.put(`/trips/${id}/activate`)
    return res.data
  },

  complete: async (id: number): Promise<Trip> => {
    const res = await api.put(`/trips/${id}/complete`)
    return res.data
  },

  cancel: async (id: number): Promise<Trip> => {
    const res = await api.put(`/trips/${id}/cancel`)
    return res.data
  },

  getSuggestion: async (
    truckId: number, origin: string, destination: string
  ): Promise<TripSuggestion | null> => {
    try {
      const res = await api.get('/trips/suggestion', {
        params: { truckId, origin, destination }
      })
      return res.data?.suggestedAllocation ? res.data : null
    } catch {
      return null
    }
  },

  getMyTrips: async (): Promise<Trip[]> => {
    const res = await api.get('/trips/my-trips')
    return res.data
  },

  getMyActiveTrip: async (): Promise<Trip | null> => {
    const res = await api.get('/trips/my-active')
    return res.data
  },

  startMyTrip: async (id: number): Promise<Trip> => {
    const res = await api.put(`/trips/my-trips/${id}/start`)
    return res.data
  },

  completeMyTrip: async (id: number): Promise<Trip> => {
    const res = await api.put(`/trips/my-trips/${id}/complete`)
    return res.data
  },
}
