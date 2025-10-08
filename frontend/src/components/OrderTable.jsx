import React from 'react'

const OrderTable = ({ orders, onOrderSelect, selectedOrder }) => {
    return ( <
        div className = "orders-table" >
        <
        div className = "table-header" >
        <
        div > رقم الطلب < /div> <
        div > الطاولة < /div> <
        div > النادل < /div> <
        div > الحالة < /div> <
        div > الإجمالي < /div> <
        div > الوقت < /div> <
        /div>

        <
        div className = "table-body" > {
            orders.map(order => ( <
                div key = { order._id }
                className = { `table-row ${selectedOrder?._id === order._id ? 'active' : ''}` }
                onClick = {
                    () => onOrderSelect(order) } >
                <
                div className = "order-number" > #{ order.orderNumber } < /div> <
                div className = "table-number" > طاولة { order.tableNumber } < /div> <
                div className = "waiter-name" > { order.waiterName } < /div> <
                div className = { `status-badge ${order.status}` } > { order.status === 'pending' && 'قيد الانتظار' } { order.status === 'preparing' && 'قيد التحضير' } { order.status === 'ready' && 'جاهز' } { order.status === 'served' && 'تم التقديم' } { order.status === 'completed' && 'مكتمل' } { order.status === 'cancelled' && 'ملغي' } <
                /div> <
                div className = "order-total" > { order.total ? .toFixed(2) }
                ر.س < /div> <
                div className = "order-time" > { new Date(order.createdAt).toLocaleTimeString('ar-EG') } <
                /div> <
                /div>
            ))
        }

        {
            orders.length === 0 && ( <
                div className = "empty-table" >
                <
                i className = "fas fa-clipboard-list" > < /i> <
                p > لا توجد طلبات < /p> <
                /div>
            )
        } <
        /div> <
        /div>
    )
}

export default OrderTable