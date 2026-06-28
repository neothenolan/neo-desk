import { readableDate } from "../utils/date.js";

function EntryList({ entries, selectedId, onSelect, onDelete }) {
  if (!entries.length) {
    return (
      <div className="empty-state">
        <h3>No saved entries yet.</h3>
        <p>Write something and press Save. Nothing auto-saves while typing.</p>
      </div>
    );
  }

  return (
    <div className="entry-list">
      {entries.map((entry) => (
        <article
          className={`entry-card ${selectedId === entry.id ? "selected" : ""}`}
          key={entry.id}
          onClick={() => onSelect(entry)}
        >
          <div className="entry-card-top">
            <span>{entry.section}</span>
            {entry.subject && <span>{entry.subject}</span>}
            {entry.tag && <span>#{entry.tag}</span>}
          </div>
          <h3>{entry.title}</h3>
          <p>{entry.body.slice(0, 130)}{entry.body.length > 130 ? "..." : ""}</p>
          <div className="entry-meta">
            <small>{readableDate(entry.createdDate)}</small>
            <small>{entry.createdTime}</small>
          </div>
          <button
            type="button"
            className="delete-mini"
            onClick={(event) => {
              event.stopPropagation();
              onDelete(entry.id);
            }}
          >
            Delete
          </button>
        </article>
      ))}
    </div>
  );
}

export default EntryList;
