// ===== LOGGER & TOAST =====

function toast(msg, level = "info") {
  // Console log
  const tag = "[" + level.toUpperCase() + "]";
  if      (level === "error")   console.error(tag, msg);
  else if (level === "warn")    console.warn(tag, msg);
  else                          console.log(tag, msg);

  // UI toast
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const el = document.createElement("div");
  el.className = "toast toast-" + level;

  const icons = { success: "✅", error: "❌", warn: "⚠️", info: "ℹ️" };
  el.innerHTML = `<span class="toast-icon">${icons[level] || "ℹ️"}</span><span class="toast-msg">${msg}</span>`;

  container.appendChild(el);

  // Trigger enter animation
  requestAnimationFrame(() => el.classList.add("toast-show"));

  // Auto-remove after 3.5s
  setTimeout(() => {
    el.classList.remove("toast-show");
    el.addEventListener("transitionend", () => el.remove(), { once: true });
  }, 3500);
}

// ===== STORAGE KEYS =====
// Prefix every key with the logged-in username so each user gets their own data
const _user      = JSON.parse(sessionStorage.getItem("auth_user"));
const _prefix    = _user ? _user.username + "_" : "";

const NOTES_KEY  = _prefix + "notes";
const TODOS_KEY  = _prefix + "todos";
const THEME_KEY  = _prefix + "theme";
const RECENT_KEY = _prefix + "recent";

// ===== LOAD DATA =====
// Notes stored as objects: { id, title, body, updatedAt }
let notes  = JSON.parse(localStorage.getItem(NOTES_KEY))  || [];
let todos  = JSON.parse(localStorage.getItem(TODOS_KEY))  || [];
let recent = JSON.parse(localStorage.getItem(RECENT_KEY)) || [];

// Migrate old plain-string notes to object format
notes = notes.map(n =>
  typeof n === "string"
    ? { id: Date.now() + Math.random(), title: n, body: "", updatedAt: Date.now() }
    : n
);

// ===== VIEW NAVIGATION =====
function showView(view) {
  document.querySelectorAll(".view").forEach(v => v.classList.add("hidden"));
  document.getElementById(view + "View").classList.remove("hidden");

  sessionStorage.setItem("activeView", view);
}

// restore last view
showView(sessionStorage.getItem("activeView") || "notes");

// ===== NOTES =====
function saveNotes() {
  localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
}

function addNote() {
  const titleEl = document.getElementById("noteTitle");
  const bodyEl  = document.getElementById("noteBody");
  const title   = titleEl.value.trim();
  const body    = bodyEl.value.trim();

  if (!title) {
    toast("Note title cannot be empty", "error");
    return;
  }

  notes.unshift({ id: Date.now(), title, body, updatedAt: Date.now() });
  saveNotes();
  toast("Note \"" + title + "\" added", "success");
  titleEl.value = "";
  bodyEl.value  = "";
  renderNotes();
}

function deleteNote(id) {
  const note = notes.find(n => n.id === id);
  if (!note || !confirm("Delete \"" + note.title + "\"?")) return;
  notes = notes.filter(n => n.id !== id);
  recent = recent.filter(r => r.id !== id);
  localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
  saveNotes();
  renderNotes();
  renderRecent();
  toast("Note \"" + note.title + "\" deleted", "info");
}

// Open edit modal pre-filled with note data
function editNote(id) {
  const note = notes.find(n => n.id === id);
  if (!note) return;
  document.getElementById("editNoteId").value    = id;
  document.getElementById("editNoteTitle").value = note.title;
  document.getElementById("editNoteBody").value  = note.body;
  document.getElementById("editModal").classList.remove("hidden");
  document.getElementById("editNoteTitle").focus();
}

function saveEdit() {
  const id    = Number(document.getElementById("editNoteId").value);
  const title = document.getElementById("editNoteTitle").value.trim();
  const body  = document.getElementById("editNoteBody").value.trim();

  if (!title) {
    toast("Title cannot be empty", "error");
    return;
  }

  const note = notes.find(n => n.id === id);
  if (!note) return;
  note.title     = title;
  note.body      = body;
  note.updatedAt = Date.now();
  saveNotes();

  recent = recent.map(r => r.id === id ? { ...r, title } : r);
  localStorage.setItem(RECENT_KEY, JSON.stringify(recent));

  closeEditModal();
  renderNotes();
  renderRecent();
  toast("Note \"" + title + "\" updated", "success");
}

function closeEditModal() {
  document.getElementById("editModal").classList.add("hidden");
}

