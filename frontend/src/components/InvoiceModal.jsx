import React from 'react'

const InvoiceModal = ({ invoice, isOpen, onClose, onPrint }) => {
    if (!isOpen || !invoice) return null

    const { subtotal, taxAmount, total, items, discount } = invoice

    return ( <
        div className = "modal-overlay"
        onClick = { onClose } >
        <
        div className = "modal-content"
        onClick = { e => e.stopPropagation() } >
        <
        div className = "modal-header" >
        <
        h2 > فاتورة# { invoice.invoiceNumber } < /h2> <
        button className = "close-btn"
        onClick = { onClose } >
        <
        i className = "fas fa-times" > < /i> <
        /button> <
        /div>

        <
        div className = "invoice-details" >
        <
        div className = "invoice-info" >
        <
        div className = "info-row" >
        <
        span > رقم الطلب: < /span> <
        span > #{ invoice.orderNumber } < /span> <
        /div> <
        div className = "info-row" >
        <
        span > الطاولة: < /span> <
        span > { invoice.tableNumber } < /span> <
        /div> <
        div className = "info-row" >
        <
        span > الكاشير: < /span> <
        span > { invoice.cashierName } < /span> <
        /div> <
        div className = "info-row" >
        <
        span > التاريخ: < /span> <
        span > { new Date(invoice.createdAt).toLocaleString('ar-EG') } < /span> <
        /div> <
        div className = "info-row" >
        <
        span > طريقة الدفع: < /span> <
        span > { invoice.paymentMethod === 'cash' && 'نقدي' } { invoice.paymentMethod === 'card' && 'بطاقة' } { invoice.paymentMethod === 'online' && 'إلكتروني' } <
        /span> <
        /div> <
        /div>

        <
        div className = "invoice-items" >
        <
        h3 > الأصناف < /h3> <
        div className = "items-table" >
        <
        div className = "table-header" >
        <
        div > الصنف < /div> <
        div > الكمية < /div> <
        div > السعر < /div> <
        div > المجموع < /div> <
        /div>

        <
        div className = "table-body" > {
            items.map((item, index) => ( <
                div key = { index }
                className = "table-row" >
                <
                div className = "item-name" > { item.itemName } < /div> <
                div className = "item-quantity" > { item.quantity } < /div> <
                div className = "item-price" > { item.price }
                ر.س < /div> <
                div className = "item-total" > { item.total }
                ر.س < /div> <
                /div>
            ))
        } <
        /div> <
        /div> <
        /div>

        <
        div className = "invoice-summary" >
        <
        div className = "summary-row" >
        <
        span > المجموع الجزئي: < /span> <
        span > { subtotal }
        ر.س < /span> <
        /div>

        {
            discount > 0 && ( <
                div className = "summary-row" >
                <
                span > الخصم: < /span> <
                span style = {
                    { color: 'var(--success-color)' } } > -{ discount }
                ر.س < /span> <
                /div>
            )
        }

        <
        div className = "summary-row" >
        <
        span > الضريبة(15 % ): < /span> <
        span > { taxAmount }
        ر.س < /span> <
        /div>

        <
        div className = "summary-row total" >
        <
        span > الإجمالي: < /span> <
        span > { total }
        ر.س < /span> <
        /div>

        {
            invoice.paidAmount && ( <
                div className = "summary-row" >
                <
                span > المبلغ المدفوع: < /span> <
                span > { invoice.paidAmount }
                ر.س < /span> <
                /div>
            )
        }

        {
            invoice.changeAmount > 0 && ( <
                div className = "summary-row" >
                <
                span > الباقي: < /span> <
                span style = {
                    { color: 'var(--success-color)' } } > { invoice.changeAmount }
                ر.س < /span> <
                /div>
            )
        } <
        /div>

        {
            invoice.notes && ( <
                div className = "invoice-notes" >
                <
                h4 > ملاحظات: < /h4> <
                p > { invoice.notes } < /p> <
                /div>
            )
        } <
        /div>

        <
        div className = "modal-actions" >
        <
        button className = "btn-primary"
        onClick = { onPrint } >
        <
        i className = "fas fa-print" > < /i>
        طباعة الفاتورة <
        /button> <
        button className = "btn-secondary"
        onClick = { onClose } >
        إغلاق <
        /button> <
        /div> <
        /div> <
        /div>
    )
}

export default InvoiceModal