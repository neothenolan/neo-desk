import "./styles.css";

const PIN = "4422";
const INACTIVITY_LIMIT = 10 * 60 * 1000;
const entrySections = ["Diary", "Ideas", "School Work", "Goals", "Random Splurge"];
const allSections = [...entrySections, "To Do", "Calendar", "Search"];
const schoolSubjects = ["English", "Maths", "Science", "HASS", "Technologies", "PE", "Other"];
const storageKeys = {
  unlocked: "neoDeskUnlocked",
  entries: "neoDeskEntries",
  todos: "neoDeskTodos",
  lastActivity: "neoDeskLastActivity"
};

const app = document.querySelector("#app");

const state = {
  unlocked: localStorage.getItem(storageKeys.unlocked) === "true",
  activeSection: "Diary",
  activeSubject: "English",
  selectedEntryId: "",
  todoFilter: "All",
  selectedDate: toLocalIsoDate(),
  monthDate: new Date(),
  search: {
    query: "",
    date: ""
  },
  notesDrawerOpen: false,
  dirty: false,
  toast: ""
};

if (Date.now() - Number(localStorage.getItem(storageKeys.lastActivity) || 0) > INACTIVITY_LIMIT) {
  state.unlocked = false;
  localStorage.setItem(storageKeys.unlocked, "false");
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function loadJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getEntries() {
  return loadJson(storageKeys.entries, []).sort((a, b) => b.createdTimestamp - a.createdTimestamp);
}

function setEntries(entries) {
  saveJson(storageKeys.entries, entries.sort((a, b) => b.createdTimestamp - a.createdTimestamp));
}

function getTodos() {
  return loadJson(storageKeys.todos, []).sort((a, b) => b.createdTimestamp - a.createdTimestamp);
}

function setTodos(todos) {
  saveJson(storageKeys.todos, todos.sort((a, b) => b.createdTimestamp - a.createdTimestamp));
}

function createId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function toLocalIsoDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function readableDate(isoDate) {
  if (!isoDate) return "";
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

function nowParts() {
  const now = new Date();
  return {
    createdDate: toLocalIsoDate(now),
    createdTime: now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    createdTimestamp: now.getTime()
  };
}

function markActivity() {
  if (!state.unlocked) return;
  localStorage.setItem(storageKeys.lastActivity, String(Date.now()));
}

function toast(message) {
  state.toast = message;
  render();
  window.setTimeout(() => {
    state.toast = "";
    render();
  }, 2200);
}

function lock(message = "Locked") {
  state.unlocked = false;
  state.selectedEntryId = "";
  localStorage.setItem(storageKeys.unlocked, "false");
  render();
  if (message) toast(message);
}

function unlock() {
  state.unlocked = true;
  localStorage.setItem(storageKeys.unlocked, "true");
  markActivity();
  render();
  toast("Unlocked");
}

function confirmLeaveDirty() {
  if (!state.dirty) return true;
  const ok = window.confirm("You have an unsaved note. Leave this section without saving?");
  if (ok) state.dirty = false;
  return ok;
}

function currentEntries() {
  const entries = getEntries();
  if (state.activeSection === "School Work") {
    return entries.filter((entry) => entry.section === "School Work" && entry.subject === state.activeSubject);
  }
  return entries.filter((entry) => entry.section === state.activeSection);
}

function selectedEntry() {
  return getEntries().find((entry) => entry.id === state.selectedEntryId);
}

function render() {
  app.innerHTML = state.unlocked ? renderDesk() : renderLock();
  if (state.toast) {
    app.insertAdjacentHTML("beforeend", `<div class="toast">${escapeHtml(state.toast)}</div>`);
  }
  bindEvents();
}

function renderLock() {
  return `
    <main class="lock-screen">
      <section class="lock-card">
        <div class="lock-mark">N</div>
        <p class="eyebrow">Private local desk</p>
        <h1>Neo Desk</h1>
        <p class="lock-subtitle">Enter your 4-digit PIN to open your notes, tasks, goals, and school work.</p>
        <form class="pin-form" id="pin-form">
          <input autofocus inputmode="numeric" maxlength="4" placeholder="PIN" type="password" id="pin-input" aria-label="PIN" />
          <button type="submit">Unlock</button>
        </form>
        <p class="form-error" id="pin-error" hidden>Incorrect PIN.</p>
        <p class="privacy-note">Simple local privacy lock only. Your saved data stays in this browser.</p>
      </section>
    </main>
  `;
}

function renderDesk() {
  const entries = getEntries();
  const todos = getTodos();
  const activeTodos = todos.filter((todo) => !todo.completed).length;
  const entryCount = (section) => entries.filter((entry) => entry.section === section).length;

  return `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="sidebar-top">
          <div class="app-logo">N</div>
          <div>
            <h1>Neo Desk</h1>
            <p>Private local workspace</p>
          </div>
        </div>
        <nav class="side-nav" aria-label="Neo Desk sections">
          ${allSections.map((section) => `
            <button type="button" class="${state.activeSection === section ? "active" : ""}" data-section="${escapeHtml(section)}">
              <span>${escapeHtml(section)}</span>
              ${section === "To Do" && activeTodos > 0 ? `<small>${activeTodos}</small>` : ""}
              ${entrySections.includes(section) && entryCount(section) > 0 ? `<small>${entryCount(section)}</small>` : ""}
            </button>
          `).join("")}
        </nav>
        <button type="button" class="lock-button" id="lock-button">Lock</button>
      </aside>
      <main class="workspace">
        <header class="workspace-header">
          <div>
            <h1>${escapeHtml(state.activeSection)}</h1>
            <p class="workspace-subtitle">${workspaceSubtitle()}</p>
          </div>
        </header>
        ${renderActiveView()}
      </main>
    </div>
  `;
}

function workspaceSubtitle() {
  if (state.activeSection === "Diary") return "Daily writing and personal notes.";
  if (state.activeSection === "Ideas") return "Ideas you want to remember.";
  if (state.activeSection === "School Work") return "School notes sorted by subject.";
  if (state.activeSection === "Goals") return "Goals and things you want to work toward.";
  if (state.activeSection === "Random Splurge") return "Private brain dump space.";
  if (state.activeSection === "To Do") return "Tasks you need to remember.";
  if (state.activeSection === "Calendar") return "Find notes by the day you saved them.";
  if (state.activeSection === "Search") return "Search across saved notes.";
  return "";
}

function renderActiveView() {
  if (entrySections.includes(state.activeSection)) return renderEntrySection();
  if (state.activeSection === "To Do") return renderTodos();
  if (state.activeSection === "Calendar") return renderCalendar();
  if (state.activeSection === "Search") return renderSearch();
  return "";
}

function renderEntrySection() {
  const entries = currentEntries();
  const selected = selectedEntry();

  return `
    <section class="entry-workspace focus-workspace">
      ${state.activeSection === "School Work" ? `
        <div class="subject-tabs">
          ${schoolSubjects.map((subject) => `
            <button type="button" class="${state.activeSubject === subject ? "active" : ""}" data-subject="${escapeHtml(subject)}">${escapeHtml(subject)}</button>
          `).join("")}
        </div>
      ` : ""}
      <div class="focus-editor">
        <section class="write-panel focus-write">
          <div class="panel-heading writing-heading">
            <div>
              <h2>${state.activeSection === "Random Splurge" ? "Private text dump" : "New entry"}</h2>
              <p>This saves into ${escapeHtml(state.activeSection)}. Nothing saves until you press Save.</p>
            </div>
            <button type="button" class="quiet-button drawer-button" id="open-notes">
              Open saved notes
              <span>${entries.length}</span>
            </button>
          </div>
          ${renderEntryForm()}
        </section>
      </div>
      ${state.notesDrawerOpen ? renderNotesDrawer(entries, selected) : ""}
    </section>
  `;
}

function renderNotesDrawer(entries, selected) {
  return `
    <div class="drawer-backdrop" id="drawer-backdrop"></div>
    <aside class="notes-drawer" aria-label="Saved notes drawer">
      <div class="drawer-top">
        <div>
          <span class="drawer-kicker">${escapeHtml(state.activeSection)}</span>
          <h2>Saved notes</h2>
          <p>${entries.length} item${entries.length === 1 ? "" : "s"} saved here.</p>
        </div>
        <button type="button" class="quiet-button drawer-close" id="close-notes">Close</button>
      </div>
      <div class="drawer-content">
        <section class="drawer-list">
          ${renderEntryList(entries)}
        </section>
        ${renderReader(selected)}
      </div>
    </aside>
  `;
}

function renderEntryForm() {
  return `
    <form class="entry-form" id="entry-form">
      <label>Title <input id="entry-title" placeholder="Entry title" /></label>
      ${state.activeSection === "School Work" ? `
        <label>
          Subject
          <select id="entry-subject">
            ${schoolSubjects.map((subject) => `<option ${state.activeSubject === subject ? "selected" : ""}>${escapeHtml(subject)}</option>`).join("")}
          </select>
        </label>
      ` : ""}
      <label>
        Body
        <textarea id="entry-body" placeholder="${state.activeSection === "Random Splurge" ? "Dump everything here. No structure needed." : "Write your note here."}"></textarea>
      </label>
      <div class="form-actions">
        <button type="submit">Save</button>
        <button type="button" class="quiet-button" id="clear-entry">Clear</button>
      </div>
    </form>
  `;
}

function renderEntryList(entries) {
  if (!entries.length) {
    return `
      <div class="empty-state">
        <h3>No saved entries yet.</h3>
        <p>Write something and press Save. Nothing auto-saves while typing.</p>
      </div>
    `;
  }

  return `
    <div class="entry-list">
      ${entries.map((entry) => `
        <article class="entry-card ${state.selectedEntryId === entry.id ? "selected" : ""}" data-entry-id="${entry.id}">
          <div class="entry-card-top">
            ${entry.subject ? `<span>${escapeHtml(entry.subject)}</span>` : ""}
            ${!entry.subject ? `<span>${escapeHtml(entry.section)}</span>` : ""}
          </div>
          <h3>${escapeHtml(entry.title)}</h3>
          <p>${escapeHtml(entry.body.slice(0, 130))}${entry.body.length > 130 ? "..." : ""}</p>
          <div class="entry-meta">
            <small>${readableDate(entry.createdDate)}</small>
            <small>${escapeHtml(entry.createdTime)}</small>
          </div>
          <button type="button" class="delete-mini" data-delete-entry="${entry.id}">Delete</button>
        </article>
      `).join("")}
    </div>
  `;
}

function renderReader(entry) {
  if (!entry) {
    return `
      <aside class="reader-panel empty-reader">
        <h3>Reading view</h3>
        <p>Select a saved entry to read it here. Saved entries are locked from editing.</p>
      </aside>
    `;
  }

  return `
    <aside class="reader-panel">
      <div class="reader-labels">
        <span>${escapeHtml(entry.section)}</span>
        ${entry.subject ? `<span>${escapeHtml(entry.subject)}</span>` : ""}
      </div>
      <h2>${escapeHtml(entry.title)}</h2>
      <p class="reader-date">${readableDate(entry.createdDate)} at ${escapeHtml(entry.createdTime)}</p>
      <div class="reader-body">${escapeHtml(entry.body)}</div>
      <p class="locked-note">Locked after saving. Read-only entry.</p>
    </aside>
  `;
}

function renderTodos() {
  const todos = getTodos();
  const visible = todos.filter((todo) => {
    if (state.todoFilter === "Active") return !todo.completed;
    if (state.todoFilter === "Completed") return todo.completed;
    return true;
  });

  return `
    <section class="todo-layout">
      <form class="todo-form" id="todo-form">
        <h2>Add task</h2>
        <label>Task title <input id="todo-title" placeholder="What needs doing?" /></label>
        <label>Optional notes <textarea id="todo-notes" placeholder="Extra details"></textarea></label>
        <label>Optional due date <input id="todo-due" type="date" /></label>
        <button type="submit">Add Task</button>
      </form>
      <div class="todo-panel">
        <div class="todo-filter">
          ${["All", "Active", "Completed"].map((filter) => `
            <button type="button" class="${state.todoFilter === filter ? "active" : ""}" data-todo-filter="${filter}">${filter}</button>
          `).join("")}
        </div>
        <div class="todo-list">
          ${visible.length ? visible.map((todo) => `
            <article class="todo-card ${todo.completed ? "completed" : ""}">
              <label class="todo-check">
                <input type="checkbox" ${todo.completed ? "checked" : ""} data-toggle-todo="${todo.id}" />
                <span>${escapeHtml(todo.title)}</span>
              </label>
              ${todo.notes ? `<p>${escapeHtml(todo.notes)}</p>` : ""}
              ${todo.dueDate ? `<small>Due ${escapeHtml(todo.dueDate)}</small>` : ""}
              <button type="button" class="delete-mini" data-delete-todo="${todo.id}">Delete</button>
            </article>
          `).join("") : `
            <div class="empty-state">
              <h3>No tasks here.</h3>
              <p>Use the form to add a task.</p>
            </div>
          `}
        </div>
      </div>
    </section>
  `;
}

function renderCalendar() {
  const entries = getEntries();
  const month = state.monthDate.getMonth();
  const year = state.monthDate.getFullYear();
  const days = getMonthDays(year, month);
  const entryCounts = entries.reduce((map, entry) => {
    map[entry.createdDate] = (map[entry.createdDate] || 0) + 1;
    return map;
  }, {});
  const selectedEntries = entries.filter((entry) => entry.createdDate === state.selectedDate);

  return `
    <section class="calendar-layout">
      <div class="calendar-card">
        <div class="calendar-top">
          <button type="button" data-month="-1">‹</button>
          <div>
            <span>Month</span>
            <h2>${state.monthDate.toLocaleDateString([], { month: "long", year: "numeric" })}</h2>
          </div>
          <button type="button" data-month="1">›</button>
        </div>
        <div class="calendar-weekdays">
          ${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => `<span>${day}</span>`).join("")}
        </div>
        <div class="calendar-grid">
          ${days.map((day, index) => day ? `
            <button type="button" class="calendar-day ${state.selectedDate === day.iso ? "selected" : ""} ${entryCounts[day.iso] ? "has-entry" : ""}" data-calendar-date="${day.iso}">
              <span>${day.day}</span>
              ${entryCounts[day.iso] ? `<small>${entryCounts[day.iso]} note${entryCounts[day.iso] === 1 ? "" : "s"}</small>` : `<small></small>`}
            </button>
          ` : `<span class="calendar-blank" key="blank-${index}"></span>`).join("")}
        </div>
      </div>
      <div class="date-entries">
        <span class="date-label">Selected date</span>
        <h2>${readableDate(state.selectedDate)}</h2>
        ${selectedEntries.length ? selectedEntries.map((entry) => `
          <button type="button" class="search-result" data-open-entry="${entry.id}">
            <strong>${escapeHtml(entry.title)}</strong>
            <span>${escapeHtml(entry.section)}${entry.subject ? ` / ${escapeHtml(entry.subject)}` : ""}</span>
            <small>${escapeHtml(entry.createdTime)}</small>
          </button>
        `).join("") : `<p class="muted">No entries saved on this date.</p>`}
      </div>
    </section>
  `;
}

function getMonthDays(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1);
  const lastDay = new Date(year, monthIndex + 1, 0);
  const days = [];
  for (let i = 0; i < firstDay.getDay(); i += 1) days.push(null);
  for (let day = 1; day <= lastDay.getDate(); day += 1) {
    days.push({ day, iso: toLocalIsoDate(new Date(year, monthIndex, day)) });
  }
  return days;
}

function renderSearch() {
  const search = state.search;
  const query = search.query.toLowerCase().trim();
  const results = getEntries().filter((entry) => {
    const haystack = [entry.title, entry.body, entry.section, entry.subject].join(" ").toLowerCase();
    return (
      (!query || haystack.includes(query)) &&
      (!search.date || entry.createdDate === search.date)
    );
  });

  return `
    <section class="search-layout">
      <div class="search-controls">
        <label>Search <input id="search-query" value="${escapeHtml(search.query)}" placeholder="Search title, body, or section..." /></label>
        <div class="form-row">
          <label>Date <input id="search-date" type="date" value="${escapeHtml(search.date)}" /></label>
        </div>
      </div>
      <div class="search-results">
        <h2>${results.length} result${results.length === 1 ? "" : "s"}</h2>
        ${results.length ? results.map((entry) => `
          <button type="button" class="search-result" data-open-entry="${entry.id}">
            <strong>${escapeHtml(entry.title)}</strong>
            <span>${escapeHtml(entry.section)}${entry.subject ? ` / ${escapeHtml(entry.subject)}` : ""}</span>
            <small>${escapeHtml(entry.createdDate)} at ${escapeHtml(entry.createdTime)}</small>
          </button>
        `).join("") : `<p class="muted">No matching entries found.</p>`}
      </div>
    </section>
  `;
}

function bindEvents() {
  document.querySelector("#pin-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = document.querySelector("#pin-input");
    const error = document.querySelector("#pin-error");
    if (input.value === PIN) {
      unlock();
    } else {
      error.hidden = false;
      input.value = "";
    }
  });

  document.querySelectorAll("[data-section]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!confirmLeaveDirty()) return;
      state.activeSection = button.dataset.section;
      state.selectedEntryId = "";
      state.notesDrawerOpen = false;
      render();
    });
  });

  document.querySelector("#lock-button")?.addEventListener("click", () => lock("Locked"));

  document.querySelectorAll("[data-subject]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!confirmLeaveDirty()) return;
      state.activeSubject = button.dataset.subject;
      state.selectedEntryId = "";
      state.notesDrawerOpen = false;
      render();
    });
  });

  document.querySelector("#open-notes")?.addEventListener("click", () => {
    state.notesDrawerOpen = true;
    render();
  });

  document.querySelector("#close-notes")?.addEventListener("click", () => {
    state.notesDrawerOpen = false;
    render();
  });

  document.querySelector("#drawer-backdrop")?.addEventListener("click", () => {
    state.notesDrawerOpen = false;
    render();
  });

  document.querySelectorAll(".entry-form input, .entry-form textarea, .entry-form select").forEach((field) => {
    field.addEventListener("input", () => {
      state.dirty = true;
    });
  });

  document.querySelector("#clear-entry")?.addEventListener("click", () => {
    state.dirty = false;
    render();
  });

  document.querySelector("#entry-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = document.querySelector("#entry-title").value.trim();
    const body = document.querySelector("#entry-body").value.trim();
    const section = state.activeSection;
    const subject = section === "School Work" ? document.querySelector("#entry-subject")?.value || state.activeSubject : "";
    if (!title || !body) return toast("Add a title and body first.");

    const entry = { id: createId(), title, body, section, subject, ...nowParts() };
    const nextEntries = [entry, ...getEntries()];
    setEntries(nextEntries);
    state.activeSection = section;
    if (subject) state.activeSubject = subject;
    state.selectedEntryId = entry.id;
    state.dirty = false;
    render();
    toast("Saved");
  });

  document.querySelectorAll("[data-entry-id]").forEach((card) => {
    card.addEventListener("click", () => {
      state.selectedEntryId = card.dataset.entryId;
      state.notesDrawerOpen = true;
      render();
    });
  });

  document.querySelectorAll("[data-delete-entry]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      if (!window.confirm("Are you sure you want to delete this entry? This cannot be undone.")) return;
      setEntries(getEntries().filter((entry) => entry.id !== button.dataset.deleteEntry));
      if (state.selectedEntryId === button.dataset.deleteEntry) state.selectedEntryId = "";
      render();
      toast("Deleted");
    });
  });

  bindTodos();
  bindCalendar();
  bindSearch();
}

