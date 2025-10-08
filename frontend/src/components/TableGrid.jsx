import React from 'react'

const TableGrid = ({ tables, selectedTable, onTableSelect, showStatus = true }) => {
    const getStatusColor = (status) => {
        switch (status) {
            case 'available':
                return 'var(--success-color)'
            case 'occupied':
                return 'var(--danger-color)'
            case 'reserved':
                return 'var(--warning-color)'
            case 'cleaning':
                return 'var(--accent-color)'
            default:
                return 'var(--text-light)'
        }
    }

    const getStatusText = (status) => {
        switch (status) {
            case 'available':
                return 'متاحة'
            case 'occupied':
                return 'محجوزة'
            case 'reserved':
                return 'محجوزة مسبقاً'
            case 'cleaning':
                return 'تحت التنظيف'
            default:
                return status
        }
    }

    return ( <
        div className = "tables-grid-container" >
        <
        div className = "tables-grid" > {
            tables.map(table => ( <
                div key = { table._id }
                className = { `table-card ${table.status} ${selectedTable?._id === table._id ? 'active' : ''}` }
                onClick = {
                    () => onTableSelect(table) } >
                <
                div className = "table-header" >
                <
                div className = "table-number" > طاولة { table.tableNumber } < /div> {
                    showStatus && ( <
                        div className = "table-status-dot"
                        style = {
                            { backgroundColor: getStatusColor(table.status) } } >
                        < /div>
                    )
                } <
                /div>

                <
                div className = "table-capacity" >
                <
                i className = "fas fa-users" > < /i> { table.capacity }
                أشخاص <
                /div>

                {
                    showStatus && ( <
                        div className = { `table-status ${table.status}` } > { getStatusText(table.status) } <
                        /div>
                    )
                }

                {
                    table.location && ( <
                        div className = "table-location" >
                        <
                        i className = "fas fa-map-marker-alt" > < /i> { table.location } <
                        /div>
                    )
                }

                {
                    table.assignedWaiter && ( <
                        div className = "table-waiter" >
                        <
                        i className = "fas fa-user" > < /i> { table.assignedWaiter.name } <
                        /div>
                    )
                }

                {
                    table.currentOrder && ( <
                        div className = "table-order" >
                        <
                        i className = "fas fa-receipt" > < /i>
                        طلب نشط <
                        /div>
                    )
                } <
                /div>
            ))
        } <
        /div>

        {
            tables.length === 0 && ( <
                div className = "empty-tables" >
                <
                i className = "fas fa-table" > < /i> <
                p > لا توجد طاولات < /p> <
                /div>
            )
        } <
        /div>
    )
}

export default TableGrid