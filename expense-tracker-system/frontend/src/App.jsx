import { useState, useEffect } from 'react'

function App() {
    const [expenses, setExpenses] = useState([])
    const [formData, setFormData] = useState({ expenseName: '', amount: '', expenseType: '', date: '' })
    const [editingId, setEditingId] = useState(null)
    const [filters, setFilters] = useState({ type: '', startDate: '', endDate: '', search: '' })

    useEffect(() => { fetchExpenses() }, [filters])

    const fetchExpenses = async () => {
        const params = new URLSearchParams()
        if (filters.type) params.append('type', filters.type)
        if (filters.startDate) params.append('startDate', filters.startDate)
        if (filters.endDate) params.append('endDate', filters.endDate)
        if (filters.search) params.append('search', filters.search)
        const res = await fetch(`/api/expenses?${params}`)
        setExpenses(await res.json())
    }

    const totalExpenses = expenses.reduce((sum, e) => sum + parseFloat(e.amount), 0)

    const handleSubmit = async (e) => {
        e.preventDefault()
        const url = editingId ? `/api/expenses/${editingId}` : '/api/expenses'
        const method = editingId ? 'PUT' : 'POST'
        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...formData, amount: parseFloat(formData.amount) })
        })
        const saved = await res.json()
        if (editingId) {
            setExpenses(expenses.map(exp => exp.id === editingId ? saved : exp))
        } else {
            setExpenses([saved, ...expenses])
        }
        resetForm()
    }

    const handleEdit = (exp) => {
        setEditingId(exp.id)
        setFormData({ expenseName: exp.expense_name || exp.expenseName, amount: exp.amount, expenseType: exp.expense_type || exp.expenseType, date: exp.date })
    }

    const handleDelete = async (id) => {
        if (!confirm('Delete this expense?')) return
        await fetch(`/api/expenses/${id}`, { method: 'DELETE' })
        setExpenses(expenses.filter(e => e.id !== id))
    }

    const resetForm = () => { setFormData({ expenseName: '', amount: '', expenseType: '', date: '' }); setEditingId(null) }

    const types = ['Food', 'Transport', 'Shopping', 'Entertainment', 'Bills', 'Healthcare', 'Other']

    return (
        <div className="container">
            <h1>💰 Expense Tracker</h1>
            <div className="stats"><div className="stat-card"><span>Total Expenses</span><strong>${totalExpenses.toFixed(2)}</strong></div><div className="stat-card"><span>Count</span><strong>{expenses.length}</strong></div></div>

            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Expense Name" value={formData.expenseName} onChange={e => setFormData({ ...formData, expenseName: e.target.value })} required />
                <input type="number" placeholder="Amount ($)" step="0.01" min="0" value={formData.amount} onChange={e => setFormData({ ...formData, amount: e.target.value })} required />
                <select value={formData.expenseType} onChange={e => setFormData({ ...formData, expenseType: e.target.value })} required>
                    <option value="">Select Type</option>
                    {types.map(t => <option key={t}>{t}</option>)}
                </select>
                <input type="date" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} required />
                <div className="btn-group">
                    <button type="submit">{editingId ? 'Update' : 'Add Expense'}</button>
                    {editingId && <button type="button" onClick={resetForm} className="cancel-btn">Cancel</button>}
                </div>
            </form>

            <div className="filters">
                <input type="text" placeholder="🔍 Search..." value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
                <select value={filters.type} onChange={e => setFilters({ ...filters, type: e.target.value })}>
                    <option value="">All Types</option>
                    {types.map(t => <option key={t}>{t}</option>)}
                </select>
                <input type="date" value={filters.startDate} onChange={e => setFilters({ ...filters, startDate: e.target.value })} />
                <input type="date" value={filters.endDate} onChange={e => setFilters({ ...filters, endDate: e.target.value })} />
            </div>

            <h2>📋 Expenses ({expenses.length})</h2>
            <table>
                <thead><tr><th>Date</th><th>Name</th><th>Type</th><th>Amount</th><th>Actions</th></tr></thead>
                <tbody>
                    {expenses.map(e => (
                        <tr key={e.id}>
                            <td>{e.date}</td>
                            <td>{e.expense_name || e.expenseName}</td>
                            <td><span className="type-badge">{e.expense_type || e.expenseType}</span></td>
                            <td className="amount">${parseFloat(e.amount).toFixed(2)}</td>
                            <td>
                                <button onClick={() => handleEdit(e)} className="edit-btn">✏️</button>
                                <button onClick={() => handleDelete(e.id)} className="delete-btn">🗑️</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
export default App
