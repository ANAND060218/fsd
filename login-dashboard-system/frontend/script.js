const loginPage = document.getElementById("loginPage");
const dashboardPage = document.getElementById("dashboardPage");
const loginForm = document.getElementById("loginForm");
const errorMsg = document.getElementById("errorMsg");
const logoutBtn = document.getElementById("logoutBtn");

// Check if user is already logged in
const storedUser = localStorage.getItem("user");
if (storedUser) {
    showDashboard(JSON.parse(storedUser));
}

loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorMsg.classList.remove("show");

    const credentials = {
        email: document.getElementById("email").value,
        password: document.getElementById("password").value
    };

    try {
        const res = await fetch("/api/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(credentials)
        });

        const data = await res.json();

        if (!res.ok) {
            showError(data.error);
            return;
        }

        localStorage.setItem("user", JSON.stringify(data.user));
        showDashboard(data.user);
    } catch (err) {
        showError("Login failed. Please try again.");
    }
});

logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("user");
    loginPage.classList.add("active");
    dashboardPage.classList.remove("active");
    loginForm.reset();
});

function showError(msg) {
    errorMsg.textContent = msg;
    errorMsg.classList.add("show");
}

function showDashboard(user) {
    loginPage.classList.remove("active");
    dashboardPage.classList.add("active");

    document.getElementById("userName").textContent = user.name;
    document.getElementById("userEmail").textContent = user.email;
    document.getElementById("userRole").textContent = user.role;
    document.getElementById("userId").textContent = user.id;
}
