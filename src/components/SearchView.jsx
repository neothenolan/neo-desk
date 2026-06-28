import React from "react";

const entrySections = ["All", "Diary", "Ideas", "School Work", "Goals", "Random Splurge"];
const schoolSubjects = ["All", "English", "Maths", "Science", "HASS", "Technologies", "PE", "Other"];

function SearchView({ entries, onOpenEntry }) {
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("All");
  const [subject, setSubject] = React.useState("All");
  const [date, setDate] = React.useState("");
  const [tag, setTag] = React.useState("");

  const normalizedQuery = query.toLowerCase().trim();
  const normalizedTag = tag.toLowerCase().trim();

  const results = entries.filter((entry) => {
    const haystack = [
      entry.title,
      entry.body,
      entry.section,
      entry.subject,
      entry.tag
    ].join(" ").toLowerCase();

    const matchesQuery = !normalizedQuery || haystack.includes(normalizedQuery);
    const matchesCategory = category === "All" || entry.section === category;
    const matchesSubject = subject === "All" || entry.subject === subject;
    const matchesDate = !date || entry.createdDate === date;
    const matchesTag = !normalizedTag || (entry.tag || "").toLowerCase().includes(normalizedTag);

    return matchesQuery && matchesCategory && matchesSubject && matchesDate && matchesTag;
  });

  return (
    <section className="search-layout">
      <div className="search-controls">
        <label>
          Search
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Title, body, category, tag..." />
        </label>

        <div className="form-row">
          <label>
            Category
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              {entrySections.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>
            Subject
            <select value={subject} onChange={(event) => setSubject(event.target.value)}>
              {schoolSubjects.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        </div>

        <div className="form-row">
          <label>
            Date
            <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </label>
          <label>
            Tag
            <input value={tag} onChange={(event) => setTag(event.target.value)} placeholder="Optional tag filter" />
          </label>
        </div>
      </div>

      <div className="search-results">
        <h2>{results.length} result{results.length === 1 ? "" : "s"}</h2>
        {!results.length && <p className="muted">No matching entries found.</p>}

        {results.map((entry) => (
          <button key={entry.id} type="button" className="search-result" onClick={() => onOpenEntry(entry)}>
            <strong>{entry.title}</strong>
            <span>{entry.section}{entry.subject ? ` • ${entry.subject}` : ""}{entry.tag ? ` • #${entry.tag}` : ""}</span>
            <small>{entry.createdDate} at {entry.createdTime}</small>
          </button>
        ))}
      </div>
    </section>
  );
}

export default SearchView;