function openNote(id) {
  const note = notes.find(n => n.id === id);
  if (!note) return;
  // store as { id, title } in recent
  recent = recent.filter(r => r.id !== id);
  recent.unshift({ id: note.id, title: note.title });
  recent = recent.slice(0, 5);
  localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
  toast("Viewing: \"" + note.title + "\"", "info");
  renderRecent();
}

function renderNotes() {
  const list = document.getElementById("notesList");
  list.innerHTML = "";

  if (!notes.length) {
    list.innerHTML = `<p class="empty">No notes yet. Add one above!</p>`;
    return;
  }

  notes.forEach(note => {
    const div = document.createElement("div");
    div.className = "note-item";
    div.innerHTML = `
      <div class="note-content" onclick="openNote(${note.id})">
        <span class="note-title">${note.title}</span>
        ${note.body ? `<span class="note-preview">${note.body}</span>` : ""}
      </div>
      <div class="note-actions">
        <button class="icon-btn edit"   onclick="editNote(${note.id})"   title="Edit">✏️</button>
        <button class="icon-btn delete" onclick="deleteNote(${note.id})" title="Delete">🗑️</button>
      </div>
    `;
    list.appendChild(div);
  });
}

// ===== RECENT =====
function renderRecent() {
  const list = document.getElementById("recentList");
  list.innerHTML = "";

  if (!recent.length) {
    list.innerHTML = `<p class="empty">No recently viewed notes.</p>`;
    return;
  }

  recent.forEach(r => {
    const div = document.createElement("div");
    div.className = "recent-item";
    div.textContent = r.title;
    list.appendChild(div);
  });
}

// ===== TODOS =====
function addTodo() {
  const input = document.getElementById("todoInput");

  if (!input.value.trim()) {
    toast("Task cannot be empty", "error");
    return;
  }

  todos.push({ text: input.value.trim(), done: false });
  localStorage.setItem(TODOS_KEY, JSON.stringify(todos));
  toast("Task \"" + input.value.trim() + "\" added", "success");
  input.value = "";
  renderTodos();
}

function toggleTodo(i) {
  todos[i].done = !todos[i].done;
  localStorage.setItem(TODOS_KEY, JSON.stringify(todos));
  toast("\"" + todos[i].text + "\" marked " + (todos[i].done ? "completed" : "pending"), "info");
  renderTodos();
}

function renderTodos() {
  const list   = document.getElementById("todoList");
  const filter = document.getElementById("filter").value;
  list.innerHTML = "";

  const filtered = todos.filter(t =>
    filter === "all" ||
    (filter === "done"    && t.done) ||
    (filter === "pending" && !t.done)
  );

  if (!filtered.length) {
    list.innerHTML = `<p class="empty">No tasks here.</p>`;
    return;
  }

  filtered.forEach((todo, i) => {
    const realIndex = todos.indexOf(todo);
    const div = document.createElement("div");
    div.className = "todo-item";
    div.innerHTML = `
      <span class="${todo.done ? 'done' : ''}">${todo.text}</span>
      <button class="icon-btn toggle" onclick="toggleTodo(${realIndex})" title="Toggle">✔</button>
    `;
    list.appendChild(div);
  });
}

// ===== THEME =====
const savedTheme = localStorage.getItem(THEME_KEY);

if (savedTheme === "dark") {
  document.body.classList.add("dark");
}

document.getElementById("themeToggle").onclick = () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
  toast("Switched to " + (isDark ? "dark" : "light") + " mode", "info");
};

// ===== SETTINGS =====
function clearSession() {
  sessionStorage.clear();
  toast("UI session state cleared", "success");
}

function clearAll() {
  if (!confirm("Delete ALL your notes, todos and data? This cannot be undone.")) return;
  toast("All data cleared. Reloading...", "warn");
  setTimeout(() => {
    // Only remove this user's keys, not other users' data
    [NOTES_KEY, TODOS_KEY, RECENT_KEY, THEME_KEY].forEach(k => localStorage.removeItem(k));
    location.reload();
  }, 1200);
}

// ===== INIT =====
renderNotes();
renderTodos();
renderRecent();

// Populate settings stats
(function updateStats() {
  const sn = document.getElementById("statNotes");
  const st = document.getElementById("statTodos");
  const sd = document.getElementById("statDone");
  if (sn) sn.textContent = notes.length;
  if (st) st.textContent = todos.length;
  if (sd) sd.textContent = todos.filter(t => t.done).length;
})();
