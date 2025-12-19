const form = document.getElementById("todoForm");
const table = document.getElementById("taskTable");

// Fetch existing tasks
fetch("/tasks")
    .then(res => res.json())
    .then(data => data.forEach(addRow));

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const task = {
        title: document.getElementById("title").value,
        taskNumber: document.getElementById("taskNumber").value,
        taskDate: document.getElementById("taskDate").value,
        category: document.getElementById("category").value
    };

    const res = await fetch("/add-task", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(task)
    });

    const savedTask = await res.json();
    addRow(savedTask);
    form.reset();
});

function addRow(task) {
    const row = document.createElement("tr");
    row.innerHTML = `
    <td>${task.id}</td>
    <td>${task.title}</td>
    <td>${task.taskNumber || task.task_number}</td>
    <td>${task.taskDate || task.task_date}</td>
    <td>${task.category}</td>
  `;
    table.appendChild(row);
}
