const form = document.getElementById("feedbackForm");
const list = document.getElementById("feedbackList");

fetch("/api/feedback")
    .then(res => res.json())
    .then(data => {
        if (data.length === 0) {
            list.innerHTML = '<div class="empty-state">No feedback yet. Be the first to share!</div>';
        } else {
            data.forEach(addFeedbackCard);
        }
    });

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const feedback = {
        userName: document.getElementById("userName").value,
        rating: parseInt(document.getElementById("rating").value),
        comments: document.getElementById("comments").value
    };

    const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(feedback)
    });

    const saved = await res.json();

    // Remove empty state if present
    const emptyState = list.querySelector(".empty-state");
    if (emptyState) emptyState.remove();

    addFeedbackCard(saved);
    form.reset();
    alert("Thank you for your feedback! 🙏");
});

function getStars(rating) {
    return "⭐".repeat(rating);
}

function addFeedbackCard(feedback) {
    const rating = feedback.rating;
    const userName = feedback.userName || feedback.user_name;

    const card = document.createElement("div");
    card.className = "feedback-card";
    card.innerHTML = `
    <div class="header">
      <span class="name">${userName}</span>
      <span class="stars">${getStars(rating)}</span>
    </div>
    <div class="comments">${feedback.comments}</div>
  `;
    list.insertBefore(card, list.firstChild);
}
