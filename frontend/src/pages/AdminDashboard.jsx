import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { authService } from '../services/auth.service'
import { orderService } from '../services/order.service'
import { invoiceService } from '../services/invoice.service'
import { itemService } from '../services/item.service'
import { tableService } from '../services/table.service'

const AdminDashboard = () => {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    const [stats, setStats] = useState({
        totalRevenue: 0,
        todayOrders: 0,
        totalUsers: 0,
        availableTables: 0
    })
    const [recentOrders, setRecentOrders] = useState([])
    const [users, setUsers] = useState([])
    const [activeTab, setActiveTab] = useState('overview')
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadDashboardData()
    }, [])

    const loadDashboardData = async() => {
        try {
            const [
                ordersData,
                invoicesData,
                usersData,
                tablesData,
                itemsData
            ] = await Promise.all([
                orderService.getAllOrders({ limit: 5 }),
                invoiceService.getInvoiceStats(),
                authService.getAllUsers(),
                tableService.getAllTables(),
                itemService.getAllItems()
            ])

            setRecentOrders(ordersData.data.orders)
            setUsers(usersData.data.users)

            // حساب الإحصائيات
            const todayRevenue = invoicesData.data.stats ? .totalRevenue || 0
            const availableTables = tablesData.data.tables.filter(t => t.status === 'available').length

            setStats({
                totalRevenue: todayRevenue,
                todayOrders: ordersData.data.pagination ? .total || 0,
                totalUsers: usersData.data.users.length,
                availableTables: availableTables
            })

        } catch (error) {
            console.error('خطأ في تحميل البيانات:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleUserStatusUpdate = async(userId, isActive) => {
        try {
            await authService.updateUserStatus(userId, { isActive })
            loadDashboardData() // إعادة تحميل البيانات
            alert('تم تحديث حالة المستخدم بنجاح')
        } catch (error) {
            console.error('خطأ في تحديث المستخدم:', error)
            alert('فشل في تحديث حالة المستخدم')
        }
    }

    const renderOverviewTab = () => ( <
        div className = "overview-content" >
        <
        div className = "stats-grid" >
        <
        div className = "stat-card revenue" >
        <
        div className = "stat-icon" >
        <
        i className = "fas fa-money-bill-wave" > < /i> <
        /div> <
        div className = "stat-info" >
        <
        div className = "stat-value" > { stats.totalRevenue.toFixed(2) }
        ر.س < /div> <
        div className = "stat-label" > إيرادات اليوم < /div> <
        /div> <
        /div>

        <
        div className = "stat-card orders" >
        <
        div className = "stat-icon" >
        <
        i className = "fas fa-shopping-cart" > < /i> <
        /div> <
        div className = "stat-info" >
        <
        div className = "stat-value" > { stats.todayOrders } < /div> <
        div className = "stat-label" > الطلبات اليوم < /div> <
        /div> <
        /div>

        <
        div className = "stat-card users" >
        <
        div className = "stat-icon" >
        <
        i className = "fas fa-users" > < /i> <
        /div> <
        div className = "stat-info" >
        <
        div className = "stat-value" > { stats.totalUsers } < /div> <
        div className = "stat-label" > إجمالي المستخدمين < /div> <
        /div> <
        /div>

        <
        div className = "stat-card tables" >
        <
        div className = "stat-icon" >
        <
        i className = "fas fa-table" > < /i> <
        /div> <
        div className = "stat-info" >
        <
        div className = "stat-value" > { stats.availableTables } < /div> <
        div className = "stat-label" > طاولات متاحة < /div> <
        /div> <
        /div> <
        /div>

        <
        div className = "recent-activity" >
        <
        h3 > الطلبات الحديثة < /h3> <
        div className = "activity-list" > {
            recentOrders.map(order => ( <
                div key = { order._id }
                className = "activity-item" >
                <
                div className = "activity-icon" >
                <
                i className = "fas fa-shopping-bag" > < /i> <
                /div> <
                div className = "activity-details" >
                <
                div className = "activity-title" >
                طلب جديد# { order.orderNumber } <
                /div> <
                div className = "activity-meta" >
                طاولة { order.tableNumber }• { order.waiterName } <
                /div> <
                /div> <
                div className = "activity-amount" > { order.total.toFixed(2) }
                ر.س <
                /div> <
                /div>
            ))
        } <
        /div> <
        /div> <
        /div>
    )

    const renderUsersTab = () => ( <
        div className = "users-content" >
        <
        div className = "section-header" >
        <
        h3 > إدارة المستخدمين < /h3> <
        button className = "btn-primary" >
        <
        i className = "fas fa-plus" > < /i>
        إضافة مستخدم <
        /button> <
        /div>

        <
        div className = "users-table" >
        <
        div className = "table-header" >
        <
        div > المستخدم < /div> <
        div > البريد الإلكتروني < /div> <
        div > الدور < /div> <
        div > الحالة < /div> <
        div > الإجراءات < /div> <
        /div>

        <
        div className = "table-body" > {
            users.map(user => ( <
                div key = { user._id }
                className = "table-row" >
                <
                div className = "user-cell" >
                <
                div className = "user-avatar-small" >
                <
                i className = "fas fa-user" > < /i> <
                /div> <
                div className = "user-info" >
                <
                div className = "user-name" > { user.name } < /div> <
                div className = "user-phone" > { user.phoneNumber } < /div> <
                /div> <
                /div>

                <
                div className = "email-cell" > { user.email } < /div>

                <
                div className = "role-cell" >
                <
                span className = { `role-badge ${user.role}` } > { user.role === 'admin' && 'مدير' } { user.role === 'cashier' && 'كاشير' } { user.role === 'waiter' && 'نادل' } <
                /span> <
                /div>

                <
                div className = "status-cell" >
                <
                span className = { `status-badge ${user.isActive ? 'active' : 'inactive'}` } > { user.isActive ? 'نشط' : 'غير نشط' } <
                /span> <
                /div>

                <
                div className = "actions-cell" >
                <
                button className = "btn-icon"
                onClick = {
                    () => handleUserStatusUpdate(user._id, !user.isActive) }
                title = { user.isActive ? 'تعطيل' : 'تفعيل' } >
                <
                i className = { `fas fa-${user.isActive ? 'pause' : 'play'}` } > < /i> <
                /button> <
                button className = "btn-icon"
                title = "تعديل" >
                <
                i className = "fas fa-edit" > < /i> <
                /button> <
                button className = "btn-icon danger"
                title = "حذف" >
                <
                i className = "fas fa-trash" > < /i> <
                /button> <
                /div> <
                /div>
            ))
        } <
        /div> <
        /div> <
        /div>
    )

    const renderSettingsTab = () => ( <
        div className = "settings-content" >
        <
        h3 > إعدادات النظام < /h3>

        <
        div className = "settings-grid" >
        <
        div className = "setting-card" >
        <
        h4 > إعدادات المطعم < /h4> <
        div className = "setting-item" >
        <
        label > اسم المطعم < /label> <
        input type = "text"
        defaultValue = "مقهى الأصالة" / >
        <
        /div> <
        div className = "setting-item" >
        <
        label > ضريبة القيمة المضافة < /label> <
        input type = "number"
        defaultValue = "15" / >
        <
        /div> <
        button className = "btn-primary" > حفظ التغييرات < /button> <
        /div>

        <
        div className = "setting-card" >
        <
        h4 > إعدادات الطباعة < /h4> <
        div className = "setting-item" >
        <
        label > طابعة الفواتير < /label> <
        select >
        <
        option > طابعة افتراضية < /option> <
        option > طابعة 1 < /option> <
        option > طابعة 2 < /option> <
        /select> <
        /div> <
        div className = "setting-item" >
        <
        label > نسخ الفواتير < /label> <
        input type = "number"
        defaultValue = "2" / >
        <
        /div> <
        button className = "btn-primary" > حفظ الإعدادات < /button> <
        /div> <
        /div> <
        /div>
    )

    if (loading) {
        return ( <
            div className = "loading-container" >
            <
            div className = "loading-spinner" >
            <
            i className = "fas fa-cog fa-spin" > < /i> <
            p > جاري تحميل البيانات... < /p> <
            /div> <
            /div>
        )
    }

    return ( <
        div className = "container" > { /* الهيدر */ } <
        div className = "header" >
        <
        div className = "header-content" >
        <
        div className = "logo" >
        <
        i className = "fas fa-crown" > < /i> <
        div className = "logo-text" >
        <
        h1 > مقهى الأصالة < /h1> <
        p > لوحة تحكم المدير < /p> <
        /div> <
        /div>

        <
        div className = "user-info" >
        <
        div className = "user-details" >
        <
        div className = "user-name" > مرحباً، { user ? .name } < /div> <
        div className = "user-role" > مدير النظام < /div> <
        /div> <
        div className = "user-avatar" >
        <
        i className = "fas fa-user-shield" > < /i> <
        /div> <
        button onClick = { logout }
        className = "logout-btn"
        style = {
            {
                background: 'transparent',
                border: '1px solid rgba(255,255,255,0.3)',
                color: 'white',
                padding: '8px 15px',
                borderRadius: '20px',
                cursor: 'pointer'
            }
        } >
        <
        i className = "fas fa-sign-out-alt" > < /i> خروج <
        /button> <
        /div> <
        /div> <
        /div>

        { /* شريط الإحصائيات */ } <
        div className = "status-bar" >
        <
        div className = "status-item" >
        <
        i className = "fas fa-chart-line" > < /i>
        إيرادات اليوم: < span className = "status-value" > { stats.totalRevenue.toFixed(2) }
        ر.س < /span> <
        /div> <
        div className = "status-item" >
        <
        i className = "fas fa-shopping-cart" > < /i>
        الطلبات: < span className = "status-value" > { stats.todayOrders } < /span> <
        /div> <
        div className = "status-item" >
        <
        i className = "fas fa-users" > < /i>
        المستخدمين: < span className = "status-value" > { stats.totalUsers } < /span> <
        /div> <
        div className = "status-item" >
        <
        i className = "fas fa-table" > < /i>
        الطاولات المتاحة: < span className = "status-value" > { stats.availableTables } < /span> <
        /div> <
        /div>

        { /* تبويبات التنقل */ } <
        div className = "tabs-container" >
        <
        div className = "tabs" > {
            [
                { id: 'overview', label: 'نظرة عامة', icon: 'home' },
                { id: 'users', label: 'المستخدمين', icon: 'users' },
                { id: 'settings', label: 'الإعدادات', icon: 'cogs' }
            ].map(tab => ( <
                button key = { tab.id }
                className = { `tab-btn ${activeTab === tab.id ? 'active' : ''}` }
                onClick = {
                    () => setActiveTab(tab.id) } >
                <
                i className = { `fas fa-${tab.icon}` } > < /i> { tab.label } <
                /button>
            ))
        } <
        /div> <
        /div>

        { /* محتوى التبويب النشط */ } <
        div className = "tab-content" > { activeTab === 'overview' && renderOverviewTab() } { activeTab === 'users' && renderUsersTab() } { activeTab === 'settings' && renderSettingsTab() } <
        /div> <
        /div>
    )
}

export default AdminDashboard