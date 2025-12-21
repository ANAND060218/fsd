function TransactionTable({ transactions }) {
    return (
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Account Holder</th>
                    <th>Account #</th>
                    <th>Type</th>
                    <th>Amount</th>
                </tr>
            </thead>
            <tbody>
                {transactions.map((t) => {
                    const type = t.transactionType || t.transaction_type
                    const typeClass = type === 'Deposit' ? 'type-deposit' : 'type-withdraw'
                    const amountClass = type === 'Deposit' ? 'deposit' : 'withdraw'
                    const amountSign = type === 'Deposit' ? '+' : '-'
                    return (
                        <tr key={t.id}>
                            <td>{t.id}</td>
                            <td>{t.accountHolder || t.account_holder}</td>
                            <td>{t.accountNumber || t.account_number}</td>
                            <td><span className={`type-badge ${typeClass}`}>{type}</span></td>
                            <td className={amountClass}>{amountSign}${parseFloat(t.amount).toFixed(2)}</td>
                        </tr>
                    )
                })}
            </tbody>
        </table>
    )
}

export default TransactionTable
