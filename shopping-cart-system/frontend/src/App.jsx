import { useState, useEffect } from 'react'

function App() {
    const [products, setProducts] = useState([])
    const [cart, setCart] = useState({ items: [], grandTotal: 0 })
    const [selectedProduct, setSelectedProduct] = useState(null)
    const [quantity, setQuantity] = useState(1)
    const [search, setSearch] = useState('')

    useEffect(() => { fetchProducts(); fetchCart() }, [search])

    const fetchProducts = async () => {
        const params = search ? `?search=${search}` : ''
        const res = await fetch(`/api/products${params}`)
        setProducts(await res.json())
    }

    const fetchCart = async () => {
        const res = await fetch('/api/cart')
        setCart(await res.json())
    }

    const addToCart = async () => {
        if (!selectedProduct) return
        await fetch('/api/cart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId: selectedProduct.id, productName: selectedProduct.name, price: selectedProduct.price, quantity })
        })
        fetchCart()
        setSelectedProduct(null)
        setQuantity(1)
    }

    const updateQuantity = async (item, newQty) => {
        if (newQty < 1) return
        await fetch(`/api/cart/${item.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ quantity: newQty, price: item.price })
        })
        fetchCart()
    }

    const removeFromCart = async (id) => {
        await fetch(`/api/cart/${id}`, { method: 'DELETE' })
        fetchCart()
    }

    const clearCart = async () => {
        if (!confirm('Clear entire cart?')) return
        await fetch('/api/cart', { method: 'DELETE' })
        fetchCart()
    }

    return (
        <div className="container">
            <h1>🛒 Shopping Cart</h1>

            <div className="add-section">
                <h2>Add to Cart</h2>
                <input type="text" placeholder="🔍 Search products..." value={search} onChange={e => setSearch(e.target.value)} />
                <select value={selectedProduct?.id || ''} onChange={e => setSelectedProduct(products.find(p => p.id === parseInt(e.target.value)))}>
                    <option value="">Select Product</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.name} - ${p.price.toFixed(2)}</option>)}
                </select>
                <input type="number" min="1" value={quantity} onChange={e => setQuantity(parseInt(e.target.value) || 1)} />
                <div className="price-preview">
                    {selectedProduct && <span>Total: ${(selectedProduct.price * quantity).toFixed(2)}</span>}
                </div>
                <button onClick={addToCart}>Add to Cart</button>
            </div>

            <div className="cart-section">
                <div className="cart-header">
                    <h2>🛍️ Your Cart ({cart.items.length} items)</h2>
                    {cart.items.length > 0 && <button onClick={clearCart} className="clear-btn">Clear All</button>}
                </div>
                <table>
                    <thead><tr><th>Product</th><th>Price</th><th>Qty</th><th>Total</th><th>Actions</th></tr></thead>
                    <tbody>
                        {cart.items.map(item => (
                            <tr key={item.id}>
                                <td>{item.product_name}</td>
                                <td>${item.price.toFixed(2)}</td>
                                <td>
                                    <button onClick={() => updateQuantity(item, item.quantity - 1)} className="qty-btn">-</button>
                                    <span className="qty-display">{item.quantity}</span>
                                    <button onClick={() => updateQuantity(item, item.quantity + 1)} className="qty-btn">+</button>
                                </td>
                                <td className="total">${item.total.toFixed(2)}</td>
                                <td><button onClick={() => removeFromCart(item.id)} className="delete-btn">🗑️</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div className="grand-total">
                    <span>Grand Total:</span>
                    <span className="total-amount">${cart.grandTotal.toFixed(2)}</span>
                </div>
            </div>
        </div>
    )
}
export default App
