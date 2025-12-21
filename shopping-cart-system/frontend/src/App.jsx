import { useState, useEffect } from 'react'
function App() {
    const [products, setProducts] = useState({})
    const [cart, setCart] = useState([])
    const [formData, setFormData] = useState({ product: '', quantity: 1 })

    useEffect(() => {
        fetch('/api/products').then(res => res.json()).then(setProducts)
        fetch('/api/cart').then(res => res.json()).then(setCart)
    }, [])

    const unitPrice = products[formData.product] || 0
    const totalPrice = unitPrice * formData.quantity
    const grandTotal = cart.reduce((sum, item) => sum + item.total, 0)

    const handleAddToCart = async (e) => {
        e.preventDefault()
        const res = await fetch('/api/cart', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ product: formData.product, quantity: formData.quantity }) })
        const saved = await res.json()
        setCart([...cart, saved])
        setFormData({ product: '', quantity: 1 })
        alert('Added to Cart! 🛒')
    }

    const handleRemove = async (id) => {
        await fetch(`/api/cart/${id}`, { method: 'DELETE' })
        setCart(cart.filter(item => item.id !== id))
    }

    const handleClearCart = async () => {
        await fetch('/api/cart', { method: 'DELETE' })
        setCart([])
    }

    return (
        <div className="container">
            <h1>🛒 Shopping Cart</h1>
            <div className="add-to-cart-section">
                <h2>Add to Cart</h2>
                <form onSubmit={handleAddToCart}>
                    <select value={formData.product} onChange={e => setFormData({ ...formData, product: e.target.value })} required>
                        <option value="">Select Product</option>
                        {Object.entries(products).map(([name, price]) => <option key={name} value={name}>{name} - ${price.toFixed(2)}</option>)}
                    </select>
                    <input type="number" placeholder="Quantity" min="1" value={formData.quantity} onChange={e => setFormData({ ...formData, quantity: parseInt(e.target.value) || 1 })} required />
                    <div className="price-display"><span>Price: ${unitPrice.toFixed(2)}</span><span> × {formData.quantity} = </span><strong>${totalPrice.toFixed(2)}</strong></div>
                    <button type="submit">Add to Cart</button>
                </form>
            </div>
            <div className="cart-section">
                <div className="cart-header"><h2>🛍️ Your Cart</h2><button onClick={handleClearCart} className="clear-btn">Clear Cart</button></div>
                <table><thead><tr><th>Product</th><th>Price</th><th>Qty</th><th>Total</th><th>Action</th></tr></thead>
                    <tbody>{cart.map(item => <tr key={item.id}><td>{item.product}</td><td>${item.price.toFixed(2)}</td><td>{item.quantity}</td><td>${item.total.toFixed(2)}</td><td><button className="remove-btn" onClick={() => handleRemove(item.id)}>Remove</button></td></tr>)}</tbody>
                </table>
                <div className="cart-total"><span>Grand Total:</span><span>${grandTotal.toFixed(2)}</span></div>
            </div>
        </div>
    )
}
export default App
