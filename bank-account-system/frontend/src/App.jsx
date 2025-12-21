import { useState, useEffect } from 'react'
import TransactionForm from './components/TransactionForm'
import TransactionTable from './components/TransactionTable'

function App() {
    const [transactions, setTransactions] = useState([])

    useEffect(() => {
        fetchTransactions()
    }, [])

    const fetchTransactions = async () => {
        try {
            const response = await fetch('/api/transactions')
            const data = await response.json()
            setTransactions(data)
        } catch (error) {
            console.error('Error fetching transactions:', error)
        }
    }

    const addTransaction = async (transaction) => {
        try {
            const response = await fetch('/api/transactions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(transaction)
            })
            const saved = await response.json()
            setTransactions([saved, ...transactions])
            alert(`${transaction.transactionType} Successful! 🏦`)
        } catch (error) {
            console.error('Error adding transaction:', error)
        }
    }

    return (
        <div className="container">
            <h1>🏦 Bank Portal</h1>
            <TransactionForm onAddTransaction={addTransaction} />
            <h2>📋 Transaction History</h2>
            <TransactionTable transactions={transactions} />
        </div>
    )
}

export default App
