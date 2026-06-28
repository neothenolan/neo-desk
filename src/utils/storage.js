export const STORAGE_KEYS = {
  unlocked: "neoDeskUnlocked",
  entries: "neoDeskEntries",
  todos: "neoDeskTodos",
  lastActivity: "neoDeskLastActivity"
};

const safeParse = (value, fallback) => {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

export const loadEntries = () => safeParse(localStorage.getItem(STORAGE_KEYS.entries), []);
export const saveEntries = (entries) => {
  localStorage.setItem(STORAGE_KEYS.entries, JSON.stringify(entries));
};

export const loadTodos = () => safeParse(localStorage.getItem(STORAGE_KEYS.todos), []);
export const saveTodos = (todos) => {
  localStorage.setItem(STORAGE_KEYS.todos, JSON.stringify(todos));
};

export const isUnlocked = () => localStorage.getItem(STORAGE_KEYS.unlocked) === "true";
export const setUnlocked = (value) => {
  localStorage.setItem(STORAGE_KEYS.unlocked, value ? "true" : "false");
};

export const getLastActivity = () => Number(localStorage.getItem(STORAGE_KEYS.lastActivity) || 0);
export const setLastActivity = (timestamp = Date.now()) => {
  localStorage.setItem(STORAGE_KEYS.lastActivity, String(timestamp));
};
