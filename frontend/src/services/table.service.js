import api from './api'

export const tableService = {
    getAllTables: async() => {
        const response = await api.get('/tables')
        return response.data
    },

    getTableById: async(id) => {
        const response = await api.get(`/tables/${id}`)
        return response.data
    },

    updateTableStatus: async(id, data) => {
        const response = await api.patch(`/tables/${id}/status`, data)
        return response.data
    },

    occupyTable: async(id, orderId) => {
        const response = await api.post(`/tables/${id}/occupy`, { orderId })
        return response.data
    },

    releaseTable: async(id) => {
        const response = await api.post(`/tables/${id}/release`)
        return response.data
    },

    getAvailableTables: async() => {
        const response = await api.get('/tables/available')
        return response.data
    }
}