import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

const Login = () => {
    const [credentials, setCredentials] = useState({
        email: '',
        password: ''
    })
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const { login } = useAuth()
    const navigate = useNavigate()

    const handleChange = (e) => {
        setCredentials({
            ...credentials,
            [e.target.name]: e.target.value
        })
    }

    const handleSubmit = async(e) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        try {
            const result = await login(credentials)

            if (result.success) {
                // توجيه المستخدم حسب الدور
                switch (result.user.role) {
                    case 'admin':
                        navigate('/admin')
                        break
                    case 'cashier':
                        navigate('/cashier')
                        break
                    case 'waiter':
                        navigate('/waiter')
                        break
                    default:
                        navigate('/')
                }
            } else {
                setError(result.message)
            }
        } catch (error) {
            setError('حدث خطأ أثناء تسجيل الدخول')
        } finally {
            setLoading(false)
        }
    }

    return ( <
        div className = "login-container" >
        <
        div className = "login-card" >
        <
        div className = "login-header" >
        <
        h1 >
        <
        i className = "fas fa-coffee" > < /i>
        مقهى الأصالة <
        /h1> <
        p > نظام إدارة المقهى المتكامل < /p> <
        /div>

        <
        form onSubmit = { handleSubmit }
        className = "login-form" > {
            error && ( <
                div className = "error-message" >
                <
                i className = "fas fa-exclamation-circle" > < /i> {error} <
                /div>
            )
        }

        <
        div className = "form-group" >
        <
        label htmlFor = "email" >
        <
        i className = "fas fa-envelope" > < /i> البريد الإلكتروني <
        /label> <
        input type = "email"
        id = "email"
        name = "email"
        value = { credentials.email }
        onChange = { handleChange }
        required placeholder = "أدخل بريدك الإلكتروني"
        disabled = { loading }
        /> <
        /div>

        <
        div className = "form-group" >
        <
        label htmlFor = "password" >
        <
        i className = "fas fa-lock" > < /i> كلمة المرور <
        /label> <
        input type = "password"
        id = "password"
        name = "password"
        value = { credentials.password }
        onChange = { handleChange }
        required placeholder = "أدخل كلمة المرور"
        disabled = { loading }
        /> <
        /div>

        <
        button type = "submit"
        className = "login-btn"
        disabled = { loading } >
        {
            loading ? ( <
                >
                <
                i className = "fas fa-spinner fa-spin" > < /i>
                جاري تسجيل الدخول... <
                />
            ) : ( <
                >
                <
                i className = "fas fa-sign-in-alt" > < /i>
                تسجيل الدخول <
                />
            )
        } <
        /button> <
        /form>

        <
        div className = "login-footer" >
        <
        p >
        <
        i className = "fas fa-info-circle" > < /i>
        نسيت كلمة المرور؟ تواصل مع الإدارة <
        /p> <
        /div> <
        /div> <
        /div>
    )
}

export default Login