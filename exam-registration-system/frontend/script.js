const form = document.getElementById("registrationForm");
const table = document.getElementById("registrationsTable");
const errorMsg = document.getElementById("errorMsg");

fetch("/api/registrations").then(res => res.json()).then(data => data.forEach(addRow));

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorMsg.classList.remove("show");
    const reg = {
        studentName: document.getElementById("studentName").value,
        rollNumber: document.getElementById("rollNumber").value,
        subject: document.getElementById("subject").value,
        examDate: document.getElementById("examDate").value
    };
    try {
        const res = await fetch("/api/registrations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(reg) });
        const data = await res.json();
        if (!res.ok) { errorMsg.textContent = data.error; errorMsg.classList.add("show"); return; }
        addRow(data);
        form.reset();
        alert("Registration Successful! ✅");
    } catch (err) { errorMsg.textContent = "Registration failed"; errorMsg.classList.add("show"); }
});

function addRow(r) {
    const row = document.createElement("tr");
    row.innerHTML = `<td><strong>${r.rollNumber || r.roll_number}</strong></td><td>${r.studentName || r.student_name}</td><td>${r.subject}</td><td>${r.examDate || r.exam_date}</td>`;
    table.appendChild(row);
}
