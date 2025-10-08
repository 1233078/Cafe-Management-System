// دالة لتنسيق الأرقام كعملة
export const formatCurrency = (amount, currency = 'ر.س') => {
    return `${parseFloat(amount).toFixed(2)} ${currency}`
}

// دالة لتنسيق التاريخ
export const formatDate = (date, includeTime = true) => {
    const options = {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        calendar: 'islamic-umalqura'
    }

    if (includeTime) {
        options.hour = '2-digit'
        options.minute = '2-digit'
    }

    return new Date(date).toLocaleDateString('ar-EG', options)
}

// دالة لحساب الوقت المنقضي
export const getElapsedTime = (startTime, endTime = new Date()) => {
    const diff = new Date(endTime) - new Date(startTime)
    const minutes = Math.floor(diff / (1000 * 60))
    const hours = Math.floor(minutes / 60)

    if (hours > 0) {
        return `${hours} ساعة ${minutes % 60} دقيقة`
    }

    return `${minutes} دقيقة`
}

// دالة للتحقق من صحة البريد الإلكتروني
export const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
}

// دالة للتحقق من صحة رقم الهاتف
export const isValidPhone = (phone) => {
    const phoneRegex = /^[0-9]{10,15}$/
    return phoneRegex.test(phone)
}

// دالة لإنشاء معرف فريد
export const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

// دالة لحساب الخصم
export const calculateDiscount = (price, discount) => {
    return price - (price * discount / 100)
}

// دالة لترتيب المصفوفات حسب التاريخ
export const sortByDate = (array, key = 'createdAt', ascending = false) => {
    return [...array].sort((a, b) => {
        const dateA = new Date(a[key])
        const dateB = new Date(b[key])
        return ascending ? dateA - dateB : dateB - dateA
    })
}

// دالة لتصفية المصفوفات
export const filterArray = (array, filters) => {
    return array.filter(item => {
        return Object.entries(filters).every(([key, value]) => {
            if (value === null || value === '') return true

            if (typeof value === 'string') {
                return item[key] ? .toString().toLowerCase().includes(value.toLowerCase())
            }

            return item[key] === value
        })
    })
}