function bindTodos() {
  document.querySelector("#todo-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = document.querySelector("#todo-title").value.trim();
    const notes = document.querySelector("#todo-notes").value.trim();
    const dueDate = document.querySelector("#todo-due").value;
    if (!title) return;
    setTodos([{ id: createId(), title, notes, dueDate, completed: false, createdTimestamp: Date.now() }, ...getTodos()]);
    render();
    toast("Task added");
  });

  document.querySelectorAll("[data-todo-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      state.todoFilter = button.dataset.todoFilter;
      render();
    });
  });

  document.querySelectorAll("[data-toggle-todo]").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      setTodos(getTodos().map((todo) => todo.id === checkbox.dataset.toggleTodo ? { ...todo, completed: checkbox.checked } : todo));
      render();
    });
  });

  document.querySelectorAll("[data-delete-todo]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!window.confirm("Are you sure you want to delete this task? This cannot be undone.")) return;
      setTodos(getTodos().filter((todo) => todo.id !== button.dataset.deleteTodo));
      render();
      toast("Task deleted");
    });
  });
}

function bindCalendar() {
  document.querySelectorAll("[data-month]").forEach((button) => {
    button.addEventListener("click", () => {
      const year = state.monthDate.getFullYear();
      const month = state.monthDate.getMonth();
      state.monthDate = new Date(year, month + Number(button.dataset.month), 1);
      render();
    });
  });

  document.querySelectorAll("[data-calendar-date]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedDate = button.dataset.calendarDate;
      render();
    });
  });

  document.querySelectorAll("[data-open-entry]").forEach((button) => {
    button.addEventListener("click", () => {
      const entry = getEntries().find((item) => item.id === button.dataset.openEntry);
      if (!entry) return;
      state.activeSection = entry.section;
      state.activeSubject = entry.subject || state.activeSubject;
      state.selectedEntryId = entry.id;
      state.notesDrawerOpen = true;
      render();
    });
  });
}

function bindSearch() {
  const controls = [
    ["#search-query", "query"],
    ["#search-date", "date"]
  ];

  controls.forEach(([selector, key]) => {
    document.querySelector(selector)?.addEventListener("input", (event) => {
      state.search[key] = event.target.value;
      render();
    });
  });
}

window.addEventListener("beforeunload", (event) => {
  if (!state.dirty) return;
  event.preventDefault();
  event.returnValue = "";
});

["keydown", "mousedown", "mousemove", "scroll", "touchstart", "input", "click"].forEach((eventName) => {
  window.addEventListener(eventName, markActivity, { passive: true });
});

window.setInterval(() => {
  if (!state.unlocked) return;
  if (Date.now() - Number(localStorage.getItem(storageKeys.lastActivity) || 0) > INACTIVITY_LIMIT) {
    lock("Locked after 10 minutes of inactivity.");
  }
}, 5000);

render();
