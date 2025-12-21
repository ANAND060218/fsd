import { useState, useEffect } from 'react'
function App() {
    const [products, setProducts] = useState([])
    const [formData, setFormData] = useState({ name: '', price: '', category: '' })
    useEffect(() => { fetch('/api/products').then(res => res.json()).then(setProducts) }, [])
    const handleSubmit = async (e) => {
        e.preventDefault()
        const res = await fetch('/api/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...formData, price: parseFloat(formData.price) }) })
        setProducts([await res.json(), ...products])
        setFormData({ name: '', price: '', category: '' })
    }
    const categories = ['Electronics', 'Clothing', 'Food', 'Books', 'Home', 'Sports']
    return (
        <div className="container">
            <h1>📦 Product Manager</h1>
            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Product Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                <input type="number" placeholder="Price ($)" step="0.01" min="0" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} required />
                <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} required>
                    <option value="">Select Category</option>
                    {categories.map(c => <option key={c} value={c}>{c === 'Home' ? 'Home & Garden' : c}</option>)}
                </select>
                <button type="submit">Add Product</button>
            </form>
            <h2>📋 Product List</h2>
            <div className="products-grid">
                {products.map(p => (
                    <div key={p.id} className="product-card">
                        <div className="category-badge">{p.category}</div>
                        <div className="name">{p.name}</div>
                        <div className="price">${parseFloat(p.price).toFixed(2)}</div>
                    </div>
                ))}
            </div>
        </div>
    )
}
export default App
