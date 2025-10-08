import api from './api'

export const invoiceService = {
    createInvoice: async(invoiceData) => {
        const response = await api.post('/invoices', invoiceData)
        return response.data
    },

    getAllInvoices: async(params = {}) => {
        const response = await api.get('/invoices', { params })
        return response.data
    },

    getInvoiceById: async(id) => {
        const response = await api.get(`/invoices/${id}`)
        return response.data
    },

    getInvoiceByOrder: async(orderId) => {
        const response = await api.get(`/invoices/order/${orderId}`)
        return response.data
    },

    printInvoice: async(id) => {
        const response = await api.post(`/invoices/${id}/print`)
        return response.data
    },

    getInvoiceStats: async(params = {}) => {
        const response = await api.get('/invoices/stats/overview', { params })
        return response.data
    }
}