const form = document.getElementById("leaveForm");
const table = document.getElementById("leavesTable");
const errorMsg = document.getElementById("errorMsg");

fetch("/api/leaves")
    .then(res => res.json())
    .then(data => data.forEach(addRow));

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorMsg.classList.remove("show");

    const fromDate = document.getElementById("fromDate").value;
    const toDate = document.getElementById("toDate").value;

    if (new Date(toDate) < new Date(fromDate)) {
        showError("End date must be after start date");
        return;
    }

    const leave = {
        employeeName: document.getElementById("employeeName").value,
        leaveType: document.getElementById("leaveType").value,
        fromDate: fromDate,
        toDate: toDate
    };

    try {
        const res = await fetch("/api/leaves", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(leave)
        });

        const data = await res.json();

        if (!res.ok) {
            showError(data.error);
            return;
        }

        addRow(data);
        form.reset();
        alert("Leave request submitted! ✅");
    } catch (err) {
        showError("Failed to submit. Please try again.");
    }
});

function showError(msg) {
    errorMsg.textContent = msg;
    errorMsg.classList.add("show");
}

function calculateDays(from, to) {
    const start = new Date(from);
    const end = new Date(to);
    return Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
}

function addRow(leave) {
    const fromDate = leave.fromDate || leave.from_date;
    const toDate = leave.toDate || leave.to_date;
    const leaveType = leave.leaveType || leave.leave_type;
    const employeeName = leave.employeeName || leave.employee_name;
    const days = leave.days || calculateDays(fromDate, toDate);
    const status = leave.status || 'Pending';

    const leaveClass = leaveType.toLowerCase();
    const statusClass = status.toLowerCase();

    const row = document.createElement("tr");
    row.innerHTML = `
    <td>${leave.id}</td>
    <td>${employeeName}</td>
    <td><span class="leave-type ${leaveClass}">${leaveType}</span></td>
    <td>${fromDate}</td>
    <td>${toDate}</td>
    <td><strong>${days}</strong></td>
    <td><span class="status ${statusClass}">${status}</span></td>
  `;
    table.insertBefore(row, table.firstChild);
}
