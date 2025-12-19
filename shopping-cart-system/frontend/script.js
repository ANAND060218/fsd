const form = document.getElementById("addToCartForm");
const productSelect = document.getElementById("productSelect");
const quantityInput = document.getElementById("quantity");
const unitPriceEl = document.getElementById("unitPrice");
const qtyDisplayEl = document.getElementById("qtyDisplay");
const totalPriceEl = document.getElementById("totalPrice");
const cartTable = document.getElementById("cartTable");
const grandTotalEl = document.getElementById("grandTotal");
const clearCartBtn = document.getElementById("clearCartBtn");

let products = [];
let cartTotal = 0;

// Load products
fetch("/api/products")
    .then(res => res.json())
    .then(data => {
        products = data;
        data.forEach(product => {
            const option = document.createElement("option");
            option.value = product.id;
            option.textContent = `${product.name} - $${product.price.toFixed(2)}`;
            option.dataset.price = product.price;
            option.dataset.name = product.name;
            productSelect.appendChild(option);
        });
    });

// Load cart
fetch("/api/cart")
    .then(res => res.json())
    .then(data => {
        if (data.length === 0) {
            showEmptyCart();
        } else {
            data.forEach(item => addCartRow(item));
            updateGrandTotal();
        }
    });

// Update price display on product selection
productSelect.addEventListener("change", updatePriceDisplay);
quantityInput.addEventListener("input", updatePriceDisplay);

function updatePriceDisplay() {
    const selectedOption = productSelect.options[productSelect.selectedIndex];
    const price = parseFloat(selectedOption.dataset.price) || 0;
    const qty = parseInt(quantityInput.value) || 1;

    unitPriceEl.textContent = `$${price.toFixed(2)}`;
    qtyDisplayEl.textContent = qty;
    totalPriceEl.textContent = `$${(price * qty).toFixed(2)}`;
}

// Add to cart
form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const selectedOption = productSelect.options[productSelect.selectedIndex];
    const cartItem = {
        productId: parseInt(productSelect.value),
        productName: selectedOption.dataset.name,
        price: parseFloat(selectedOption.dataset.price),
        quantity: parseInt(quantityInput.value)
    };

    const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cartItem)
    });

    const saved = await res.json();

    // Remove empty cart message if present
    const emptyMsg = cartTable.querySelector(".empty-cart");
    if (emptyMsg) emptyMsg.closest("tr").remove();

    addCartRow(saved);
    updateGrandTotal();
    form.reset();
    updatePriceDisplay();
});

// Clear cart
clearCartBtn.addEventListener("click", async () => {
    if (!confirm("Clear all items from cart?")) return;

    await fetch("/api/cart", { method: "DELETE" });
    cartTable.innerHTML = "";
    cartTotal = 0;
    grandTotalEl.textContent = "$0.00";
    showEmptyCart();
});

function showEmptyCart() {
    cartTable.innerHTML = `
    <tr>
      <td colspan="5" class="empty-cart">Your cart is empty. Start shopping!</td>
    </tr>
  `;
}

function addCartRow(item) {
    const productName = item.productName || item.product_name;
    const price = item.price;
    const quantity = item.quantity;
    const total = item.total || (price * quantity);

    cartTotal += total;

    const row = document.createElement("tr");
    row.id = `cart-item-${item.id}`;
    row.dataset.total = total;
    row.innerHTML = `
    <td>${productName}</td>
    <td>$${price.toFixed(2)}</td>
    <td>${quantity}</td>
    <td><strong>$${total.toFixed(2)}</strong></td>
    <td><button class="remove-btn" onclick="removeFromCart(${item.id}, ${total})">Remove</button></td>
  `;
    cartTable.appendChild(row);
}

async function removeFromCart(id, total) {
    await fetch(`/api/cart/${id}`, { method: "DELETE" });

    document.getElementById(`cart-item-${id}`).remove();
    cartTotal -= total;
    updateGrandTotal();

    if (cartTable.children.length === 0) {
        showEmptyCart();
    }
}

function updateGrandTotal() {
    cartTotal = 0;
    document.querySelectorAll("#cartTable tr[data-total]").forEach(row => {
        cartTotal += parseFloat(row.dataset.total);
    });
    grandTotalEl.textContent = `$${cartTotal.toFixed(2)}`;
}
