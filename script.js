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

function renderTasks() {
  const visible = getVisibleTasks();

  taskList.innerHTML = ""; /* بنفضي الليستة */
  visible.forEach(function (task) {
    taskList.appendChild(createTaskCard(task));
  });

  updateCounters();

  /* لو مفيش حاجة معروضة بنطلع رسالة مناسبة */
  if (visible.length === 0) {
    emptyState.textContent = tasks.length === 0
      ? "No tasks yet. Add your first task above."
      : "No tasks match your search or filters.";
    emptyState.style.display = "block";
  } else {
    emptyState.style.display = "none";
  }

  saveTasks(); /* بنحفظ بعد كل رسم عشان اللي على الشاشة هو اللي في التخزين */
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

/* ===== 6. أزرار الكارت وتغيير الحالة ===== */
/* listener واحد على الليستة كلها بيمسك أي زرار جواها (event delegation) */
taskList.addEventListener("click", function (event) {
  const button = event.target.closest("button");
  if (!button) return; /* مش زرار؟ مفيش حاجة نعملها */

  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  if (action === "complete") markComplete(id);
  if (action === "edit") editTask(id);
  if (action === "delete") deleteTask(id);
});

/* تغيير الحالة من القائمة المنسدلة */
taskList.addEventListener("change", function (event) {
  if (event.target.dataset.action === "status") {
    changeStatus(Number(event.target.dataset.id), event.target.value);
  }
});

function changeStatus(id, status) {
  findTask(id).status = status;
  renderTasks();
}

function markComplete(id) {
  changeStatus(id, "Completed");
}

/* تعديل العنوان بسأل عليه بـ prompt */
function editTask(id) {
  const task = findTask(id);
  const newTitle = prompt("New title for this task:", task.title);
  if (newTitle === null) return; /* المستخدم دوس Cancel */
  if (newTitle.trim() === "") return; /* عنوان فاضي مرفوض */
  task.title = newTitle.trim();
  renderTasks();
}

/* المسح بيحتاج تأكيد الأول */
function deleteTask(id) {
  const task = findTask(id);
  if (!confirm('Delete "' + task.title + '"?')) return; /* Cancel */
  tasks = tasks.filter(function (item) {
    return item.id !== id;
  });
  renderTasks();
}

/* ===== 7. الحفظ والتحميل من localStorage ===== */
/* localStorage: مساحة تخزين صغيرة جوه المتصفح، البيانات بتفضل بعد الـ refresh */
const STORAGE_KEY = "task-manager-tasks";

/* بنحول الـ array لنص JSON ونحفظه */
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

/* بنقرأ النص ونرجعه array تاني */
function loadTasks() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) tasks = JSON.parse(saved);
}

/* ===== 8. البحث والفلاتر ===== */
const searchInput = document.getElementById("searchInput");
const filterStatus = document.getElementById("filterStatus");
const filterPriority = document.getElementById("filterPriority");

/* بترجع بس المهام اللي تحقق الشروط التلاتة */
function getVisibleTasks() {
  /* lowercase عشان البحث ميفرقش بين حروف كبيرة وصغيرة */
  const text = searchInput.value.trim().toLowerCase();
  const status = filterStatus.value;
  const priority = filterPriority.value;

  return tasks.filter(function (task) {
    const matchesText = task.title.toLowerCase().includes(text);
    const matchesStatus = status === "all" || task.status === status;
    const matchesPriority = priority === "all" || task.priority === priority;
    return matchesText && matchesStatus && matchesPriority;
  });
}

/* أي تغيير في البحث أو الفلاتر بيعيد الرسم */
searchInput.addEventListener("input", renderTasks);
filterStatus.addEventListener("change", renderTasks);
filterPriority.addEventListener("change", renderTasks);

/* ===== تشغيل الصفحة ===== */
loadTasks();    /* بنحمّل المهام المحفوظة الأول */
renderTasks();  /* وبعدين نرسم */
