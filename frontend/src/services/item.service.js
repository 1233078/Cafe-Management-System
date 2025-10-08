import api from './api'

export const itemService = {
    getAllItems: async(params = {}) => {
        const response = await api.get('/items', { params })
        return response.data
    },

    getItemById: async(id) => {
        const response = await api.get(`/items/${id}`)
        return response.data
    },

    getCategories: async() => {
        const response = await api.get('/items/categories')
        return response.data
    },

    updateAvailability: async(id, isAvailable) => {
        const response = await api.patch(`/items/${id}/availability`, { isAvailable })
        return response.data
    }
}