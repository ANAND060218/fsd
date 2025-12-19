const form = document.getElementById("feedbackForm");
const list = document.getElementById("feedbackList");

fetch("/api/feedback").then(res => res.json()).then(data => data.forEach(addCard));

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const feedback = {
        userName: document.getElementById("userName").value,
        department: document.getElementById("department").value,
        rating: parseInt(document.getElementById("rating").value),
        comments: document.getElementById("comments").value
    };
    const res = await fetch("/api/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(feedback) });
    const saved = await res.json();
    addCard(saved);
    form.reset();
    alert("Feedback Submitted! 🎓");
});

function addCard(f) {
    const card = document.createElement("div");
    card.className = "feedback-card";
    card.innerHTML = `
    <div class="header">
      <span class="dept">${f.department}</span>
      <span class="stars">${"⭐".repeat(f.rating)}</span>
    </div>
    <div class="user">By ${f.userName || f.user_name}</div>
    <div class="comments">${f.comments}</div>
  `;
    list.insertBefore(card, list.firstChild);
}
