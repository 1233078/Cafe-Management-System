import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { tableService } from '../services/table.service'
import { itemService } from '../services/item.service'
import { orderService } from '../services/order.service'

const WaiterDashboard = () => {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    const [tables, setTables] = useState([])
    const [menuItems, setMenuItems] = useState([])
    const [categories, setCategories] = useState([])
    const [selectedTable, setSelectedTable] = useState(null)
    const [currentOrder, setCurrentOrder] = useState([])
    const [activeCategory, setActiveCategory] = useState('جميع الأصناف')
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadInitialData()
    }, [])

    const loadInitialData = async() => {
        try {
            const [tablesData, itemsData] = await Promise.all([
                tableService.getAllTables(),
                itemService.getAllItems()
            ])

            setTables(tablesData.data.tables)
            setMenuItems(itemsData.data.items)

            // استخراج الفئات من المنتجات
            const uniqueCategories = ['جميع الأصناف', ...new Set(itemsData.data.items.map(item => item.category))]
            setCategories(uniqueCategories)

        } catch (error) {
            console.error('خطأ في تحميل البيانات:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleTableSelect = (table) => {
        setSelectedTable(table)
            // هنا سيتم تحميل الطلب الحالي للطاولة إذا كان لها طلب نشط
        setCurrentOrder([]) // مؤقتاً - سيتم استبدالها ببيانات حقيقية
    }

    const handleAddToOrder = (item) => {
        const existingItem = currentOrder.find(orderItem => orderItem.id === item._id)

        if (existingItem) {
            setCurrentOrder(currentOrder.map(orderItem =>
                orderItem.id === item._id ?
                {...orderItem, quantity: orderItem.quantity + 1 } :
                orderItem
            ))
        } else {
            setCurrentOrder([
                ...currentOrder,
                {
                    id: item._id,
                    name: item.name,
                    price: item.price,
                    quantity: 1,
                    total: item.price
                }
            ])
        }
    }

    const handleQuantityChange = (itemId, change) => {
        setCurrentOrder(currentOrder.map(item => {
            if (item.id === itemId) {
                const newQuantity = Math.max(0, item.quantity + change)
                if (newQuantity === 0) {
                    return null
                }
                return {
                    ...item,
                    quantity: newQuantity,
                    total: newQuantity * item.price
                }
            }
            return item
        }).filter(Boolean))
    }

    const handleRemoveItem = (itemId) => {
        setCurrentOrder(currentOrder.filter(item => item.id !== itemId))
    }

    const calculateTotals = () => {
        const subtotal = currentOrder.reduce((sum, item) => sum + item.total, 0)
        const tax = subtotal * 0.15
        const total = subtotal + tax

        return { subtotal, tax, total }
    }

    const handleCreateOrder = async() => {
        if (!selectedTable || currentOrder.length === 0) return

        try {
            const orderData = {
                table: selectedTable._id,
                items: currentOrder.map(item => ({
                    item: item.id,
                    quantity: item.quantity
                })),
                customerName: "عميل",
                numberOfGuests: 1
            }

            await orderService.createOrder(orderData)

            // إعادة تعيين الطلب بعد الإنشاء
            setCurrentOrder([])
            setSelectedTable(null)

            // إعادة تحميل بيانات الطاولات
            loadInitialData()

            alert('تم إنشاء الطلب بنجاح!')

        } catch (error) {
            console.error('خطأ في إنشاء الطلب:', error)
            alert('فشل في إنشاء الطلب')
        }
    }

    const filteredItems = activeCategory === 'جميع الأصناف' ?
        menuItems :
        menuItems.filter(item => item.category === activeCategory)

    const { subtotal, tax, total } = calculateTotals()

    if (loading) {
        return ( <
            div className = "loading-container" >
            <
            div className = "loading-spinner" >
            <
            i className = "fas fa-coffee fa-spin" > < /i> <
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
        i className = "fas fa-coffee" > < /i> <
        div className = "logo-text" >
        <
        h1 > مقهى الأصالة < /h1> <
        p > لوحة تحكم النادل < /p> <
        /div> <
        /div>

        <
        div className = "user-info" >
        <
        div className = "user-details" >
        <
        div className = "user-name" > مرحباً، { user ? .name } < /div> <
        div className = "user-role" > نادل < /div> <
        /div> <
        div className = "user-avatar" >
        <
        i className = "fas fa-user" > < /i> <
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

        { /* شريط الحالة */ } <
        div className = "status-bar" >
        <
        div className = "status-item" >
        <
        i className = "fas fa-clock" > < /i>
        الوقت: < span className = "status-value" > { new Date().toLocaleTimeString('ar-EG') } < /span> <
        /div> <
        div className = "status-item" >
        <
        i className = "fas fa-calendar" > < /i>
        التاريخ: < span className = "status-value" > { new Date().toLocaleDateString('ar-EG') } < /span> <
        /div> <
        div className = "status-item" >
        <
        i className = "fas fa-users" > < /i>
        الطاولات المتاحة: < span className = "status-value" > { tables.filter(t => t.status === 'available').length } <
        /span> <
        /div> <
        div className = "status-item" >
        <
        i className = "fas fa-utensils" > < /i>
        الأصناف: < span className = "status-value" > { menuItems.length } < /span> <
        /div> <
        /div>

        { /* المحتوى الرئيسي */ } <
        div className = "main-content" > { /* القسم الأيسر - الطاولات */ } <
        div className = "section" >
        <
        div className = "section-header" >
        <
        h2 className = "section-title" >
        <
        i className = "fas fa-table" > < /i>
        الطاولات <
        /h2> <
        /div>

        <
        div className = "tables-grid" > {
            tables.map(table => ( <
                div key = { table._id }
                className = { `table-card ${table.status} ${selectedTable?._id === table._id ? 'active' : ''}` }
                onClick = {
                    () => handleTableSelect(table) } >
                <
                div className = "table-number" > طاولة { table.tableNumber } < /div> <
                div className = { `table-status ${table.status}` } > { table.status === 'available' && 'متاحة' } { table.status === 'occupied' && 'محجوزة' } { table.status === 'reserved' && 'محجوزة مسبقاً' } { table.status === 'cleaning' && 'تحت التنظيف' } <
                /div> <
                div className = "table-info" >
                السعة: { table.capacity }
                أشخاص <
                /div> <
                /div>
            ))
        } <
        /div>

        <
        button className = "new-order-btn"
        onClick = {
            () => setSelectedTable(null) } >
        <
        i className = "fas fa-plus" > < /i>
        طلب جديد <
        /button> <
        /div>

        { /* القسم الأوسط - القائمة */ } <
        div className = "section section-menu" >
        <
        div className = "section-header" >
        <
        h2 className = "section-title" >
        <
        i className = "fas fa-utensils" > < /i>
        قائمة الطعام <
        /h2> <
        /div>

        <
        div className = "categories" > {
            categories.map(category => ( <
                button key = { category }
                className = { `category-btn ${activeCategory === category ? 'active' : ''}` }
                onClick = {
                    () => setActiveCategory(category) } >
                { category } <
                /button>
            ))
        } <
        /div>

        <
        div className = "menu-items" > {
            filteredItems.map(item => ( <
                div key = { item._id }
                className = "menu-item"
                onClick = {
                    () => handleAddToOrder(item) } >
                <
                div className = "item-icon" >
                <
                i className = "fas fa-coffee" > < /i> <
                /div> <
                div className = "item-name" > { item.name } < /div> <
                div className = "item-price" > { item.price }
                ر.س < /div> {
                    item.isAvailable || ( <
                        div style = {
                            { color: 'var(--danger-color)', fontSize: '0.8rem', marginTop: '5px' } } >
                        غير متوفر <
                        /div>
                    )
                } <
                /div>
            ))
        } <
        /div> <
        /div>

        { /* القسم الأيمن - الطلب الحالي */ } <
        div className = "section section-order" >
        <
        div className = "current-order-container" >
        <
        div className = "order-header" >
        <
        h2 className = "section-title" >
        <
        i className = "fas fa-receipt" > < /i>
        الطلب الحالي <
        /h2> {
            selectedTable && ( <
                div className = "table-info-badge" >
                طاولة { selectedTable.tableNumber } <
                /div>
            )
        } <
        /div>

        <
        div className = "current-order" > {
            currentOrder.length === 0 ? ( <
                div className = "empty-order" >
                <
                i className = "fas fa-shopping-cart" > < /i> <
                p > لا توجد أصناف في الطلب < /p> <
                p style = {
                    { fontSize: '0.9rem', marginTop: '10px' } } >
                اختر طاولة ثم أضف أصناف من القائمة <
                /p> <
                /div>
            ) : (
                currentOrder.map(item => ( <
                    div key = { item.id }
                    className = "order-item" >
                    <
                    div className = "order-controls" >
                    <
                    button className = "control-btn plus"
                    onClick = {
                        () => handleQuantityChange(item.id, 1) } >
                    <
                    i className = "fas fa-plus" > < /i> <
                    /button> <
                    button className = "control-btn minus"
                    onClick = {
                        () => handleQuantityChange(item.id, -1) } >
                    <
                    i className = "fas fa-minus" > < /i> <
                    /button> <
                    button className = "control-btn remove"
                    onClick = {
                        () => handleRemoveItem(item.id) } >
                    <
                    i className = "fas fa-trash" > < /i> <
                    /button> <
                    /div>

                    <
                    div className = "item-details" >
                    <
                    div className = "item-name-row" >
                    <
                    strong > { item.name } < /strong> <
                    span > { item.quantity }
                    x < /span> <
                    /div> <
                    div className = "item-price-row" >
                    <
                    span > السعر: { item.price }
                    ر.س < /span> <
                    strong > المجموع: { item.total }
                    ر.س < /strong> <
                    /div> <
                    /div> <
                    /div>
                ))
            )
        } <
        /div>

        {
            currentOrder.length > 0 && ( <
                div className = "order-summary" >
                <
                div className = "summary-row" >
                <
                span > المجموع الجزئي: < /span> <
                span > { subtotal.toFixed(2) }
                ر.س < /span> <
                /div> <
                div className = "summary-row" >
                <
                span > الضريبة(15 % ): < /span> <
                span > { tax.toFixed(2) }
                ر.س < /span> <
                /div> <
                div className = "total-row" >
                <
                span > الإجمالي: < /span> <
                span className = "total-amount" > { total.toFixed(2) }
                ر.س < /span> <
                /div>

                <
                div className = "action-buttons" >
                <
                button className = "action-btn checkout"
                onClick = { handleCreateOrder }
                disabled = {!selectedTable } >
                <
                i className = "fas fa-check" > < /i>
                تأكيد الطلب <
                /button> <
                button className = "action-btn print"
                onClick = {
                    () => window.print() } >
                <
                i className = "fas fa-print" > < /i>
                طباعة <
                /button> <
                /div> <
                /div>
            )
        } <
        /div> <
        /div> <
        /div> <
        /div>
    )
}

export default WaiterDashboard