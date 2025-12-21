import { useState, useEffect } from 'react'

function App() {
    const [items, setItems] = useState([])
    const [formData, setFormData] = useState({ itemName: '', quantity: '', category: '', addedDate: '' })

    useEffect(() => { fetch('/api/inventory').then(res => res.json()).then(setItems) }, [])

    const handleSubmit = async (e) => {
        e.preventDefault()
        const res = await fetch('/api/inventory', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...formData, quantity: parseInt(formData.quantity) }) })
        const saved = await res.json()
        setItems([...items, saved])
        setFormData({ itemName: '', quantity: '', category: '', addedDate: '' })
    }

    const categories = ['Electronics', 'Furniture', 'Stationery', 'Tools', 'Supplies', 'Equipment']

    return (
        <div className="container">
            <h1>📦 Inventory Manager</h1>
            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Item Name" value={formData.itemName} onChange={e => setFormData({ ...formData, itemName: e.target.value })} required />
                <input type="number" placeholder="Quantity" min="1" value={formData.quantity} onChange={e => setFormData({ ...formData, quantity: e.target.value })} required />
                <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} required>
                    <option value="">Select Category</option>
                    {categories.map(c => <option key={c}>{c}</option>)}
                </select>
                <input type="date" value={formData.addedDate} onChange={e => setFormData({ ...formData, addedDate: e.target.value })} required />
                <button type="submit">Add Item</button>
            </form>
            <h2>📋 Inventory List</h2>
            <table>
                <thead><tr><th>ID</th><th>Item</th><th>Qty</th><th>Category</th><th>Added Date</th></tr></thead>
                <tbody>
                    {items.map(i => (
                        <tr key={i.id}><td>{i.id}</td><td>{i.itemName || i.item_name}</td><td className={i.quantity < 10 ? 'qty-low' : 'qty-ok'}>{i.quantity}</td><td>{i.category}</td><td>{i.addedDate || i.added_date}</td></tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
export default App
