const navItems = [
  "Diary",
  "To Do",
  "Ideas",
  "School Work",
  "Goals",
  "Random Splurge",
  "Calendar",
  "Search"
];

function Sidebar({ activeSection, onChangeSection, onLock, entryCount, todoCount }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <div className="app-logo">N</div>
        <div>
          <h1>Neo Desk</h1>
          <p>Private local workspace</p>
        </div>
      </div>

      <nav className="side-nav" aria-label="Neo Desk sections">
        {navItems.map((item) => (
          <button
            key={item}
            type="button"
            className={activeSection === item ? "active" : ""}
            onClick={() => onChangeSection(item)}
          >
            <span>{item}</span>
            {item === "To Do" && todoCount > 0 && <small>{todoCount}</small>}
            {item !== "To Do" && item !== "Calendar" && item !== "Search" && entryCount(item) > 0 && (
              <small>{entryCount(item)}</small>
            )}
          </button>
        ))}
      </nav>

      <button type="button" className="lock-button" onClick={onLock}>
        Lock
      </button>
    </aside>
  );
}

export default Sidebar;
