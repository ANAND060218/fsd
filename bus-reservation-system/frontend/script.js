const form = document.getElementById("reservationForm");
const table = document.getElementById("reservationsTable");

fetch("/api/reservations").then(res => res.json()).then(data => data.forEach(addRow));

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const reservation = {
        passengerName: document.getElementById("passengerName").value,
        source: document.getElementById("source").value,
        destination: document.getElementById("destination").value,
        travelDate: document.getElementById("travelDate").value,
        seats: document.getElementById("seats").value
    };
    const res = await fetch("/api/reservations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(reservation) });
    const saved = await res.json();
    addRow(saved);
    form.reset();
    alert("Booking Confirmed! 🎉");
});

function addRow(r) {
    const row = document.createElement("tr");
    row.innerHTML = `<td>${r.id}</td><td>${r.passengerName || r.passenger_name}</td><td>${r.source}</td><td>${r.destination}</td><td>${r.travelDate || r.travel_date}</td><td>${r.seats}</td>`;
    table.insertBefore(row, table.firstChild);
}
