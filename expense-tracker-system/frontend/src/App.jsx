import { useState, useEffect } from 'react'

function App() {
    const [expenses, setExpenses] = useState([])
    const [formData, setFormData] = useState({ expenseName: '', amount: '', expenseType: '', date: '' })

    useEffect(() => { fetchExpenses() }, [])

    const fetchExpenses = async () => {
        try {
            const res = await fetch('/api/expenses')
            setExpenses(await res.json())
        } catch (err) { console.error(err) }
    }

    const totalExpenses = expenses.reduce((sum, e) => sum + parseFloat(e.amount), 0)

    const handleSubmit = async (e) => {
        e.preventDefault()
        const res = await fetch('/api/expenses', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...formData, amount: parseFloat(formData.amount) })
        })
        const saved = await res.json()
        setExpenses([saved, ...expenses])
        setFormData({ expenseName: '', amount: '', expenseType: '', date: '' })
    }

    const types = ['Food', 'Transport', 'Shopping', 'Entertainment', 'Bills', 'Healthcare', 'Other']

    return (
        <div className="container">
            <h1>💰 Expense Tracker</h1>
            <div className="stats"><div className="stat-card"><span>Total Expenses</span><strong>${totalExpenses.toFixed(2)}</strong></div></div>
            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Expense Name" value={formData.expenseName} onChange={e => setFormData({ ...formData, expenseName: e.target.value })} required />
                <input type="number" placeholder="Amount ($)" step="0.01" min="0" value={formData.amount} onChange={e => setFormData({ ...formData, amount: e.target.value })} required />
                <select value={formData.expenseType} onChange={e => setFormData({ ...formData, expenseType: e.target.value })} required>
                    <option value="">Select Type</option>
                    {types.map(t => <option key={t}>{t}</option>)}
                </select>
                <input type="date" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} required />
                <button type="submit">Add Expense</button>
            </form>
            <h2>📋 Expenses List</h2>
            <table>
                <thead><tr><th>Date</th><th>Name</th><th>Type</th><th>Amount</th></tr></thead>
                <tbody>
                    {expenses.map(e => (
                        <tr key={e.id}><td>{e.date}</td><td>{e.expenseName || e.expense_name}</td><td><span className="type-badge">{e.expenseType || e.expense_type}</span></td><td className="amount">${parseFloat(e.amount).toFixed(2)}</td></tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
export default App
