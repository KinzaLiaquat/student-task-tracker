
import { useEffect, useState } from "react";
import "./index.css";

const API = "http://localhost:3000/api/tasks";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [editingId, setEditingId] = useState(null);

  async function loadTasks() {
    try {
      setLoading(true);
      setError("");
      const response = await fetch(API);
      if (!response.ok) throw new Error("Could not load tasks");
      setTasks(await response.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim() || !dueDate) {
      setError("Please enter a title and due date.");
      return;
    }

    const task = { title, description, priority, dueDate, status: "Pending" };

    try {
      const response = await fetch(
        editingId ? `${API}/${editingId}` : API,
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(task),
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not save task");

      setTitle("");
      setDescription("");
      setPriority("Medium");
      setDueDate("");
      setEditingId(null);
      loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  function editTask(task) {
    setEditingId(task.id);
    setTitle(task.title);
    setDescription(task.description || "");
    setPriority(task.priority || "Medium");
    setDueDate(task.dueDate || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteTask(id) {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      const response = await fetch(`${API}/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Could not delete task");
      loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleStatus(task) {
    try {
      const response = await fetch(`${API}/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: task.status === "Completed" ? "Pending" : "Completed",
        }),
      });
      if (!response.ok) throw new Error("Could not update task");
      loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  const visibleTasks = tasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "All" || task.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <main className="app">
      <header className="header">
        <div>
          <p className="eyebrow">STUDENT WORKSPACE</p>
          <h1>My Task Tracker</h1>
          <p className="subtitle">Plan your work. Stay on track.</p>
        </div>
        <div className="total">{tasks.length} Tasks</div>
      </header>

      <section className="form-card">
        <h2>{editingId ? "Edit Task" : "Add New Task"}</h2>
        <form onSubmit={handleSubmit}>
          <label>Task Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter task title" required />

          <label>Description</label>
          <textarea value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Task details..." />

          <div className="form-row">
            <div>
              <label>Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
            <div>
              <label>Due Date</label>
              <input type="date" value={dueDate}
                onChange={(e) => setDueDate(e.target.value)} required />
            </div>
          </div>

          <button className="primary" type="submit">
            {editingId ? "Update Task" : "Add Task"}
          </button>
          {editingId && (
            <button type="button" onClick={() => {
              setEditingId(null);
              setTitle("");
              setDescription("");
              setPriority("Medium");
              setDueDate("");
            }}>Cancel Edit</button>
          )}
        </form>
      </section>

      <section className="tasks-section">
        <div className="tasks-heading">
          <h2>Your Tasks</h2>
          <input placeholder="Search tasks..." value={search}
            onChange={(e) => setSearch(e.target.value)} />
        </div>

        <div className="filters">
          {["All", "Pending", "Completed"].map((item) => (
            <button key={item} className={filter === item ? "active" : ""}
              onClick={() => setFilter(item)}>{item}</button>
          ))}
        </div>

        {error && <p className="error">{error}</p>}
        {loading ? <p>Loading tasks...</p> :
          visibleTasks.length === 0 ? <p className="empty">No tasks found. Add your first task!</p> :
          <div className="task-list">
            {visibleTasks.map((task) => (
              <article className="task-card" key={task.id}>
                <div>
                  <span className={`priority ${task.priority?.toLowerCase()}`}>
                    {task.priority}
                  </span>
                  <h3 className={task.status === "Completed" ? "done" : ""}>
                    {task.title}
                  </h3>
                  <p>{task.description}</p>
                  <small>Due: {task.dueDate} · {task.status}</small>
                </div>
                <div className="actions">
                  <button onClick={() => toggleStatus(task)}>
                    {task.status === "Completed" ? "Undo" : "Complete"}
                  </button>
                  <button onClick={() => editTask(task)}>Edit</button>
                  <button className="delete" onClick={() => deleteTask(task.id)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        }
      </section>
    </main>
  );
}

export default App;
