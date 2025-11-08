import React, { useState, useEffect, useRef } from "react";
import "./App.css";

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

  const [newTaskText, setNewTaskText] = useState("");
  // NEW STATE: Stores the ID of the group for which the dialog is open (or null/empty)
  const [groupToAddTaskId, setGroupToAddTaskId] = useState(null); 

  // Find the group object currently being added to
  const currentGroup = groups.find(g => g.id === groupToAddTaskId);
  
  // Ref for focusing the input when the dialog opens
  const inputRef = useRef(null); 

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(groups));
    } catch (e) {
      console.warn("Failed to save todos:", e);
    }
  }, [groups]);
  
  // Use a second useEffect to focus the input when the modal is active
  useEffect(() => {
    if (groupToAddTaskId && inputRef.current) {
      inputRef.current.focus();
    }
  }, [groupToAddTaskId]);


  function addTask() {
    // We get the groupId from the state that tracks the open dialog
    if (!groupToAddTaskId) return; 
    
    const text = newTaskText.trim();
    if (!text) {
      // If no text, just close the dialog
      cancelAdding(); 
      return;
    }
    
    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupToAddTaskId
          ? {
              ...g,
              tasks: [...g.tasks, { id: generateId("t_"), text, done: false }],
            }
          : g
      )
    );
    // Close dialog and clear text after successful add
    cancelAdding();
  }

  function deleteTask(groupId, taskId) {
    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? { ...g, tasks: g.tasks.filter((t) => t.id !== taskId) }
          : g
      )
    );
  }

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

  function addGroup() {
    const name = window.prompt("New group name:");
    if (!name) return;
    setGroups((prev) => [
      ...prev,
      { id: generateId("g_"), name: name.trim(), tasks: [] },
    ]);
  }

  function deleteGroup(groupId) {
    if (!window.confirm("Delete this group and all its tasks?")) return;
    setGroups((prev) => prev.filter((g) => g.id !== groupId));
  }

  // Helper to open the dialog
  const startAdding = (groupId) => {
    setGroupToAddTaskId(groupId);
    setNewTaskText(""); // Always clear text when opening
  };
  
  // Helper to close the dialog
  const cancelAdding = () => {
    setGroupToAddTaskId(null);
    setNewTaskText("");
  };

  return (
    <div className="app-container">
      <div className="app-header">
        <h1>Abdu's Task List</h1>
        <button className="btn btn-primary" onClick={addGroup}>
          + Add New Board
        </button>
      </div>

      {groups.length === 0 ? (
        <p className="empty-state-message">No task boards yet — add one to get started!</p>
      ) : (
        <div className="groups-grid">
          {groups.map((group) => (
            <div key={group.id} className="card group-card">
              <div className="group-header">
                <h2>{group.name}</h2>
                <div className="controls">
                  <button
                    title="Delete group"
                    className="btn btn-delete-group"
                    onClick={() => deleteGroup(group.id)}
                  >
                    ×
                  </button>
                </div>
              </div>

              <div className="task-list-section">
                {group.tasks.length === 0 ? (
                  <p className="empty-group-message">No tasks here yet.</p>
                ) : (
                  <ul className="task-list">
                    {group.tasks.map((task) => (
                      <li key={task.id} className="task-item">
                        <label className="checkbox-container">
                          <input
                            type="checkbox"
                            checked={task.done}
                            onChange={() => toggleDone(group.id, task.id)}
                          />
                          <span className="checkmark"></span>
                          <span className={`task-text ${task.done ? 'done-text' : ''}`}> 
                            {task.text}
                          </span>
                        </label>
                        <button
                          title="Delete task"
                          className="btn btn-delete-task"
                          onClick={() => deleteTask(group.id, task.id)}
                        >
                          ✕
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Only the "Add New Task" button is visible inside the card */}
              <div className="add-task-placeholder">
                <button
                  className="btn btn-add-placeholder"
                  onClick={() => startAdding(group.id)}
                >
                  + Add New Task
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* 2. RENDER THE DIALOG MODAL CONDITIONALLY */}
      {groupToAddTaskId && currentGroup && (
        <div className="dialog-backdrop" onClick={cancelAdding}>
          <div className="dialog-content" onClick={e => e.stopPropagation()}>
            <div className="dialog-header">
              <h2>Add Task to "{currentGroup.name}"</h2>
              <button className="btn btn-cancel-task" onClick={cancelAdding}>✕</button>
            </div>
            
            <div className="dialog-body">
              <input
                ref={inputRef} // Apply ref for auto-focus
                type="text"
                placeholder="Enter your task description..."
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") addTask();
                  if (e.key === "Escape") cancelAdding();
                }}
                className="task-input-dialog"
              />
            </div>

            <div className="dialog-footer">
              <button
                className="btn btn-primary"
                onClick={addTask}
                disabled={!newTaskText.trim()}
              >
                Add Task
              </button>
              <button
                className="btn btn-secondary"
                onClick={cancelAdding}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}