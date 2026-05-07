# ⚡ Offline Personal Dashboard

A fully **offline-first**, **client-side only** personal productivity dashboard. No backend, no server, no external APIs. Everything runs and persists entirely inside the browser.

---

## 📁 Project Structure

```
First Personal Dashboard/
│
├── index.html          # Main dashboard (Notes, Todos, Settings)
├── auth.html           # Login & Register page
│
├── css/
│   └── style.css       # All styles — light/dark theme, responsive, components
│
└── js/
    └── app.js          # All dashboard logic — notes, todos, theme, toast, storage
```

---

## 🚀 How to Run

No build tools, no npm, no installation needed.

1. Download or clone the project folder
2. Open `auth.html` directly in any modern browser
3. Register an account → Login → Use the dashboard

> ✅ Works completely offline after first open. Just open the HTML file.

---

## ✨ Features

### 🔐 Authentication
- **Register** with username + password (min 4 characters)
- **Login** with existing credentials
- **Password hashing** using djb2 algorithm — passwords never stored as plain text
- **Password show/hide** toggle on all password fields
- **Session-based login** — stored in `sessionStorage`, auto-expires when browser tab closes
- **Auth guard** on dashboard — redirects to `auth.html` if not logged in
- **Per-user data isolation** — each user's notes, todos, theme are stored under their own key (e.g. `ali_notes`, `sara_notes`)

---

### 📝 Notes
- **Add** a note with a title and optional body content
- **Edit** any note via a modal popup — changes saved to localStorage instantly
- **Delete** a note with a confirmation prompt
- **Recently Viewed** section — tracks last 5 opened notes, persists across refreshes
- Notes stored as objects: `{ id, title, body, updatedAt }`
- Old plain-string notes are **auto-migrated** to object format on load

---

### ✅ Todo List
- **Add** tasks with Enter key or Add button
- **Toggle** tasks between pending and completed (✔ button)
- **Filter** tasks — All / Completed / Pending
- Filter state stored in `sessionStorage` (resets on tab close)
- Completed tasks shown with strikethrough styling

---

### 🎨 Theme
- **Light and Dark mode** toggle
- Theme preference saved in `localStorage` per user — persists across sessions
- Smooth CSS transition on theme switch
- Toggle available in header (🌙 button) and Settings page

---

### ⚙️ Settings Page
- **User card** — shows avatar (first letter of username), username, session label
- **Stats** — live count of Notes, Tasks, Completed tasks
- **Reset View State** — clears `sessionStorage` (active tab, nav highlight)
- **Delete My Data** — removes only the logged-in user's data from `localStorage`
- **Logout** button — clears session and redirects to login

---

### 🔔 Logging & Toast Notifications
- Every important action shows a **toast notification** in the bottom-right corner
- Toasts auto-dismiss after **3.5 seconds** with a slide-in/out animation
- 4 toast levels with color-coded left border:

| Level | Color | Used For |
|-------|-------|----------|
| ✅ success | Green | Note added, task added, note updated |
| ❌ error | Red | Empty input, validation failures |
| ⚠️ warn | Amber | Data cleared, destructive actions |
| ℹ️ info | Indigo | Note viewed, task toggled, theme switched |

- All actions also logged to **browser console** with `[LEVEL]` prefix

---

## 🗄️ Storage Architecture

| Storage Type | Key | Data | Expires |
|---|---|---|---|
| `localStorage` | `auth_users` | All registered users (hashed passwords) | Never |
| `localStorage` | `{user}_notes` | User's notes array | Never |
| `localStorage` | `{user}_todos` | User's todos array | Never |
| `localStorage` | `{user}_recent` | Last 5 viewed notes | Never |
| `localStorage` | `{user}_theme` | `"light"` or `"dark"` | Never |
| `sessionStorage` | `auth_user` | Logged-in user `{ username }` | Tab close |
| `sessionStorage` | `activeView` | Last active view (notes/todos/settings) | Tab close |

> **Key insight:** `localStorage` = permanent data. `sessionStorage` = temporary UI state.

---

## 📐 Responsive Breakpoints

| Breakpoint | Target | Changes |
|---|---|---|
| `≤ 768px` | Tablet | Tighter padding, compact stats |
| `≤ 480px` | Mobile | Stacked inputs, full-width buttons, hidden username badge, stacked modal footer |
| `≤ 360px` | Small phones | Smaller fonts, vertical stats layout |

---

## 🧩 Key Functions — `app.js`

| Function | Description |
|---|---|
| `toast(msg, level)` | Shows UI toast + logs to console |
| `addNote()` | Validates, saves note to localStorage, renders list |
| `editNote(id)` | Opens edit modal pre-filled with note data |
| `saveEdit()` | Saves edited note, updates recently viewed |
| `deleteNote(id)` | Confirms, removes note + cleans recent list |
| `openNote(id)` | Tracks note in recently viewed (max 5) |
| `addTodo()` | Validates, pushes task to localStorage |
| `toggleTodo(i)` | Flips done state, saves, re-renders |
| `renderTodos()` | Filters and renders todos based on select value |
| `clearSession()` | Clears `sessionStorage` |
| `clearAll()` | Removes only current user's localStorage keys |

---

## 🔑 Auth Functions — `auth.html`

| Function | Description |
|---|---|
| `hashPass(str)` | djb2 hash — converts password to hex string |
| `handleLogin(e)` | Validates credentials, sets session, redirects |
| `handleRegister(e)` | Validates, hashes password, saves user, switches to login |
| `switchTab(tab)` | Toggles between Login and Register forms |
| `togglePass(id, btn)` | Shows/hides password field content |
| `showMsg(text, type)` | Displays inline error/success message in auth card |

---

## 🛡️ Security Notes

- Passwords are **never stored in plain text** — djb2 hash is applied before saving
- Auth session lives in `sessionStorage` — automatically cleared when the browser tab is closed
- Each user's data is **namespaced** by username in localStorage — one user cannot access another's data
- No external requests are ever made — fully offline

---

## 📌 Constraints

- ❌ No backend or server-side code
- ❌ No external APIs or network requests
- ❌ No npm packages or build tools
- ❌ No external database
- ✅ Pure HTML + CSS + JavaScript only
