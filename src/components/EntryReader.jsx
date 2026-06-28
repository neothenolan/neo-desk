import { readableDate } from "../utils/date.js";

function EntryReader({ entry }) {
  if (!entry) {
    return (
      <aside className="reader-panel empty-reader">
        <h3>Reading view</h3>
        <p>Select a saved entry to read it here. Saved entries are locked from editing.</p>
      </aside>
    );
  }

  return (
    <aside className="reader-panel">
      <div className="reader-labels">
        <span>{entry.section}</span>
        {entry.subject && <span>{entry.subject}</span>}
        {entry.tag && <span>#{entry.tag}</span>}
      </div>
      <h2>{entry.title}</h2>
      <p className="reader-date">
        {readableDate(entry.createdDate)} at {entry.createdTime}
      </p>
      <div className="reader-body">{entry.body}</div>
      <p className="locked-note">Locked after saving. Read-only entry.</p>
    </aside>
  );
}

export default EntryReader;
