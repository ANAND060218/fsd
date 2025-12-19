const form = document.getElementById("registerForm");
const table = document.getElementById("usersTable");
const errorMsg = document.getElementById("errorMsg");

fetch("/api/users")
    .then(res => res.json())
    .then(data => data.forEach(addRow));

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorMsg.classList.remove("show");

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    // Client-side validation
    if (!email.includes("@") || !email.includes(".")) {
        showError("Please enter a valid email address");
        return;
    }
    if (password.length < 6) {
        showError("Password must be at least 6 characters");
        return;
    }

    const user = {
        name: document.getElementById("name").value,
        email: email,
        password: password,
        role: document.getElementById("role").value
    };

    try {
        const res = await fetch("/api/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(user)
        });

        const data = await res.json();

        if (!res.ok) {
            showError(data.error);
            return;
        }

        addRow(data);
        form.reset();
        alert("Registration Successful! ✅");
    } catch (err) {
        showError("Registration failed. Please try again.");
    }
});

function showError(msg) {
    errorMsg.textContent = msg;
    errorMsg.classList.add("show");
}

function addRow(user) {
    const row = document.createElement("tr");
    row.innerHTML = `
    <td>${user.id}</td>
    <td>${user.name}</td>
    <td>${user.email}</td>
    <td><span class="role-badge ${user.role.toLowerCase()}">${user.role}</span></td>
  `;
    table.insertBefore(row, table.firstChild);
}
