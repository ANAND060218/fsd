const form = document.getElementById("bookingForm");
const table = document.getElementById("bookingsTable");

fetch("/api/bookings")
    .then(res => res.json())
    .then(data => data.forEach(addRow));

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const booking = {
        userName: document.getElementById("userName").value,
        movieName: document.getElementById("movieName").value,
        seatType: document.getElementById("seatType").value,
        showDate: document.getElementById("showDate").value,
        numTickets: document.getElementById("numTickets").value
    };

    const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(booking)
    });

    const savedBooking = await res.json();
    addRow(savedBooking);
    form.reset();
    alert("Booking Successful! 🎉");
});

function addRow(booking) {
    const row = document.createElement("tr");
    row.innerHTML = `
    <td>${booking.id}</td>
    <td>${booking.userName || booking.user_name}</td>
    <td>${booking.movieName || booking.movie_name}</td>
    <td>${booking.seatType || booking.seat_type}</td>
    <td>${booking.showDate || booking.show_date}</td>
    <td>${booking.numTickets || booking.num_tickets}</td>
  `;
    table.insertBefore(row, table.firstChild);
}
