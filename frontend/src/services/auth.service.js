import api from './api'

export const authService = {
    login: async(credentials) => {
        const response = await api.post('/auth/login', credentials)
        return response.data
    },

    getProfile: async() => {
        const response = await api.get('/auth/me')
        return response.data
    },

    updateProfile: async(data) => {
        const response = await api.put('/auth/profile', data)
        return response.data
    },

    changePassword: async(data) => {
        const response = await api.put('/auth/change-password', data)
        return response.data
    },

    register: async(userData) => {
        const response = await api.post('/auth/register', userData)
        return response.data
    },

    getAllUsers: async() => {
        const response = await api.get('/auth/users')
        return response.data
    },

    updateUserStatus: async(userId, data) => {
        const response = await api.put(`/auth/users/${userId}/status`, data)
        return response.data
    },

    deleteUser: async(userId) => {
        const response = await api.delete(`/auth/users/${userId}`)
        return response.data
    }
}