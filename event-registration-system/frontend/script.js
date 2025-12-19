const form = document.getElementById("registrationForm");
const table = document.getElementById("participantsTable");

fetch("/api/participants")
    .then(res => res.json())
    .then(data => data.forEach(addRow));

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const participant = {
        name: document.getElementById("name").value,
        eventName: document.getElementById("eventName").value,
        email: document.getElementById("email").value,
        phone: document.getElementById("phone").value
    };

    const res = await fetch("/api/participants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(participant)
    });

    const saved = await res.json();
    addRow(saved);
    form.reset();
    alert("Registration Successful! 🎉");
});

function addRow(participant) {
    const row = document.createElement("tr");
    row.innerHTML = `
    <td>${participant.id}</td>
    <td>${participant.name}</td>
    <td><span class="event-badge">${participant.eventName || participant.event_name}</span></td>
    <td>${participant.email}</td>
    <td>${participant.phone}</td>
  `;
    table.insertBefore(row, table.firstChild);
}
