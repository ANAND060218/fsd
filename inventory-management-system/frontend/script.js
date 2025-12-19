const form = document.getElementById("inventoryForm");
const table = document.getElementById("inventoryTable");

fetch("/api/inventory").then(res => res.json()).then(data => data.forEach(addRow));

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const item = {
        itemName: document.getElementById("itemName").value,
        quantity: parseInt(document.getElementById("quantity").value),
        category: document.getElementById("category").value,
        addedDate: document.getElementById("addedDate").value
    };
    const res = await fetch("/api/inventory", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(item) });
    const saved = await res.json();
    addRow(saved);
    form.reset();
});

function addRow(i) {
    const qty = i.quantity;
    const qtyClass = qty < 10 ? 'qty-low' : 'qty-ok';
    const row = document.createElement("tr");
    row.innerHTML = `<td>${i.id}</td><td>${i.itemName || i.item_name}</td><td class="${qtyClass}">${qty}</td><td>${i.category}</td><td>${i.addedDate || i.added_date}</td>`;
    table.appendChild(row);
}
