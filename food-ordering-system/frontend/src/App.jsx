import { useState, useEffect } from 'react'
import './App.css'

function App() {
    const [menu, setMenu] = useState([])
    const [orders, setOrders] = useState([])
    const [cart, setCart] = useState([])
    const [view, setView] = useState('menu')
    const [customerInfo, setCustomerInfo] = useState({ customerName: '', email: '', phone: '', address: '', paymentMethod: 'Cash' })
    const [filters, setFilters] = useState({ category: '', search: '' })

    useEffect(() => { fetchMenu(); fetchOrders() }, [filters])

    const fetchMenu = async () => {
        const params = new URLSearchParams()
        if (filters.category) params.append('category', filters.category)
        if (filters.search) params.append('search', filters.search)
        params.append('available', 'true')
        const res = await fetch(`/api/menu?${params}`)
        setMenu(await res.json())
    }

    const fetchOrders = async () => {
        const res = await fetch('/api/orders')
        setOrders(await res.json())
    }

    const addToCart = (item) => {
        const existing = cart.find(c => c.id === item.id)
        if (existing) setCart(cart.map(c => c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c))
        else setCart([...cart, { ...item, quantity: 1 }])
    }

    const updateQty = (id, delta) => {
        setCart(cart.map(c => c.id === id ? { ...c, quantity: Math.max(1, c.quantity + delta) } : c))
    }

    const removeFromCart = (id) => setCart(cart.filter(c => c.id !== id))

    const placeOrder = async () => {
        if (!customerInfo.customerName || !customerInfo.phone) return alert('Name and phone required')
        if (cart.length === 0) return alert('Cart is empty')
        const res = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...customerInfo, items: cart }) })
        if (res.ok) { setCart([]); setCustomerInfo({ customerName: '', email: '', phone: '', address: '', paymentMethod: 'Cash' }); fetchOrders(); alert('Order placed!') }
    }

    const updateOrderStatus = async (id, status) => {
        await fetch(`/api/orders/${id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
        fetchOrders()
    }

    const subtotal = cart.reduce((sum, c) => sum + c.price * c.quantity, 0)
    const tax = subtotal * 0.1
    const total = subtotal + tax
    const categories = ['Main', 'Sides', 'Drinks', 'Desserts']
    const statuses = ['Pending', 'Preparing', 'Ready', 'Delivered', 'Cancelled']
    const statusColors = { Pending: '#ff9800', Preparing: '#2196f3', Ready: '#4caf50', Delivered: '#9e9e9e', Cancelled: '#f44336' }

    return (
        <div className="container">
            <h1>🍔 Food Ordering</h1>
            <div className="tabs">
                <button className={view === 'menu' ? 'active' : ''} onClick={() => setView('menu')}>Menu</button>
                <button className={view === 'orders' ? 'active' : ''} onClick={() => setView('orders')}>Orders</button>
            </div>

            {view === 'menu' && (
                <div className="menu-view">
                    <div className="menu-section">
                        <div className="filters">
                            <input type="text" placeholder="🔍 Search..." value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
                            <select value={filters.category} onChange={e => setFilters({ ...filters, category: e.target.value })}>
                                <option value="">All Categories</option>
                                {categories.map(c => <option key={c}>{c}</option>)}
                            </select>
                        </div>
                        <div className="menu-grid">
                            {menu.map(item => (
                                <div key={item.id} className="menu-item">
                                    <h3>{item.name}</h3>
                                    <p className="category">{item.category}</p>
                                    <p className="desc">{item.description}</p>
                                    <div className="item-footer">
                                        <span className="price">${item.price.toFixed(2)}</span>
                                        <button onClick={() => addToCart(item)}>+ Add</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="cart-section">
                        <h2>🛒 Cart ({cart.length})</h2>
                        {cart.map(c => (
                            <div key={c.id} className="cart-item">
                                <span>{c.name}</span>
                                <div className="qty-controls">
                                    <button onClick={() => updateQty(c.id, -1)}>-</button>
                                    <span>{c.quantity}</span>
                                    <button onClick={() => updateQty(c.id, 1)}>+</button>
                                </div>
                                <span>${(c.price * c.quantity).toFixed(2)}</span>
                                <button onClick={() => removeFromCart(c.id)} className="remove">×</button>
                            </div>
                        ))}
                        <div className="cart-totals">
                            <p>Subtotal: ${subtotal.toFixed(2)}</p>
                            <p>Tax (10%): ${tax.toFixed(2)}</p>
                            <p className="total">Total: ${total.toFixed(2)}</p>
                        </div>
                        <div className="checkout-form">
                            <input type="text" placeholder="Your Name" value={customerInfo.customerName} onChange={e => setCustomerInfo({ ...customerInfo, customerName: e.target.value })} required />
                            <input type="tel" placeholder="Phone" value={customerInfo.phone} onChange={e => setCustomerInfo({ ...customerInfo, phone: e.target.value })} required />
                            <input type="text" placeholder="Address" value={customerInfo.address} onChange={e => setCustomerInfo({ ...customerInfo, address: e.target.value })} />
                            <select value={customerInfo.paymentMethod} onChange={e => setCustomerInfo({ ...customerInfo, paymentMethod: e.target.value })}>
                                <option>Cash</option>
                                <option>Card</option>
                                <option>UPI</option>
                            </select>
                            <button onClick={placeOrder} className="order-btn">Place Order</button>
                        </div>
                    </div>
                </div>
            )}

            {view === 'orders' && (
                <div className="orders-section">
                    <h2>📋 Orders</h2>
                    <div className="orders-grid">
                        {orders.map(o => (
                            <div key={o.id} className="order-card">
                                <div className="order-header">
                                    <span>#{o.id}</span>
                                    <span className="status" style={{ background: statusColors[o.status] }}>{o.status}</span>
                                </div>
                                <p><strong>{o.customer_name}</strong> • {o.phone}</p>
                                <div className="order-items">
                                    {o.items.map((item, i) => <span key={i}>{item.quantity}x {item.name}</span>)}
                                </div>
                                <p className="order-total">Total: ${o.total?.toFixed(2)}</p>
                                <div className="status-btns">
                                    {statuses.map(s => (
                                        <button key={s} onClick={() => updateOrderStatus(o.id, s)} disabled={o.status === s} className={o.status === s ? 'active' : ''}>{s}</button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
export default App
