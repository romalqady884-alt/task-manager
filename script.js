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
/* بنقرأ قيم الفورم كلها مرة واحدة */
  const values = {
    title: title,
    description: document.getElementById("description").value.trim(),
    priority: document.getElementById("priority").value,
    status: document.getElementById("status").value,
    dueDate: document.getElementById("dueDate").value
  };

  if (editingId !== null) {
    /* وضع التعديل: بنغيّر نفس المهمة، مش بنضيف واحدة جديدة */
    const task = findTask(editingId);
    if (task) {
      task.title = values.title;
      task.description = values.description;
      task.priority = values.priority;
      task.status = values.status;
      task.dueDate = values.dueDate;
    }
    cancelEdit(); /* بنرجع الفورم لوضع الإضافة */
  } else {
    /* وضع الإضافة: مهمة جديدة بـ id جديد */
    tasks.push({
      id: Date.now(), /* رقم فريد لكل مهمة */
      title: values.title,
      description: values.description,
      priority: values.priority,
      status: values.status,
      dueDate: values.dueDate
    });
    form.reset(); /* بنفضي الفورم */
  }

  renderTasks(); /* بنعيد الرسم (والرسم بيحفظ) */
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

/*  nullتعديل المهمه لو إحنا في وضع الإضافة */
let editingId = null;

/* تعديل مهمة: بنحط بياناتها كلها في الفورم، والصفحة تدخل وضع التعديل */
function editTask(id) {
  const task = findTask(id);
  if (!task) return;

  editingId = id;
  document.getElementById("title").value = task.title;
  document.getElementById("description").value = task.description;
  document.getElementById("priority").value = task.priority;
  document.getElementById("status").value = task.status;
  document.getElementById("dueDate").value = task.dueDate;

  /* بنورّي زرار الإلغاء وبنغيّر نص زرار الحفظ */
  document.getElementById("cancelEdit").hidden = false;
  document.getElementById("saveButton").textContent = "Save changes";

  /* بننزل بالفورم لحد ما يبان في الشاشة */
  document.getElementById("taskForm").scrollIntoView({ behavior: "smooth", block: "center" });
}

/* إلغاء التعديل: الفورم يرجع فاضي ويرجع وضع الإضافة */
function cancelEdit() {
  editingId = null;
  form.reset();
  document.getElementById("cancelEdit").hidden = true;
  document.getElementById("saveButton").textContent = "Add task";
}

document.getElementById("cancelEdit").addEventListener("click", cancelEdit);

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

/* ===== 9. تبديل الوضع الغامق والفاتح ===== */
/* الوضع بيتخزن في localStorage بنفس طريقة المهام */
const THEME_KEY = "task-manager-theme";
const themeToggle = document.getElementById("themeToggle");

/* لو html عليه data-theme="light" يبقى إحنا في الوضع الفاتح */
function isLightTheme() {
  return document.documentElement.getAttribute("data-theme") === "light";
}

/* نص الزرار بيتغير حسب الوضع اللي إحنا فيه */
function updateThemeButton() {
  themeToggle.textContent = isLightTheme() ? "Dark mode" : "Light mode";
}

/* الضغط على الزرار: نقلب الوضع، نحفظه في المتصفح، ونغيّر نص الزرار */
themeToggle.addEventListener("click", function () {
  if (isLightTheme()) {
    document.documentElement.removeAttribute("data-theme");
    localStorage.setItem(THEME_KEY, "dark");
  } else {
    document.documentElement.setAttribute("data-theme", "light");
    localStorage.setItem(THEME_KEY, "light");
  }
  updateThemeButton();
});

updateThemeButton();

/* ===== تشغيل الصفحة ===== */
loadTasks();    /* بنحمّل المهام المحفوظة الأول */
renderTasks();  /* وبعدين نرسم */
