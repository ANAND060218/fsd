const form = document.getElementById("bookingForm");
const table = document.getElementById("bookingsTable");

fetch("/api/bookings").then(res => res.json()).then(data => data.forEach(addRow));

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const booking = {
        guestName: document.getElementById("guestName").value,
        roomType: document.getElementById("roomType").value,
        checkIn: document.getElementById("checkIn").value,
        checkOut: document.getElementById("checkOut").value
    };
    const res = await fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(booking) });
    const saved = await res.json();
    addRow(saved);
    form.reset();
    alert("Booking Confirmed! 🎉");
});

function calculateNights(checkIn, checkOut) {
    return Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24));
}

function addRow(b) {
    const checkIn = b.checkIn || b.check_in;
    const checkOut = b.checkOut || b.check_out;
    const nights = calculateNights(checkIn, checkOut);
    const row = document.createElement("tr");
    row.innerHTML = `<td>${b.id}</td><td>${b.guestName || b.guest_name}</td><td>${b.roomType || b.room_type}</td><td>${checkIn}</td><td>${checkOut}</td><td>${nights}</td>`;
    table.insertBefore(row, table.firstChild);
}
