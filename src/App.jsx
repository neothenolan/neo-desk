import { useCallback, useEffect, useMemo, useState } from "react";
import CalendarView from "./components/CalendarView.jsx";
import EntryForm from "./components/EntryForm.jsx";
import EntryList from "./components/EntryList.jsx";
import EntryReader from "./components/EntryReader.jsx";
import LockScreen from "./components/LockScreen.jsx";
import SearchView from "./components/SearchView.jsx";
import Sidebar from "./components/Sidebar.jsx";
import TodoList from "./components/TodoList.jsx";
import { createId, nowParts } from "./utils/date.js";
import {
  getLastActivity,
  isUnlocked,
  loadEntries,
  loadTodos,
  saveEntries,
  saveTodos,
  setLastActivity,
  setUnlocked
} from "./utils/storage.js";

const INACTIVITY_LIMIT = 10 * 60 * 1000;
const schoolSubjects = ["English", "Maths", "Science", "HASS", "Technologies", "PE", "Other"];
const entrySections = ["Diary", "Ideas", "School Work", "Goals", "Random Splurge"];

function App() {
  const [unlocked, setUnlockedState] = useState(() => {
    const lastActivity = getLastActivity();
    const stillActive = Date.now() - lastActivity < INACTIVITY_LIMIT;
    return isUnlocked() && stillActive;
  });
  const [entries, setEntries] = useState(() => loadEntries().sort((a, b) => b.createdTimestamp - a.createdTimestamp));
  const [todos, setTodos] = useState(() => loadTodos().sort((a, b) => b.createdTimestamp - a.createdTimestamp));
  const [activeSection, setActiveSection] = useState("Diary");
  const [activeSubject, setActiveSubject] = useState("English");
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [unsavedNote, setUnsavedNote] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = useCallback((message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  }, []);

  const lockApp = useCallback((message) => {
    setUnlocked(false);
    setUnlockedState(false);
    setSelectedEntry(null);
    if (message) setToast(message);
  }, []);

  const unlockApp = () => {
    setUnlocked(true);
    setLastActivity();
    setUnlockedState(true);
    showToast("Unlocked");
  };

  const markActivity = useCallback(() => {
    if (!unlocked) return;
    setLastActivity();
  }, [unlocked]);

  useEffect(() => {
    if (!unlocked) return undefined;

    const events = ["keydown", "mousedown", "mousemove", "scroll", "touchstart", "input", "click"];
    events.forEach((eventName) => window.addEventListener(eventName, markActivity, { passive: true }));

    const interval = window.setInterval(() => {
      if (Date.now() - getLastActivity() >= INACTIVITY_LIMIT) {
        lockApp("Locked after 10 minutes of inactivity.");
      }
    }, 5000);

    return () => {
      events.forEach((eventName) => window.removeEventListener(eventName, markActivity));
      window.clearInterval(interval);
    };
  }, [unlocked, markActivity, lockApp]);

  useEffect(() => {
    const beforeUnload = (event) => {
      if (!unsavedNote) return;
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, [unsavedNote]);

  const persistEntries = (nextEntries) => {
    const sorted = nextEntries.sort((a, b) => b.createdTimestamp - a.createdTimestamp);
    setEntries(sorted);
    saveEntries(sorted);
  };

  const persistTodos = (nextTodos) => {
    const sorted = nextTodos.sort((a, b) => b.createdTimestamp - a.createdTimestamp);
    setTodos(sorted);
    saveTodos(sorted);
  };

  const saveEntry = (entryData) => {
    const newEntry = {
      id: createId(),
      ...entryData,
      ...nowParts()
    };

    persistEntries([newEntry, ...entries]);
    setSelectedEntry(newEntry);
    setActiveSection(newEntry.section);
    if (newEntry.subject) setActiveSubject(newEntry.subject);
    showToast("Saved");
  };

  const deleteEntry = (id) => {
    const confirmed = window.confirm("Are you sure you want to delete this entry? This cannot be undone.");
    if (!confirmed) return;

    const nextEntries = entries.filter((entry) => entry.id !== id);
    persistEntries(nextEntries);
    if (selectedEntry?.id === id) setSelectedEntry(null);
    showToast("Deleted");
  };

  const addTodo = (todoData) => {
    const newTodo = {
      id: createId(),
      ...todoData,
      completed: false,
      createdTimestamp: Date.now()
    };

    persistTodos([newTodo, ...todos]);
    showToast("Task added");
  };

  const updateTodo = (id, updates) => {
    persistTodos(todos.map((todo) => (todo.id === id ? { ...todo, ...updates } : todo)));
  };

  const deleteTodo = (id) => {
    const confirmed = window.confirm("Are you sure you want to delete this task? This cannot be undone.");
    if (!confirmed) return;
    persistTodos(todos.filter((todo) => todo.id !== id));
    showToast("Task deleted");
  };

  const changeSection = (section) => {
    if (unsavedNote) {
      const confirmed = window.confirm("You have an unsaved note. Leave this section without saving?");
      if (!confirmed) return;
      setUnsavedNote(false);
    }

    setActiveSection(section);
    setSelectedEntry(null);
  };

  const openEntry = (entry) => {
    setSelectedEntry(entry);
    setActiveSection(entry.section);
    if (entry.subject) setActiveSubject(entry.subject);
  };

  const currentEntries = useMemo(() => {
    if (activeSection === "School Work") {
      return entries.filter((entry) => entry.section === "School Work" && entry.subject === activeSubject);
    }

    return entries.filter((entry) => entry.section === activeSection);
  }, [activeSection, activeSubject, entries]);

  const activeTodoCount = todos.filter((todo) => !todo.completed).length;
  const countEntries = (section) => entries.filter((entry) => entry.section === section).length;

  if (!unlocked) {
    return (
      <>
        <LockScreen onUnlock={unlockApp} />
        {toast && <div className="toast">{toast}</div>}
      </>
    );
  }

  return (
    <div className="app-shell">
      <Sidebar
        activeSection={activeSection}
        onChangeSection={changeSection}
        onLock={() => lockApp("Locked")}
        entryCount={countEntries}
        todoCount={activeTodoCount}
      />

      <main className="workspace">
        <header className="workspace-header">
          <div>
            <p className="eyebrow">Local only</p>
            <h1>{activeSection}</h1>
          </div>
          <div className="header-stat">
            <strong>{entries.length}</strong>
            <span>saved entries</span>
          </div>
        </header>

        {entrySections.includes(activeSection) && (
          <section className="entry-workspace">
            {activeSection === "School Work" && (
              <div className="subject-tabs">
                {schoolSubjects.map((subject) => (
                  <button
                    type="button"
                    key={subject}
                    className={activeSubject === subject ? "active" : ""}
                    onClick={() => {
                      setActiveSubject(subject);
                      setSelectedEntry(null);
                    }}
                  >
                    {subject}
                  </button>
                ))}
              </div>
            )}

            <div className="entry-grid">
              <section className="write-panel">
                <div className="panel-heading">
                  <h2>{activeSection === "Random Splurge" ? "Private text dump" : "New entry"}</h2>
                  <p>Saved entries lock after saving. Nothing saves until you press Save.</p>
                </div>
                <EntryForm
                  activeSection={activeSection}
                  activeSubject={activeSubject}
                  onSave={saveEntry}
                  onDirtyChange={setUnsavedNote}
                />
              </section>

              <section className="saved-panel">
                <div className="panel-heading">
                  <h2>Saved</h2>
                  <p>{currentEntries.length} item{currentEntries.length === 1 ? "" : "s"}</p>
                </div>
                <EntryList
                  entries={currentEntries}
                  selectedId={selectedEntry?.id}
                  onSelect={setSelectedEntry}
                  onDelete={deleteEntry}
                />
              </section>

              <EntryReader entry={selectedEntry} />
            </div>
          </section>
        )}

        {activeSection === "To Do" && (
          <TodoList todos={todos} onAddTodo={addTodo} onUpdateTodo={updateTodo} onDeleteTodo={deleteTodo} />
        )}

        {activeSection === "Calendar" && <CalendarView entries={entries} onOpenEntry={openEntry} />}

        {activeSection === "Search" && <SearchView entries={entries} onOpenEntry={openEntry} />}
      </main>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

export default App;
