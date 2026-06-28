import { useMemo, useState } from "react";

function TodoList({ todos, onAddTodo, onUpdateTodo, onDeleteTodo }) {
  const [filter, setFilter] = useState("All");
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [dueDate, setDueDate] = useState("");

  const visibleTodos = useMemo(() => {
    if (filter === "Active") return todos.filter((todo) => !todo.completed);
    if (filter === "Completed") return todos.filter((todo) => todo.completed);
    return todos;
  }, [todos, filter]);

  const submitTodo = (event) => {
    event.preventDefault();
    if (!title.trim()) return;

    onAddTodo({
      title: title.trim(),
      notes: notes.trim(),
      dueDate
    });

    setTitle("");
    setNotes("");
    setDueDate("");
  };

  return (
    <section className="todo-layout">
      <form className="todo-form" onSubmit={submitTodo}>
        <h2>Add task</h2>
        <label>
          Task title
          <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What needs doing?" />
        </label>
        <label>
          Optional notes
          <textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Extra details" />
        </label>
        <label>
          Optional due date
          <input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
        </label>
        <button type="submit" disabled={!title.trim()}>
          Add Task
        </button>
      </form>

      <div className="todo-panel">
        <div className="todo-filter">
          {["All", "Active", "Completed"].map((item) => (
            <button
              key={item}
              type="button"
              className={filter === item ? "active" : ""}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="todo-list">
          {!visibleTodos.length && (
            <div className="empty-state">
              <h3>No tasks here.</h3>
              <p>Use the form to add a task.</p>
            </div>
          )}

          {visibleTodos.map((todo) => (
            <article className={`todo-card ${todo.completed ? "completed" : ""}`} key={todo.id}>
              <label className="todo-check">
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={(event) => onUpdateTodo(todo.id, { completed: event.target.checked })}
                />
                <span>{todo.title}</span>
              </label>
              {todo.notes && <p>{todo.notes}</p>}
              {todo.dueDate && <small>Due {todo.dueDate}</small>}
              <button type="button" className="delete-mini" onClick={() => onDeleteTodo(todo.id)}>
                Delete
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default TodoList;
