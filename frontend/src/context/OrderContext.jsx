import React, { createContext, useContext, useReducer } from 'react'

const OrderContext = createContext()

const orderReducer = (state, action) => {
    switch (action.type) {
        case 'ADD_ITEM':
            const existingItem = state.items.find(item => item.id === action.payload.id)

            if (existingItem) {
                return {
                    ...state,
                    items: state.items.map(item =>
                        item.id === action.payload.id ?
                        {...item, quantity: item.quantity + 1, total: (item.quantity + 1) * item.price } :
                        item
                    )
                }
            }

            return {
                ...state,
                items: [
                    ...state.items,
                    {
                        ...action.payload,
                        quantity: 1,
                        total: action.payload.price
                    }
                ]
            }

        case 'REMOVE_ITEM':
            return {
                ...state,
                items: state.items.filter(item => item.id !== action.payload)
            }

        case 'UPDATE_QUANTITY':
            return {
                ...state,
                items: state.items.map(item =>
                    item.id === action.payload.id ?
                    {
                        ...item,
                        quantity: action.payload.quantity,
                        total: action.payload.quantity * item.price
                    } :
                    item
                ).filter(item => item.quantity > 0)
            }

        case 'SET_TABLE':
            return {
                ...state,
                table: action.payload
            }

        case 'CLEAR_ORDER':
            return {
                items: [],
                table: null
            }

        case 'LOAD_ORDER':
            return action.payload

        default:
            return state
    }
}

const initialState = {
    items: [],
    table: null
}

export const OrderProvider = ({ children }) => {
    const [order, dispatch] = useReducer(orderReducer, initialState)

    const addItem = (item) => {
        dispatch({ type: 'ADD_ITEM', payload: item })
    }

    const removeItem = (itemId) => {
        dispatch({ type: 'REMOVE_ITEM', payload: itemId })
    }

    const updateQuantity = (itemId, quantity) => {
        dispatch({ type: 'UPDATE_QUANTITY', payload: { id: itemId, quantity } })
    }

    const setTable = (table) => {
        dispatch({ type: 'SET_TABLE', payload: table })
    }

    const clearOrder = () => {
        dispatch({ type: 'CLEAR_ORDER' })
    }

    const loadOrder = (orderData) => {
        dispatch({ type: 'LOAD_ORDER', payload: orderData })
    }

    const calculateTotals = () => {
        const subtotal = order.items.reduce((sum, item) => sum + item.total, 0)
        const tax = subtotal * 0.15
        const total = subtotal + tax

        return { subtotal, tax, total }
    }

    const value = {
        order,
        addItem,
        removeItem,
        updateQuantity,
        setTable,
        clearOrder,
        loadOrder,
        calculateTotals
    }

    return ( <
        OrderContext.Provider value = { value } > { children } <
        /OrderContext.Provider>
    )
}

export const useOrder = () => {
    const context = useContext(OrderContext)
    if (!context) {
        throw new Error('useOrder must be used within an OrderProvider')
    }
    return context
}