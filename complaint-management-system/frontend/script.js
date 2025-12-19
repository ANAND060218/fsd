const form = document.getElementById("complaintForm");
const list = document.getElementById("complaintsList");

fetch("/api/complaints").then(res => res.json()).then(data => data.forEach(addCard));

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const complaint = {
        userName: document.getElementById("userName").value,
        category: document.getElementById("category").value,
        date: document.getElementById("date").value,
        description: document.getElementById("description").value
    };
    const res = await fetch("/api/complaints", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(complaint) });
    const saved = await res.json();
    addCard(saved);
    form.reset();
    alert("Complaint Submitted! 📢");
});

function addCard(c) {
    const card = document.createElement("div");
    card.className = "complaint-card";
    card.innerHTML = `
    <div class="header">
      <span class="category">${c.category}</span>
      <span class="status">${c.status}</span>
    </div>
    <div class="user">By ${c.userName || c.user_name} on ${c.date}</div>
    <div class="description">${c.description}</div>
  `;
    list.insertBefore(card, list.firstChild);
}
