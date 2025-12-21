import { useState, useEffect } from 'react'

function App() {
    const [items, setItems] = useState([])
    const [formData, setFormData] = useState({ itemName: '', quantity: '', category: '', minStock: 10 })
    const [editingId, setEditingId] = useState(null)
    const [filters, setFilters] = useState({ search: '', category: '', lowStock: false })

    useEffect(() => { fetchItems() }, [filters])

    const fetchItems = async () => {
        const params = new URLSearchParams()
        if (filters.search) params.append('search', filters.search)
        if (filters.category) params.append('category', filters.category)
        if (filters.lowStock) params.append('lowStock', 'true')
        const res = await fetch(`/api/inventory?${params}`)
        setItems(await res.json())
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const url = editingId ? `/api/inventory/${editingId}` : '/api/inventory'
        const method = editingId ? 'PUT' : 'POST'
        const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...formData, quantity: parseInt(formData.quantity), minStock: parseInt(formData.minStock) }) })
        const data = await res.json()
        if (editingId) setItems(items.map(i => i.id === editingId ? data : i))
        else setItems([data, ...items])
        resetForm()
    }

    const handleEdit = (item) => {
        setEditingId(item.id)
        setFormData({ itemName: item.item_name, quantity: item.quantity, category: item.category, minStock: item.min_stock || 10 })
    }

    const handleDelete = async (id) => {
        if (!confirm('Delete this item?')) return
        await fetch(`/api/inventory/${id}`, { method: 'DELETE' })
        setItems(items.filter(i => i.id !== id))
    }

    const adjustStock = async (id, adj) => {
        await fetch(`/api/inventory/${id}/stock`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ adjustment: adj }) })
        fetchItems()
    }

    const resetForm = () => { setFormData({ itemName: '', quantity: '', category: '', minStock: 10 }); setEditingId(null) }

    const categories = ['Electronics', 'Clothing', 'Food', 'Tools', 'Office', 'Other']
    const lowStockCount = items.filter(i => i.isLowStock).length

    return (
        <div className="container">
            <h1>📦 Inventory Manager</h1>

            {lowStockCount > 0 && <div className="alert">⚠️ {lowStockCount} items are low on stock!</div>}

            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Item Name" value={formData.itemName} onChange={e => setFormData({ ...formData, itemName: e.target.value })} required />
                <input type="number" placeholder="Quantity" min="0" value={formData.quantity} onChange={e => setFormData({ ...formData, quantity: e.target.value })} required />
                <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} required>
                    <option value="">Category</option>
                    {categories.map(c => <option key={c}>{c}</option>)}
                </select>
                <input type="number" placeholder="Min Stock" min="1" value={formData.minStock} onChange={e => setFormData({ ...formData, minStock: e.target.value })} />
                <div className="btn-group">
                    <button type="submit">{editingId ? 'Update' : 'Add Item'}</button>
                    {editingId && <button type="button" onClick={resetForm} className="cancel-btn">Cancel</button>}
                </div>
            </form>

            <div className="filters">
                <input type="text" placeholder="🔍 Search..." value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
                <select value={filters.category} onChange={e => setFilters({ ...filters, category: e.target.value })}>
                    <option value="">All Categories</option>
                    {categories.map(c => <option key={c}>{c}</option>)}
                </select>
                <label className="checkbox-label">
                    <input type="checkbox" checked={filters.lowStock} onChange={e => setFilters({ ...filters, lowStock: e.target.checked })} /> Low Stock Only
                </label>
            </div>

            <h2>📋 Items ({items.length})</h2>
            <table>
                <thead><tr><th>Item</th><th>Category</th><th>Qty</th><th>Min</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                    {items.map(i => (
                        <tr key={i.id} className={i.isLowStock ? 'low-stock' : ''}>
                            <td>{i.item_name}</td>
                            <td>{i.category}</td>
                            <td>
                                <button onClick={() => adjustStock(i.id, -1)} className="qty-btn">-</button>
                                <span className="qty">{i.quantity}</span>
                                <button onClick={() => adjustStock(i.id, 1)} className="qty-btn">+</button>
                            </td>
                            <td>{i.min_stock || 10}</td>
                            <td>{i.isLowStock ? <span className="low">⚠️ Low</span> : <span className="ok">✅ OK</span>}</td>
                            <td>
                                <button onClick={() => handleEdit(i)} className="edit-btn">✏️</button>
                                <button onClick={() => handleDelete(i.id)} className="delete-btn">🗑️</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
export default App
