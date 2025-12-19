const form = document.getElementById("applicationForm");
const table = document.getElementById("applicationsTable");

fetch("/api/applications").then(res => res.json()).then(data => data.forEach(addRow));

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const application = {
        applicantName: document.getElementById("applicantName").value,
        email: document.getElementById("email").value,
        jobRole: document.getElementById("jobRole").value,
        experience: parseInt(document.getElementById("experience").value)
    };
    const res = await fetch("/api/applications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(application) });
    const saved = await res.json();
    addRow(saved);
    form.reset();
    alert("Application Submitted! 💼");
});

function addRow(a) {
    const row = document.createElement("tr");
    row.innerHTML = `<td>${a.id}</td><td>${a.applicantName || a.applicant_name}</td><td>${a.email}</td><td><span class="role-badge">${a.jobRole || a.job_role}</span></td><td>${a.experience} yrs</td>`;
    table.insertBefore(row, table.firstChild);
}
