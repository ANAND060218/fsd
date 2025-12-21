import { useState, useEffect } from 'react'

function App() {
    const [orders, setOrders] = useState([])
    const [menu, setMenu] = useState({})
    const [formData, setFormData] = useState({ customerName: '', foodItem: '', quantity: 1 })

    useEffect(() => {
        fetch('/api/menu').then(res => res.json()).then(setMenu)
        fetch('/api/orders').then(res => res.json()).then(setOrders)
    }, [])

    const unitPrice = menu[formData.foodItem] || 0
    const totalPrice = unitPrice * formData.quantity
    const grandTotal = orders.reduce((sum, o) => sum + o.total, 0)

    const handleSubmit = async (e) => {
        e.preventDefault()
        const res = await fetch('/api/orders', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        })
        const saved = await res.json()
        setOrders([saved, ...orders])
        setFormData({ customerName: '', foodItem: '', quantity: 1 })
        alert('Order Placed! 🍔')
    }

    return (
        <div className="container">
            <h1>🍔 Food Order</h1>
            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Customer Name" value={formData.customerName} onChange={e => setFormData({ ...formData, customerName: e.target.value })} required />
                <select value={formData.foodItem} onChange={e => setFormData({ ...formData, foodItem: e.target.value })} required>
                    <option value="">Select Food Item</option>
                    {Object.entries(menu).map(([item, price]) => <option key={item} value={item}>{item} - ${price.toFixed(2)}</option>)}
                </select>
                <input type="number" placeholder="Quantity" min="1" value={formData.quantity} onChange={e => setFormData({ ...formData, quantity: parseInt(e.target.value) || 1 })} required />
                <div className="price-display">
                    <span>Price: ${unitPrice.toFixed(2)}</span><span>×</span><span>{formData.quantity}</span><span>=</span><strong>${totalPrice.toFixed(2)}</strong>
                </div>
                <button type="submit">Place Order</button>
            </form>
            <h2>📋 Order Summary</h2>
            <table>
                <thead><tr><th>ID</th><th>Customer</th><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead>
                <tbody>
                    {orders.map(o => (
                        <tr key={o.id}><td>{o.id}</td><td>{o.customerName || o.customer_name}</td><td>{o.foodItem || o.food_item}</td><td>{o.quantity}</td><td>${o.price.toFixed(2)}</td><td><strong>${o.total.toFixed(2)}</strong></td></tr>
                    ))}
                </tbody>
            </table>
            <div className="grand-total">Grand Total: ${grandTotal.toFixed(2)}</div>
        </div>
    )
}
export default App
