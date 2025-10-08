import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { orderService } from '../services/order.service'
import { invoiceService } from '../services/invoice.service'
import { tableService } from '../services/table.service'

const CashierDashboard = () => {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    const [pendingOrders, setPendingOrders] = useState([])
    const [completedInvoices, setCompletedInvoices] = useState([])
    const [selectedOrder, setSelectedOrder] = useState(null)
    const [paymentMethod, setPaymentMethod] = useState('cash')
    const [paidAmount, setPaidAmount] = useState('')
    const [stats, setStats] = useState({
        totalRevenue: 0,
        todayInvoices: 0,
        pendingOrders: 0
    })
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadDashboardData()
    }, [])

    const loadDashboardData = async() => {
        try {
            const [ordersData, invoicesData, tablesData] = await Promise.all([
                orderService.getAllOrders({ status: 'completed', paymentStatus: 'pending' }),
                invoiceService.getAllInvoices({
                    status: 'paid',
                    startDate: new Date().toISOString().split('T')[0]
                }),
                tableService.getAllTables()
            ])

            setPendingOrders(ordersData.data.orders)
            setCompletedInvoices(invoicesData.data.invoices)

            // حساب الإحصائيات
            const todayRevenue = invoicesData.data.invoices.reduce((sum, invoice) => sum + invoice.total, 0)

            setStats({
                totalRevenue: todayRevenue,
                todayInvoices: invoicesData.data.invoices.length,
                pendingOrders: ordersData.data.orders.length
            })

        } catch (error) {
            console.error('خطأ في تحميل البيانات:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleOrderSelect = (order) => {
        setSelectedOrder(order)
        setPaidAmount(order.total.toFixed(2))
    }

    const handleCreateInvoice = async() => {
        if (!selectedOrder) return

        try {
            const invoiceData = {
                orderId: selectedOrder._id,
                paymentMethod: paymentMethod,
                paidAmount: parseFloat(paidAmount),
                discount: 0,
                serviceCharge: 0
            }

            await invoiceService.createInvoice(invoiceData)

            // إعادة تحميل البيانات
            loadDashboardData()
            setSelectedOrder(null)
            setPaidAmount('')

            alert('تم إنشاء الفاتورة بنجاح!')

        } catch (error) {
            console.error('خطأ في إنشاء الفاتورة:', error)
            alert('فشل في إنشاء الفاتورة')
        }
    }

    const calculateChange = () => {
        if (!selectedOrder || !paidAmount) return 0
        return Math.max(0, parseFloat(paidAmount) - selectedOrder.total)
    }

    const handlePrintInvoice = async(invoiceId) => {
        try {
            await invoiceService.printInvoice(invoiceId)
            alert('تم إرسال الفاتورة للطباعة')
        } catch (error) {
            console.error('خطأ في الطباعة:', error)
        }
    }

    const change = calculateChange()

    if (loading) {
        return ( <
            div className = "loading-container" >
            <
            div className = "loading-spinner" >
            <
            i className = "fas fa-calculator fa-spin" > < /i> <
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
        i className = "fas fa-calculator" > < /i> <
        div className = "logo-text" >
        <
        h1 > مقهى الأصالة < /h1> <
        p > لوحة تحكم الكاشير < /p> <
        /div> <
        /div>

        <
        div className = "user-info" >
        <
        div className = "user-details" >
        <
        div className = "user-name" > مرحباً، { user ? .name } < /div> <
        div className = "user-role" > كاشير < /div> <
        /div> <
        div className = "user-avatar" >
        <
        i className = "fas fa-user-tie" > < /i> <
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
        i className = "fas fa-money-bill-wave" > < /i>
        إيرادات اليوم: < span className = "status-value" > { stats.totalRevenue.toFixed(2) }
        ر.س < /span> <
        /div> <
        div className = "status-item" >
        <
        i className = "fas fa-receipt" > < /i>
        الفواتير اليوم: < span className = "status-value" > { stats.todayInvoices } < /span> <
        /div> <
        div className = "status-item" >
        <
        i className = "fas fa-clock" > < /i>
        الطلبات المنتظرة: < span className = "status-value" > { stats.pendingOrders } < /span> <
        /div> <
        div className = "status-item" >
        <
        i className = "fas fa-calendar" > < /i>
        التاريخ: < span className = "status-value" > { new Date().toLocaleDateString('ar-EG') } < /span> <
        /div> <
        /div>

        { /* المحتوى الرئيسي */ } <
        div className = "main-content" > { /* القسم الأيسر - الطلبات المنتظرة */ } <
        div className = "section" >
        <
        div className = "section-header" >
        <
        h2 className = "section-title" >
        <
        i className = "fas fa-list" > < /i>
        الطلبات المنتظرة <
        /h2> <
        span className = "badge" > { pendingOrders.length } < /span> <
        /div>

        <
        div className = "orders-list" > {
            pendingOrders.map(order => ( <
                div key = { order._id }
                className = { `order-card ${selectedOrder?._id === order._id ? 'active' : ''}` }
                onClick = {
                    () => handleOrderSelect(order) } >
                <
                div className = "order-header" >
                <
                div className = "order-number" > طلب# { order.orderNumber } < /div> <
                div className = "order-time" > { new Date(order.createdAt).toLocaleTimeString('ar-EG') } <
                /div> <
                /div> <
                div className = "order-details" >
                <
                div className = "order-table" > طاولة: { order.tableNumber } < /div> <
                div className = "order-waiter" > النادل: { order.waiterName } < /div> <
                div className = "order-total" > { order.total.toFixed(2) }
                ر.س < /div> <
                /div> <
                div className = "order-items" > {
                    order.items.slice(0, 3).map((item, index) => ( <
                        span key = { index }
                        className = "order-item-tag" > { item.itemName }({ item.quantity }) <
                        /span>
                    ))
                } {
                    order.items.length > 3 && ( <
                        span className = "more-items" > +{ order.items.length - 3 }
                        أكثر < /span>
                    )
                } <
                /div> <
                /div>
            ))
        }

        {
            pendingOrders.length === 0 && ( <
                div className = "empty-state" >
                <
                i className = "fas fa-check-circle" > < /i> <
                p > لا توجد طلبات منتظرة < /p> <
                /div>
            )
        } <
        /div> <
        /div>

        { /* القسم الأوسط - الدفع */ } <
        div className = "section section-menu" >
        <
        div className = "section-header" >
        <
        h2 className = "section-title" >
        <
        i className = "fas fa-credit-card" > < /i>
        عملية الدفع <
        /h2> <
        /div>

        {
            selectedOrder ? ( <
                div className = "payment-container" >
                <
                div className = "order-summary-card" >
                <
                h3 > تفاصيل الطلب# { selectedOrder.orderNumber } < /h3> <
                div className = "summary-details" >
                <
                div className = "detail-row" >
                <
                span > طاولة: < /span> <
                span > { selectedOrder.tableNumber } < /span> <
                /div> <
                div className = "detail-row" >
                <
                span > النادل: < /span> <
                span > { selectedOrder.waiterName } < /span> <
                /div> <
                div className = "detail-row" >
                <
                span > الوقت: < /span> <
                span > { new Date(selectedOrder.createdAt).toLocaleString('ar-EG') } < /span> <
                /div> <
                /div>

                <
                div className = "order-items-list" > {
                    selectedOrder.items.map((item, index) => ( <
                        div key = { index }
                        className = "payment-item" >
                        <
                        div className = "item-info" >
                        <
                        span className = "item-name" > { item.itemName } < /span> <
                        span className = "item-quantity" > x { item.quantity } < /span> <
                        /div> <
                        div className = "item-price" > {
                            (item.price * item.quantity).toFixed(2) }
                        ر.س <
                        /div> <
                        /div>
                    ))
                } <
                /div>

                <
                div className = "payment-totals" >
                <
                div className = "total-row" >
                <
                span > المجموع: < /span> <
                span > { selectedOrder.total.toFixed(2) }
                ر.س < /span> <
                /div> <
                /div> <
                /div>

                <
                div className = "payment-methods" >
                <
                h4 > طريقة الدفع < /h4> <
                div className = "methods-grid" > {
                    ['cash', 'card', 'online'].map(method => ( <
                        label key = { method }
                        className = "method-option" >
                        <
                        input type = "radio"
                        name = "paymentMethod"
                        value = { method }
                        checked = { paymentMethod === method }
                        onChange = {
                            (e) => setPaymentMethod(e.target.value) }
                        /> <
                        div className = "method-card" >
                        <
                        i className = { `fas fa-${method === 'cash' ? 'money-bill' : method === 'card' ? 'credit-card' : 'mobile-alt'}` } > < /i> <
                        span > { method === 'cash' && 'نقدي' } { method === 'card' && 'بطاقة' } { method === 'online' && 'إلكتروني' } <
                        /span> <
                        /div> <
                        /label>
                    ))
                } <
                /div> <
                /div>

                <
                div className = "amount-section" >
                <
                div className = "form-group" >
                <
                label > المبلغ المدفوع < /label> <
                input type = "number"
                value = { paidAmount }
                onChange = {
                    (e) => setPaidAmount(e.target.value) }
                placeholder = "أدخل المبلغ المدفوع" /
                >
                <
                /div>

                {
                    change > 0 && ( <
                        div className = "change-amount" >
                        <
                        i className = "fas fa-exchange-alt" > < /i>
                        المبلغ المستحق: < strong > { change.toFixed(2) }
                        ر.س < /strong> <
                        /div>
                    )
                } <
                /div>

                <
                button className = "action-btn checkout"
                onClick = { handleCreateInvoice }
                disabled = {!paidAmount || parseFloat(paidAmount) < selectedOrder.total } >
                <
                i className = "fas fa-check" > < /i>
                تأكيد الدفع وإنشاء الفاتورة <
                /button> <
                /div>
            ) : ( <
                div className = "empty-payment" >
                <
                i className = "fas fa-shopping-cart" > < /i> <
                p > اختر طلباً لإتمام عملية الدفع < /p> <
                /div>
            )
        } <
        /div>

        { /* القسم الأيمن - الفواتير الحديثة */ } <
        div className = "section section-order" >
        <
        div className = "section-header" >
        <
        h2 className = "section-title" >
        <
        i className = "fas fa-file-invoice" > < /i>
        الفواتير الحديثة <
        /h2> <
        /div>

        <
        div className = "invoices-list" > {
            completedInvoices.slice(0, 10).map(invoice => ( <
                div key = { invoice._id }
                className = "invoice-card" >
                <
                div className = "invoice-header" >
                <
                div className = "invoice-number" > #{ invoice.invoiceNumber } < /div> <
                div className = "invoice-amount" > { invoice.total.toFixed(2) }
                ر.س < /div> <
                /div> <
                div className = "invoice-details" >
                <
                div className = "invoice-method" >
                <
                i className = { `fas fa-${invoice.paymentMethod === 'cash' ? 'money-bill' : 'credit-card'}` } > < /i> { invoice.paymentMethod === 'cash' ? 'نقدي' : 'بطاقة' } <
                /div> <
                div className = "invoice-time" > { new Date(invoice.createdAt).toLocaleTimeString('ar-EG') } <
                /div> <
                /div> <
                div className = "invoice-actions" >
                <
                button className = "action-btn print"
                onClick = {
                    () => handlePrintInvoice(invoice._id) } >
                <
                i className = "fas fa-print" > < /i> <
                /button> <
                /div> <
                /div>
            ))
        }

        {
            completedInvoices.length === 0 && ( <
                div className = "empty-state" >
                <
                i className = "fas fa-receipt" > < /i> <
                p > لا توجد فواتير اليوم < /p> <
                /div>
            )
        } <
        /div> <
        /div> <
        /div> <
        /div>
    )
}

export default CashierDashboard