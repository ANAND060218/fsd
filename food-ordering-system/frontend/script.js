const form = document.getElementById("orderForm");
const table = document.getElementById("ordersTable");
const foodSelect = document.getElementById("foodItem");
const quantityInput = document.getElementById("quantity");
let menu = {};
let grandTotal = 0;

// Load menu
fetch("/api/menu").then(res => res.json()).then(data => {
    menu = data;
    Object.entries(data).forEach(([item, price]) => {
        const option = document.createElement("option");
        option.value = item;
        option.textContent = `${item} - $${price.toFixed(2)}`;
        foodSelect.appendChild(option);
    });
});

// Load orders
fetch("/api/orders").then(res => res.json()).then(data => {
    data.forEach(addRow);
    updateGrandTotal();
});

foodSelect.addEventListener("change", updatePrice);
quantityInput.addEventListener("input", updatePrice);

function updatePrice() {
    const item = foodSelect.value;
    const qty = parseInt(quantityInput.value) || 1;
    const price = menu[item] || 0;
    document.getElementById("unitPrice").textContent = price.toFixed(2);
    document.getElementById("qtyDisplay").textContent = qty;
    document.getElementById("totalPrice").textContent = (price * qty).toFixed(2);
}

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const order = {
        customerName: document.getElementById("customerName").value,
        foodItem: foodSelect.value,
        quantity: parseInt(quantityInput.value)
    };
    const res = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(order) });
    const saved = await res.json();
    addRow(saved);
    updateGrandTotal();
    form.reset();
    updatePrice();
    alert("Order Placed! 🍔");
});

function addRow(o) {
    const total = o.total;
    grandTotal += total;
    const row = document.createElement("tr");
    row.innerHTML = `<td>${o.id}</td><td>${o.customerName || o.customer_name}</td><td>${o.foodItem || o.food_item}</td><td>${o.quantity}</td><td>$${o.price.toFixed(2)}</td><td><strong>$${total.toFixed(2)}</strong></td>`;
    table.insertBefore(row, table.firstChild);
}

function updateGrandTotal() {
    grandTotal = 0;
    document.querySelectorAll("#ordersTable tr").forEach(row => {
        const totalCell = row.cells[5];
        if (totalCell) grandTotal += parseFloat(totalCell.textContent.replace('$', ''));
    });
    document.getElementById("grandTotal").textContent = grandTotal.toFixed(2);
}
