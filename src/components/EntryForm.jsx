import { useEffect, useState } from "react";

const entrySections = ["Diary", "Ideas", "School Work", "Goals", "Random Splurge"];
const schoolSubjects = ["English", "Maths", "Science", "HASS", "Technologies", "PE", "Other"];

function EntryForm({ activeSection, activeSubject, onSave, onDirtyChange }) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tag, setTag] = useState("");
  const [section, setSection] = useState(activeSection);
  const [subject, setSubject] = useState(activeSubject || "English");

  const isDirty = title.trim() || body.trim() || tag.trim();

  useEffect(() => {
    setSection(activeSection);
  }, [activeSection]);

  useEffect(() => {
    setSubject(activeSubject || "English");
  }, [activeSubject]);

  useEffect(() => {
    onDirtyChange(Boolean(isDirty));
  }, [isDirty, onDirtyChange]);

  const clearForm = () => {
    setTitle("");
    setBody("");
    setTag("");
    onDirtyChange(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!title.trim() || !body.trim()) return;

    onSave({
      title: title.trim(),
      body: body.trim(),
      tag: tag.trim(),
      section,
      subject: section === "School Work" ? subject : ""
    });

    clearForm();
  };

  return (
    <form className="entry-form" onSubmit={handleSubmit}>
      <div className="form-row">
        <label>
          Title
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Entry title"
          />
        </label>

        <label>
          Tag
          <input
            value={tag}
            onChange={(event) => setTag(event.target.value)}
            placeholder="Optional tag"
          />
        </label>
      </div>

      <div className="form-row">
        <label>
          Category
          <select value={section} onChange={(event) => setSection(event.target.value)}>
            {entrySections.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>

        {section === "School Work" && (
          <label>
            Subject
            <select value={subject} onChange={(event) => setSubject(event.target.value)}>
              {schoolSubjects.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        )}
      </div>

      <label>
        Body
        <textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder={
            activeSection === "Random Splurge"
              ? "Dump everything here. No structure needed."
              : "Write your note here."
          }
        />
      </label>

      <div className="form-actions">
        <button type="submit" disabled={!title.trim() || !body.trim()}>
          Save
        </button>
        <button type="button" className="quiet-button" onClick={clearForm} disabled={!isDirty}>
          Clear
        </button>
      </div>
    </form>
  );
}

export default EntryForm;
