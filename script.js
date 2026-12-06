/* ===== 1. عناصر الصفحة اللي بنشتغل عليها ===== */
const form = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");

/* كل المهام محفوظة في array، وكل مهمة object جواها */
let tasks = [];
const STATUSES = ["Pending", "In Progress", "Completed"];

/* ===== 2. دوال مساعدة صغيرة ===== */
/* بتمنع أي HTML مكتوب جوه عنوان المهمة إنه يتنفذ */
function escapeHtml(text) {
  return String(text).replace(/[&<>"]/g, function (char) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[char];
  });
}

/* بتجيب مهمة واحدة من الـ array عن طريق الـ id */
function findTask(id) {
  return tasks.find(function (task) {
    return task.id === id;
  });
}

/* ===== 3. إضافة مهمة جديدة ===== */
/* الحدث submit بيحصل لما تدوس على زرار Add task */
form.addEventListener("submit", function (event) {
  event.preventDefault(); /* بيمنع الصفحة إنها تعمل refresh وتضيع اللي مكتوب */

  const title = document.getElementById("title").value.trim();
  if (title === "") return; /* العنوان مطلوب */

  /* بنقرأ قيم الفورم ونعمل منها object ونحطه في الـ array */
  tasks.push({
    id: Date.now(), /* رقم فريد لكل مهمة */
    title: title,
    description: document.getElementById("description").value.trim(),
    priority: document.getElementById("priority").value,
    status: document.getElementById("status").value,
    dueDate: document.getElementById("dueDate").value
  });

  form.reset();   /* بنفضي الفورم */
  renderTasks();  /* بنعيد الرسم */
});
/* ===== 4. بناء كارت مهمة واحدة ===== */
/* بترجع عنصر li جاهز فيه العنوان والوصف والشارات والأزرار */
function createTaskCard(task) {
  const li = document.createElement("li");
  /* المهمة المكتملة بتاخد كلاس done عشان يتشطب عنوانها */
  li.className = "task-card" + (task.status === "Completed" ? " done" : "");

  /* خيارات قائمة الحالة، والمختار هو الحالة الحالية للمهمة */
  const options = STATUSES.map(function (status) {
    const selected = status === task.status ? " selected" : "";
    return `<option value="${status}"${selected}>${status}</option>`;
  }).join("");

  /* data-id بيربط كل زرار بالمهمة بتاعته */
  li.innerHTML = `
    <div class="task-info">
      <h3>${escapeHtml(task.title)}</h3>
      ${task.description ? `<p>${escapeHtml(task.description)}</p>` : ""}
      <div class="badges">
        <span class="badge priority-${task.priority.toLowerCase()}">${task.priority}</span>
        ${task.dueDate ? `<span class="badge due">Due: ${task.dueDate}</span>` : ""}
      </div>
    </div>
    <div class="task-actions">
      <select class="status-select" data-action="status" data-id="${task.id}">${options}</select>
      <button data-action="complete" data-id="${task.id}">Mark complete</button>
      <button data-action="edit" data-id="${task.id}">Edit</button>
      <button data-action="delete" data-id="${task.id}">Delete</button>
    </div>
  `;
  return li;
}

/* ===== 5. رسم الليستة وتحديث الأرقام ===== */
/* بتمسح اللي معروض وترسم من الأول حسب البيانات الحالية */
function renderTasks() {
  const visible = tasks;

  taskList.innerHTML = ""; /* بنفضي الليستة */
  visible.forEach(function (task) {
    taskList.appendChild(createTaskCard(task));
  });

  updateCounters();

  /* لو مفيش حاجة معروضة بنطلع رسالة مناسبة */
  emptyState.style.display = visible.length === 0 ? "block" : "none";
}

/* الأرقام التلاتة بتتحسب من كل المهام مش من المعروض */
function updateCounters() {
  document.getElementById("totalCount").textContent = tasks.length;
  document.getElementById("completedCount").textContent = tasks.filter(function (task) {
    return task.status === "Completed";
  }).length;
  document.getElementById("progressCount").textContent = tasks.filter(function (task) {
    return task.status === "In Progress";
  }).length;
}

/* ===== تشغيل الصفحة ===== */
renderTasks();
