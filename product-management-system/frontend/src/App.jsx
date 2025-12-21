import { useState, useEffect } from 'react'
import './App.css'

function App() {
    const [products, setProducts] = useState([])
    const [stats, setStats] = useState({ total: 0, totalValue: 0, outOfStock: 0 })
    const [formData, setFormData] = useState({ name: '', price: '', category: '', stock: '', description: '' })
    const [editingId, setEditingId] = useState(null)
    const [filters, setFilters] = useState({ search: '', category: '', inStock: false })

    useEffect(() => { fetchProducts(); fetchStats() }, [filters])

    const fetchProducts = async () => {
        const params = new URLSearchParams()
        if (filters.search) params.append('search', filters.search)
        if (filters.category) params.append('category', filters.category)
        if (filters.inStock) params.append('inStock', 'true')
        const res = await fetch(`/api/products?${params}`)
        setProducts(await res.json())
    }

    const fetchStats = async () => {
        const res = await fetch('/api/products/stats')
        setStats(await res.json())
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const url = editingId ? `/api/products/${editingId}` : '/api/products'
        const method = editingId ? 'PUT' : 'POST'
        const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...formData, price: parseFloat(formData.price), stock: parseInt(formData.stock) || 0 }) })
        if (res.ok) { fetchProducts(); fetchStats(); resetForm() }
    }

    const handleEdit = (p) => {
        setEditingId(p.id)
        setFormData({ name: p.name, price: p.price, category: p.category, stock: p.stock, description: p.description || '' })
    }

    const handleDelete = async (id) => {
        if (!confirm('Delete this product?')) return
        await fetch(`/api/products/${id}`, { method: 'DELETE' })
        fetchProducts(); fetchStats()
    }

    const toggleStatus = async (id, currentStatus) => {
        const newStatus = currentStatus === 'Active' ? 'Inactive' : 'Active'
        await fetch(`/api/products/${id}/status`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: newStatus }) })
        fetchProducts()
    }

    const resetForm = () => { setFormData({ name: '', price: '', category: '', stock: '', description: '' }); setEditingId(null) }

    const categories = ['Electronics', 'Clothing', 'Food', 'Books', 'Home', 'Sports', 'Other']

    return (
        <div className="container">
            <h1>📦 Product Management</h1>

            <div className="stats-bar">
                <div className="stat">📊 Total: {stats.total}</div>
                <div className="stat">💰 Value: ${(stats.totalValue || 0).toFixed(2)}</div>
                <div className="stat out-of-stock">⚠️ Out of Stock: {stats.outOfStock}</div>
            </div>

            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Product Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                <input type="number" step="0.01" placeholder="Price" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} required />
                <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} required>
                    <option value="">Select Category</option>
                    {categories.map(c => <option key={c}>{c}</option>)}
                </select>
                <input type="number" placeholder="Stock Quantity" min="0" value={formData.stock} onChange={e => setFormData({ ...formData, stock: e.target.value })} />
                <textarea placeholder="Description (optional)" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                <div className="btn-group">
                    <button type="submit">{editingId ? 'Update' : 'Add Product'}</button>
                    {editingId && <button type="button" onClick={resetForm} className="cancel-btn">Cancel</button>}
                </div>
            </form>

            <div className="filters">
                <input type="text" placeholder="🔍 Search products..." value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
                <select value={filters.category} onChange={e => setFilters({ ...filters, category: e.target.value })}>
                    <option value="">All Categories</option>
                    {categories.map(c => <option key={c}>{c}</option>)}
                </select>
                <label className="checkbox-label">
                    <input type="checkbox" checked={filters.inStock} onChange={e => setFilters({ ...filters, inStock: e.target.checked })} /> In Stock Only
                </label>
            </div>

            <h2>📋 Products ({products.length})</h2>
            <div className="products-grid">
                {products.map(p => (
                    <div key={p.id} className={`product-card ${p.status === 'Inactive' ? 'inactive' : ''} ${p.stock === 0 ? 'out-of-stock' : ''}`}>
                        <div className="product-header">
                            <h3>{p.name}</h3>
                            <span className={`status-badge ${p.status?.toLowerCase()}`} onClick={() => toggleStatus(p.id, p.status)}>{p.status}</span>
                        </div>
                        <p className="price">${parseFloat(p.price).toFixed(2)}</p>
                        <p className="category">{p.category}</p>
                        <p className="stock">{p.stock > 0 ? `${p.stock} in stock` : '❌ Out of stock'}</p>
                        {p.description && <p className="description">{p.description}</p>}
                        <div className="card-actions">
                            <button onClick={() => handleEdit(p)} className="edit-btn">✏️ Edit</button>
                            <button onClick={() => handleDelete(p.id)} className="delete-btn">🗑️ Delete</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
export default App
