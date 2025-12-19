const form = document.getElementById("studentForm");
const table = document.getElementById("studentsTable");
const errorMsg = document.getElementById("errorMsg");

const deptClasses = {
    "Computer Science": "dept-cs",
    "Electronics": "dept-ec",
    "Mechanical": "dept-me",
    "Civil": "dept-ce",
    "Electrical": "dept-ee",
    "Chemical": "dept-ch"
};

fetch("/api/students")
    .then(res => res.json())
    .then(data => data.forEach(addRow));

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorMsg.classList.remove("show");

    const student = {
        name: document.getElementById("name").value,
        rollNumber: parseInt(document.getElementById("rollNumber").value),
        department: document.getElementById("department").value,
        admissionDate: document.getElementById("admissionDate").value
    };

    try {
        const res = await fetch("/api/students", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(student)
        });

        const data = await res.json();

        if (!res.ok) {
            showError(data.error);
            return;
        }

        addRow(data);
        form.reset();
    } catch (err) {
        showError("Failed to add student. Please try again.");
    }
});

function showError(msg) {
    errorMsg.textContent = msg;
    errorMsg.classList.add("show");
}

function addRow(student) {
    const dept = student.department;
    const deptClass = deptClasses[dept] || "";

    const row = document.createElement("tr");
    row.innerHTML = `
    <td><strong>${student.rollNumber || student.roll_number}</strong></td>
    <td>${student.name}</td>
    <td><span class="dept-badge ${deptClass}">${dept}</span></td>
    <td>${student.admissionDate || student.admission_date}</td>
  `;
    table.appendChild(row);
}
