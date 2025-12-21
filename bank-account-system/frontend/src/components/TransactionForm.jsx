import { useState } from 'react'

function TransactionForm({ onAddTransaction }) {
    const [accountHolder, setAccountHolder] = useState('')
    const [accountNumber, setAccountNumber] = useState('')
    const [transactionType, setTransactionType] = useState('')
    const [amount, setAmount] = useState('')

    const handleSubmit = (e) => {
        e.preventDefault()
        if (!accountHolder || !accountNumber || !transactionType || !amount) {
            alert('Please fill all fields')
            return
        }
        onAddTransaction({
            accountHolder,
            accountNumber,
            transactionType,
            amount: parseFloat(amount)
        })
        setAccountHolder('')
        setAccountNumber('')
        setTransactionType('')
        setAmount('')
    }

    return (
        <form onSubmit={handleSubmit}>
            <input
                type="text"
                placeholder="Account Holder Name"
                value={accountHolder}
                onChange={(e) => setAccountHolder(e.target.value)}
                required
            />
            <input
                type="text"
                placeholder="Account Number"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                required
            />
            <select value={transactionType} onChange={(e) => setTransactionType(e.target.value)} required>
                <option value="">Select Transaction Type</option>
                <option value="Deposit">💵 Deposit</option>
                <option value="Withdraw">💳 Withdraw</option>
            </select>
            <input
                type="number"
                placeholder="Amount ($)"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
            />
            <button type="submit">Process Transaction</button>
        </form>
    )
}

export default TransactionForm
