import React, { useState, useEffect } from "react";

/**
 * Todo List App with Groups
 * - Groups: an array of { id, name, tasks: [{ id, text, done }] }
 * - Features included: add task (per group), delete task, toggle complete
 * - Persists to localStorage under key "todo_groups_v1"
 *
 * Usage:
 * 1. Save as App.jsx
 * 2. In index.js: import App from "./App"; ReactDOM.render(<App />, root)
 */

const STORAGE_KEY = "todo_groups_v1";

const sampleGroups = [
  {
    id: "g1",
    name: "Personal",
    tasks: [
      { id: "t1", text: "Buy groceries", done: false },
      { id: "t2", text: "Call mom", done: true },
    ],
  },
  {
    id: "g2",
    name: "Work",
    tasks: [{ id: "t3", text: "Finish report", done: false }],
  },
];

function generateId(prefix = "") {
  return `${prefix}${Date.now().toString(36)}${Math.floor(
    Math.random() * 1000
  )}`;
}

export default function App() {
  const [groups, setGroups] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : sampleGroups;
    } catch {
      return sampleGroups;
    }
  });

  // Temporary controlled inputs for adding tasks per group
  const [newTaskText, setNewTaskText] = useState({}); // { [groupId]: text }

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(groups));
    } catch (e) {
      console.warn("Failed to save todos:", e);
    }
  }, [groups]);

  // Add a new task to a group
  function addTask(groupId) {
    const text = (newTaskText[groupId] || "").trim();
    if (!text) return;
    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? {
              ...g,
              tasks: [...g.tasks, { id: generateId("t_"), text, done: false }],
            }
          : g
      )
    );
    setNewTaskText((prev) => ({ ...prev, [groupId]: "" }));
  }

  // Delete a task from a group
  function deleteTask(groupId, taskId) {
    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? { ...g, tasks: g.tasks.filter((t) => t.id !== taskId) }
          : g
      )
    );
  }

  // Toggle done
  function toggleDone(groupId, taskId) {
    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? {
              ...g,
              tasks: g.tasks.map((t) =>
                t.id === taskId ? { ...t, done: !t.done } : t
              ),
            }
          : g
      )
    );
  }

  // Add a new group
  function addGroup() {
    const name = prompt("New group name:");
    if (!name) return;
    setGroups((prev) => [
      ...prev,
      { id: generateId("g_"), name: name.trim(), tasks: [] },
    ]);
  }

  // Delete a group
  function deleteGroup(groupId) {
    if (!window.confirm("Delete this group and all its tasks?")) return;
    setGroups((prev) => prev.filter((g) => g.id !== groupId));
  }

  // Simple inline styles for clarity (replace with CSS file if you prefer)
  const styles = {
    container: {
      maxWidth: 900,
      margin: "24px auto",
      fontFamily: "system-ui, Arial",
      padding: 12,
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 12,
    },
    groupsGrid: {
      display: "grid",
      gap: 16,
      gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    },
    card: {
      background: "#fff",
      padding: 12,
      borderRadius: 8,
      boxShadow: "0 6px 18px rgba(0,0,0,0.06)",
    },
    groupHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 8,
    },
    taskItem: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "6px 0",
      borderBottom: "1px solid rgba(0,0,0,0.04)",
    },
    controls: { display: "flex", gap: 8, alignItems: "center" },
    input: {
      flex: 1,
      padding: "6px 8px",
      borderRadius: 6,
      border: "1px solid #ddd",
    },
    smallBtn: {
      padding: "6px 8px",
      borderRadius: 6,
      border: "1px solid #ccc",
      cursor: "pointer",
      background: "white",
    },
    doneText: { textDecoration: "line-through", color: "#666" },
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={{ margin: 0 }}>TodoList — Groups</h1>
        <div>
          <button style={styles.smallBtn} onClick={addGroup}>
            Add Group
          </button>
        </div>
      </div>

      {groups.length === 0 ? (
        <p>No groups yet — add one to get started.</p>
      ) : (
        <div style={styles.groupsGrid}>
          {groups.map((group) => (
            <div key={group.id} style={styles.card}>
              <div style={styles.groupHeader}>
                <strong>{group.name}</strong>
                <div style={styles.controls}>
                  <button
                    title="Delete group"
                    style={styles.smallBtn}
                    onClick={() => deleteGroup(group.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div>
                {group.tasks.length === 0 ? (
                  <p style={{ margin: "6px 0 12px 0", color: "#666" }}>
                    No tasks — add one below.
                  </p>
                ) : (
                  <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                    {group.tasks.map((task) => (
                      <li key={task.id} style={styles.taskItem}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={task.done}
                            onChange={() => toggleDone(group.id, task.id)}
                          />
                          <span style={task.done ? styles.doneText : {}}>
                            {task.text}
                          </span>
                        </div>
                        <div>
                          <button
                            title="Delete task"
                            style={styles.smallBtn}
                            onClick={() => deleteTask(group.id, task.id)}
                          >
                            ✕
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                <input
                  placeholder={`Add task to "${group.name}"`}
                  value={newTaskText[group.id] || ""}
                  onChange={(e) =>
                    setNewTaskText((prev) => ({
                      ...prev,
                      [group.id]: e.target.value,
                    }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") addTask(group.id);
                  }}
                  style={styles.input}
                />
                <button
                  style={styles.smallBtn}
                  onClick={() => addTask(group.id)}
                >
                  Add
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
