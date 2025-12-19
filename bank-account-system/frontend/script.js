const form = document.getElementById("transactionForm");
const table = document.getElementById("transactionsTable");

fetch("/api/transactions").then(res => res.json()).then(data => data.forEach(addRow));

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const transaction = {
        accountHolder: document.getElementById("accountHolder").value,
        accountNumber: document.getElementById("accountNumber").value,
        transactionType: document.getElementById("transactionType").value,
        amount: parseFloat(document.getElementById("amount").value)
    };
    const res = await fetch("/api/transactions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(transaction) });
    const saved = await res.json();
    addRow(saved);
    form.reset();
    alert(`${transaction.transactionType} Successful! 🏦`);
});

function addRow(t) {
    const type = t.transactionType || t.transaction_type;
    const typeClass = type === 'Deposit' ? 'type-deposit' : 'type-withdraw';
    const amountClass = type === 'Deposit' ? 'deposit' : 'withdraw';
    const amountSign = type === 'Deposit' ? '+' : '-';
    const row = document.createElement("tr");
    row.innerHTML = `
    <td>${t.id}</td>
    <td>${t.accountHolder || t.account_holder}</td>
    <td>${t.accountNumber || t.account_number}</td>
    <td><span class="type-badge ${typeClass}">${type}</span></td>
    <td class="${amountClass}">${amountSign}$${parseFloat(t.amount).toFixed(2)}</td>
  `;
    table.insertBefore(row, table.firstChild);
}
