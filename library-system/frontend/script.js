const form = document.getElementById("issueForm");
const table = document.getElementById("booksTable");

fetch("/api/books").then(res => res.json()).then(data => data.forEach(addRow));

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const book = {
        studentName: document.getElementById("studentName").value,
        bookName: document.getElementById("bookName").value,
        issueDate: document.getElementById("issueDate").value,
        returnDate: document.getElementById("returnDate").value
    };
    const res = await fetch("/api/books", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(book) });
    const saved = await res.json();
    addRow(saved);
    form.reset();
    alert("Book Issued! 📚");
});

function calculateDays(issue, ret) {
    return Math.ceil((new Date(ret) - new Date(issue)) / (1000 * 60 * 60 * 24));
}

function addRow(b) {
    const issueDate = b.issueDate || b.issue_date;
    const returnDate = b.returnDate || b.return_date;
    const days = calculateDays(issueDate, returnDate);
    const row = document.createElement("tr");
    row.innerHTML = `<td>${b.id}</td><td>${b.studentName || b.student_name}</td><td>${b.bookName || b.book_name}</td><td>${issueDate}</td><td>${returnDate}</td><td>${days}</td>`;
    table.insertBefore(row, table.firstChild);
}
