import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from 'react-query'
import { AuthProvider } from './context/AuthContext'
import { OrderProvider } from './context/OrderContext'
import Login from './pages/Login'
import WaiterDashboard from './pages/WaiterDashboard'
import CashierDashboard from './pages/CashierDashboard'
import AdminDashboard from './pages/AdminDashboard'

const queryClient = new QueryClient()

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <OrderProvider>
          <Router>
            <div className="app">
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/waiter" element={<WaiterDashboard />} />
                <Route path="/cashier" element={<CashierDashboard />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/" element={<Navigate to="/login" replace />} />
              </Routes>
            </div>
          </Router>
        </OrderProvider>
      </AuthProvider>
    </QueryClientProvider>
  )
}

export default App