import React, { createContext, useState, useContext, useEffect } from 'react'
import { authService } from '../services/auth.service'

const AuthContext = createContext()

export const useAuth = () => {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        checkAuth()
    }, [])

    const checkAuth = async() => {
        try {
            const token = localStorage.getItem('token')
            if (token) {
                const response = await authService.getProfile()
                setUser(response.data.user)
            }
        } catch (error) {
            console.error('فشل التحقق من المصادقة:', error)
            localStorage.removeItem('token')
            localStorage.removeItem('user')
        } finally {
            setLoading(false)
        }
    }

    const login = async(credentials) => {
        try {
            const response = await authService.login(credentials)
            const { token, user } = response.data

            localStorage.setItem('token', token)
            localStorage.setItem('user', JSON.stringify(user))
            setUser(user)

            return { success: true, user }
        } catch (error) {
            return {
                success: false,
                message: error.response ? .data ? .message || 'فشل تسجيل الدخول'
            }
        }
    }

    const logout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        setUser(null)
        window.location.href = '/login'
    }

    const updateUser = (userData) => {
        setUser(userData)
        localStorage.setItem('user', JSON.stringify(userData))
    }

    const value = {
        user,
        loading,
        login,
        logout,
        updateUser,
        isAuthenticated: !!user,
        isAdmin: user ? .role === 'admin',
        isCashier: user ? .role === 'cashier',
        isWaiter: user ? .role === 'waiter'
    }

    return ( <
        AuthContext.Provider value = { value } > { children } <
        /AuthContext.Provider>
    )
}