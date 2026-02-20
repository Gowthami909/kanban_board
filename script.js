let boardData = JSON.parse(localStorage.getItem("kanbanBoard")) || {
  columns: [
    { id: 1, title: "To Do", wip: 5, tasks: [] },
    { id: 2, title: "Doing", wip: 3, tasks: [] },
    { id: 3, title: "Done", wip: 10, tasks: [] }
  ]
};

let selectedTask = null;

function saveBoard() {
  localStorage.setItem("kanbanBoard", JSON.stringify(boardData));
}

function renderBoard() {
  const board = document.getElementById("board");
  board.innerHTML = "";

  boardData.columns.forEach(column => {
    const col = document.createElement("div");
    col.className = "column";
    col.ondragover = e => e.preventDefault();
    col.ondrop = e => dropTask(e, column.id);

    const header = document.createElement("div");
    header.className = "column-header";

    const title = document.createElement("h3");
    title.innerText = column.title;

    const wip = document.createElement("span");
    wip.innerText = `WIP: ${column.tasks.length}/${column.wip}`;
    if (column.tasks.length > column.wip)
      wip.className = "wip-warning";

    header.append(title, wip);
    col.appendChild(header);

    column.tasks.forEach(task => {
      const card = document.createElement("div");
      card.className = "task";
      card.draggable = true;
      card.innerText = task.title;
      card.ondragstart = e => dragTask(e, column.id, task.id);
      card.onclick = () => openTask(task);
      col.appendChild(card);
    });

    const btn = document.createElement("button");
    btn.innerText = "+ Task";
    btn.className = "add-task-btn";
    btn.onclick = () => addTask(column.id);
    col.appendChild(btn);

    board.appendChild(col);
  });

  saveBoard();
}

function addColumn() {
  const title = prompt("Column name?");
  if (!title) return;
  boardData.columns.push({
    id: Date.now(),
    title,
    wip: 5,
    tasks: []
  });
  renderBoard();
}

function addTask(columnId) {
  const title = prompt("Task title?");
  if (!title) return;
  const column = boardData.columns.find(c => c.id === columnId);
  column.tasks.push({
    id: Date.now(),
    title,
    description: "",
    assignee: "",
    comments: [],
    activity: [],
    createdAt: Date.now(),
    startedAt: null,
    completedAt: null
  });
  renderBoard();
}

function dragTask(e, colId, taskId) {
  e.dataTransfer.setData("colId", colId);
  e.dataTransfer.setData("taskId", taskId);
}

function dropTask(e, newColId) {
  const colId = +e.dataTransfer.getData("colId");
  const taskId = +e.dataTransfer.getData("taskId");

  const oldCol = boardData.columns.find(c => c.id === colId);
  const newCol = boardData.columns.find(c => c.id === newColId);

  const taskIndex = oldCol.tasks.findIndex(t => t.id === taskId);
  const task = oldCol.tasks.splice(taskIndex, 1)[0];

  if (newCol.title === "Doing" && !task.startedAt)
    task.startedAt = Date.now();

  if (newCol.title === "Done")
    task.completedAt = Date.now();

  task.activity.push(`Moved to ${newCol.title}`);
  newCol.tasks.push(task);

  renderBoard();
}

function openTask(task) {
  selectedTask = task;
  document.getElementById("taskModal").classList.remove("hidden");
  document.getElementById("taskTitleInput").value = task.title;
  document.getElementById("taskDescInput").value = task.description;
  document.getElementById("assigneeInput").value = task.assignee;
}

function closeModal() {
  document.getElementById("taskModal").classList.add("hidden");
}

function saveTaskDetails() {
  selectedTask.title = taskTitleInput.value;
  selectedTask.description = taskDescInput.value;
  selectedTask.assignee = assigneeInput.value;
  selectedTask.activity.push("Updated task details");
  closeModal();
  renderBoard();
}

function openAnalytics() {
  document.getElementById("analyticsModal").classList.remove("hidden");
  calculateMetrics();
  drawCFD();
}

function closeAnalytics() {
  document.getElementById("analyticsModal").classList.add("hidden");
}

function calculateMetrics() {
  let lead = 0, cycle = 0, count = 0;

  boardData.columns.forEach(col => {
    col.tasks.forEach(task => {
      if (task.completedAt) {
        lead += task.completedAt - task.createdAt;
        cycle += task.completedAt - task.startedAt;
        count++;
      }
    });
  });

  document.getElementById("leadTime").innerText =
    "Avg Lead Time: " + (count ? (lead/count/1000).toFixed(2) + " sec" : 0);

  document.getElementById("cycleTime").innerText =
    "Avg Cycle Time: " + (count ? (cycle/count/1000).toFixed(2) + " sec" : 0);
}

function drawCFD() {
  const ctx = document.getElementById("cfdChart").getContext("2d");
  ctx.clearRect(0,0,500,300);

  const todo = boardData.columns.find(c => c.title==="To Do")?.tasks.length || 0;
  const doing = boardData.columns.find(c => c.title==="Doing")?.tasks.length || 0;
  const done = boardData.columns.find(c => c.title==="Done")?.tasks.length || 0;

  ctx.fillStyle = "blue";
  ctx.fillRect(50, 300-todo*20, 50, todo*20);

  ctx.fillStyle = "orange";
  ctx.fillRect(150, 300-doing*20, 50, doing*20);

  ctx.fillStyle = "green";
  ctx.fillRect(250, 300-done*20, 50, done*20);
}

renderBoard();