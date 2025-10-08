import React from 'react'

const ItemCard = ({ item, onAddToOrder, showAddButton = true }) => {
        const handleClick = () => {
            if (showAddButton && item.isAvailable) {
                onAddToOrder(item)
            }
        }

        return ( <
                div className = { `menu-item ${!item.isAvailable ? 'unavailable' : ''}` }
                onClick = { handleClick } >
                <
                div className = "item-icon" > {
                    item.category === 'قهوة' && < i className = "fas fa-coffee" > < /i>} {
                        item.category === 'شاي' && < i className = "fas fa-mug-hot" > < /i>} {
                                item.category === 'عصائر' && < i className = "fas fa-glass-whiskey" > < /i>} {
                                        item.category === 'حلويات' && < i className = "fas fa-cookie" > < /i>} {
                                                item.category === 'سندويشات' && < i className = "fas fa-hamburger" > < /i>} {
                                                    item.category === 'مقبلات' && < i className = "fas fa-utensils" > < /i>} {
                                                        !['قهوة', 'شاي', 'عصائر', 'حلويات', 'سندويشات', 'مقبلات'].includes(item.category) &&
                                                            <
                                                            i className = "fas fa-utensils" > < /i>} <
                                                            /div>

                                                        <
                                                        div className = "item-content" >
                                                            <
                                                            div className = "item-name" > { item.name } < /div> <
                                                            div className = "item-description" > { item.description } < /div>

                                                        <
                                                        div className = "item-footer" >
                                                            <
                                                            div className = "item-price" > { item.price }
                                                        ر.س < /div> {
                                                                item.discount > 0 && ( <
                                                                    div className = "item-discount" >
                                                                    <
                                                                    span className = "original-price" > { item.price }
                                                                    ر.س < /span> <
                                                                    span className = "discount-price" > { item.finalPrice }
                                                                    ر.س <
                                                                    /span> <
                                                                    span className = "discount-badge" > -{ item.discount } % < /span> <
                                                                    /div>
                                                                )
                                                            } <
                                                            /div>

                                                        {
                                                            !item.isAvailable && ( <
                                                                div className = "unavailable-badge" > غير متوفر < /div>
                                                            )
                                                        }

                                                        {
                                                            showAddButton && item.isAvailable && ( <
                                                                button className = "add-to-order-btn" >
                                                                <
                                                                i className = "fas fa-plus" > < /i>
                                                                إضافة <
                                                                /button>
                                                            )
                                                        } <
                                                        /div> <
                                                        /div>
                                                    )
                                                }

                                                export default ItemCard