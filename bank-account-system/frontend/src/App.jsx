import { useState, useEffect } from 'react'

function App() {
    const [transactions, setTransactions] = useState([])
    const [formData, setFormData] = useState({ accountHolder: '', accountNumber: '', transactionType: '', amount: '' })
    const [filters, setFilters] = useState({ search: '', type: '' })
    const [balance, setBalance] = useState(null)
    const [error, setError] = useState('')

    useEffect(() => { fetchTransactions() }, [filters])

    const fetchTransactions = async () => {
        const params = new URLSearchParams()
        if (filters.search) params.append('search', filters.search)
        if (filters.type) params.append('type', filters.type)
        const res = await fetch(`/api/transactions?${params}`)
        setTransactions(await res.json())
    }

    const checkBalance = async (accNum) => {
        if (!accNum) { setBalance(null); return }
        const res = await fetch(`/api/balance/${accNum}`)
        setBalance(await res.json())
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        const res = await fetch('/api/transactions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...formData, amount: parseFloat(formData.amount) })
        })
        const data = await res.json()
        if (!res.ok) { setError(data.error); return }
        setTransactions([data, ...transactions])
        checkBalance(formData.accountNumber)
        setFormData({ ...formData, amount: '' })
    }

    const handleDelete = async (id) => {
        if (!confirm('Delete this transaction?')) return
        await fetch(`/api/transactions/${id}`, { method: 'DELETE' })
        fetchTransactions()
        if (balance) checkBalance(balance.accountNumber)
    }

    return (
        <div className="container">
            <h1>🏦 Bank Portal</h1>

            {balance && (
                <div className="balance-card">
                    <h3>{balance.accountHolder}</h3>
                    <p>Account: {balance.accountNumber}</p>
                    <div className="balance-amount">${balance.balance.toFixed(2)}</div>
                    <span>{balance.transactionCount} transactions</span>
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <input type="text" placeholder="Account Holder" value={formData.accountHolder} onChange={e => setFormData({ ...formData, accountHolder: e.target.value })} required />
                <input type="text" placeholder="Account Number" value={formData.accountNumber} onChange={e => { setFormData({ ...formData, accountNumber: e.target.value }); checkBalance(e.target.value) }} required />
                <select value={formData.transactionType} onChange={e => setFormData({ ...formData, transactionType: e.target.value })} required>
                    <option value="">Transaction Type</option>
                    <option value="Deposit">Deposit</option>
                    <option value="Withdraw">Withdraw</option>
                </select>
                <input type="number" placeholder="Amount" step="0.01" min="0.01" value={formData.amount} onChange={e => setFormData({ ...formData, amount: e.target.value })} required />
                <button type="submit">Submit Transaction</button>
            </form>
            {error && <div className="error-msg">{error}</div>}

            <div className="filters">
                <input type="text" placeholder="🔍 Search..." value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} />
                <select value={filters.type} onChange={e => setFilters({ ...filters, type: e.target.value })}>
                    <option value="">All Types</option>
                    <option value="Deposit">Deposit</option>
                    <option value="Withdraw">Withdraw</option>
                </select>
            </div>

            <h2>📋 Transactions ({transactions.length})</h2>
            <table>
                <thead><tr><th>ID</th><th>Holder</th><th>Account</th><th>Type</th><th>Amount</th><th>Actions</th></tr></thead>
                <tbody>
                    {transactions.map(t => (
                        <tr key={t.id}>
                            <td>{t.id}</td>
                            <td>{t.account_holder}</td>
                            <td>{t.account_number}</td>
                            <td><span className={`type-${t.transaction_type.toLowerCase()}`}>{t.transaction_type}</span></td>
                            <td className={t.transaction_type === 'Deposit' ? 'deposit' : 'withdraw'}>{t.transaction_type === 'Deposit' ? '+' : '-'}${t.amount.toFixed(2)}</td>
                            <td><button onClick={() => handleDelete(t.id)} className="delete-btn">🗑️</button></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
export default App
