const form = document.getElementById("expenseForm");
const table = document.getElementById("expensesTable");
let totalExpenses = 0;

fetch("/api/expenses").then(res => res.json()).then(data => {
    data.forEach(addRow);
    updateTotal();
});

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const expense = {
        expenseName: document.getElementById("expenseName").value,
        amount: parseFloat(document.getElementById("amount").value),
        expenseType: document.getElementById("expenseType").value,
        date: document.getElementById("date").value
    };
    const res = await fetch("/api/expenses", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(expense) });
    const saved = await res.json();
    addRow(saved);
    updateTotal();
    form.reset();
});

function addRow(e) {
    totalExpenses += parseFloat(e.amount);
    const row = document.createElement("tr");
    row.innerHTML = `<td>${e.date}</td><td>${e.expenseName || e.expense_name}</td><td><span class="type-badge">${e.expenseType || e.expense_type}</span></td><td class="amount">$${parseFloat(e.amount).toFixed(2)}</td>`;
    table.insertBefore(row, table.firstChild);
}

function updateTotal() {
    document.getElementById("totalExpenses").textContent = `$${totalExpenses.toFixed(2)}`;
}
