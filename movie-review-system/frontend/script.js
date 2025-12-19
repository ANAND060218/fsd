const form = document.getElementById("reviewForm");
const list = document.getElementById("reviewsList");

fetch("/api/reviews").then(res => res.json()).then(data => data.forEach(addCard));

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const review = {
        userName: document.getElementById("userName").value,
        movieName: document.getElementById("movieName").value,
        rating: parseInt(document.getElementById("rating").value),
        review: document.getElementById("review").value
    };
    const res = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(review) });
    const saved = await res.json();
    addCard(saved);
    form.reset();
});

function addCard(r) {
    const card = document.createElement("div");
    card.className = "review-card";
    card.innerHTML = `
    <div class="header">
      <span class="movie">${r.movieName || r.movie_name}</span>
      <span class="stars">${"⭐".repeat(r.rating)}</span>
    </div>
    <div class="user">By ${r.userName || r.user_name}</div>
    <div class="text">${r.review}</div>
  `;
    list.insertBefore(card, list.firstChild);
}
