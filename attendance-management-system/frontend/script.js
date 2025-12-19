const form = document.getElementById("attendanceForm");
const table = document.getElementById("attendanceTable");

fetch("/api/attendance").then(res => res.json()).then(data => data.forEach(addRow));

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const attendance = {
        studentName: document.getElementById("studentName").value,
        rollNumber: document.getElementById("rollNumber").value,
        date: document.getElementById("date").value,
        status: document.getElementById("status").value
    };
    const res = await fetch("/api/attendance", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(attendance) });
    const saved = await res.json();
    addRow(saved);
    form.reset();
});

function addRow(a) {
    const status = a.status;
    const statusClass = `status-${status.toLowerCase()}`;
    const row = document.createElement("tr");
    row.innerHTML = `<td>${a.date}</td><td>${a.rollNumber || a.roll_number}</td><td>${a.studentName || a.student_name}</td><td class="${statusClass}">${status}</td>`;
    table.insertBefore(row, table.firstChild);
}
