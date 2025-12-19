const form = document.getElementById("contactForm");
const list = document.getElementById("contactsList");

fetch("/api/contacts").then(res => res.json()).then(data => data.forEach(addCard));

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const contact = {
        name: document.getElementById("name").value,
        phone: document.getElementById("phone").value,
        email: document.getElementById("email").value
    };
    const res = await fetch("/api/contacts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(contact) });
    const saved = await res.json();
    addCard(saved);
    form.reset();
});

function addCard(c) {
    const initials = c.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    const card = document.createElement("div");
    card.className = "contact-card";
    card.innerHTML = `
    <div class="avatar">${initials}</div>
    <div class="name">${c.name}</div>
    <div class="info">📞 ${c.phone}</div>
    <div class="info">✉️ ${c.email}</div>
  `;
    list.insertBefore(card, list.firstChild);
}
