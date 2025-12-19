const form = document.getElementById("productForm");
const grid = document.getElementById("productsGrid");

fetch("/api/products")
    .then(res => res.json())
    .then(data => {
        if (data.length === 0) {
            grid.innerHTML = '<div class="empty-state">No products yet. Add your first product!</div>';
        } else {
            data.forEach(addProductCard);
        }
    });

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const product = {
        name: document.getElementById("name").value,
        price: parseFloat(document.getElementById("price").value),
        category: document.getElementById("category").value
    };

    const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(product)
    });

    const savedProduct = await res.json();

    // Remove empty state if present
    const emptyState = grid.querySelector(".empty-state");
    if (emptyState) emptyState.remove();

    addProductCard(savedProduct);
    form.reset();
});

function addProductCard(product) {
    const card = document.createElement("div");
    card.className = "product-card";
    card.id = `product-${product.id}`;
    card.innerHTML = `
    <h3>${product.name}</h3>
    <span class="category">${product.category}</span>
    <div class="price">$${parseFloat(product.price).toFixed(2)}</div>
    <button class="delete-btn" onclick="deleteProduct(${product.id})">🗑️ Delete</button>
  `;
    grid.insertBefore(card, grid.firstChild);
}

async function deleteProduct(id) {
    if (!confirm("Are you sure you want to delete this product?")) return;

    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });

    if (res.ok) {
        document.getElementById(`product-${id}`).remove();

        // Show empty state if no products
        if (grid.children.length === 0) {
            grid.innerHTML = '<div class="empty-state">No products yet. Add your first product!</div>';
        }
    }
}
