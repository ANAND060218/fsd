const form = document.getElementById("donorForm");
const list = document.getElementById("donorsList");

fetch("/api/donors").then(res => res.json()).then(data => data.forEach(addCard));

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const donor = {
        donorName: document.getElementById("donorName").value,
        bloodGroup: document.getElementById("bloodGroup").value,
        phone: document.getElementById("phone").value,
        city: document.getElementById("city").value
    };
    const res = await fetch("/api/donors", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(donor) });
    const saved = await res.json();
    addCard(saved);
    form.reset();
    alert("Donor Registered! 🩸");
});

function addCard(d) {
    const card = document.createElement("div");
    card.className = "donor-card";
    card.innerHTML = `
    <div class="blood-group">${d.bloodGroup || d.blood_group}</div>
    <div class="name">${d.donorName || d.donor_name}</div>
    <div class="info">📞 ${d.phone}</div>
    <div class="info">📍 ${d.city}</div>
  `;
    list.insertBefore(card, list.firstChild);
}
