import React, { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

export default function KanbanBoard() {
  const [taskText, setTaskText] = useState("");
  const [status, setStatus] = useState("todo");
  const [dueDate, setDueDate] = useState("");

  // ---------- Load from localStorage BEFORE first render ----------
  const [tasks, setTasks] = useState(() => {
    const data = localStorage.getItem("kanban-tasks");
    return data
      ? JSON.parse(data)
      : {
          todo: [],
          progress: [],
          done: [],
        };
  });

  const [editingTask, setEditingTask] = useState(null);

  // ---------- Save to localStorage whenever tasks change ----------
  useEffect(() => {
    localStorage.setItem("kanban-tasks", JSON.stringify(tasks));
  }, [tasks]);

  // ---------- Add Task ----------
  const addTask = () => {
    if (!taskText.trim()) return;

    const newTask = {
      id: Date.now().toString(),
      text: taskText,
      due: dueDate || null,
    };

    setTasks({
      ...tasks,
      [status]: [...tasks[status], newTask],
    });

    setTaskText("");
    setDueDate("");
    setStatus("todo");
  };

  // ---------- Delete ----------
  const deleteTask = (column, id) => {
    setTasks({
      ...tasks,
      [column]: tasks[column].filter((t) => t.id !== id),
    });
  };

  // ---------- Drag & Drop ----------
  const onDragEnd = (result) => {
    if (!result.destination) return;

    const sourceCol = result.source.droppableId;
    const destCol = result.destination.droppableId;

    const movingTask = tasks[sourceCol][result.source.index];

    const newSource = [...tasks[sourceCol]];
    newSource.splice(result.source.index, 1);

    const newDest = [...tasks[destCol]];
    newDest.splice(result.destination.index, 0, movingTask);

    setTasks({
      ...tasks,
      [sourceCol]: newSource,
      [destCol]: newDest,
    });
  };

  // ---------- Edit ----------
  const startEditing = (column, task) => {
    setEditingTask({ column, ...task });
  };

  const saveEdit = () => {
    const { column, id, text, due } = editingTask;

    const updated = tasks[column].map((t) =>
      t.id === id ? { ...t, text, due } : t
    );

    setTasks({ ...tasks, [column]: updated });
    setEditingTask(null);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-2xl font-bold mb-4">Kanban Board</h1>

      {/* ---- Inputs ---- */}
      <div className="flex gap-3 mb-6 flex-wrap">
        <input
          className="border p-2 rounded w-60"
          placeholder="Task name..."
          value={taskText}
          onChange={(e) => setTaskText(e.target.value)}
        />

        <input
          type="date"
          className="border p-2 rounded"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />

        <select
          className="border p-2 rounded"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="todo">To Do</option>
          <option value="progress">Progress</option>
          <option value="done">Done</option>
        </select>

        <button
          onClick={addTask}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Add Task
        </button>
      </div>

      {/* ---- Board ---- */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {["todo", "progress", "done"].map((column) => (
            <Droppable droppableId={column} key={column}>
              {(provided) => (
                <div
                  className="bg-white rounded p-4 shadow"
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                >
                  <h2 className="font-semibold mb-3 uppercase">
                    {column === "todo"
                      ? "To Do"
                      : column === "progress"
                      ? "In Progress"
                      : "Done"}
                  </h2>

                  {tasks[column].map((task, index) => (
                    <Draggable key={task.id} draggableId={task.id} index={index}>
                      {(provided) => (
                        <div
                          className="border rounded p-3 mb-3 bg-gray-50"
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                        >
                          <p className="font-medium">{task.text}</p>

                          {task.due && (
                            <p className="text-sm text-gray-500 mt-1">
                              Due: {task.due}
                            </p>
                          )}

                          <div className="flex gap-2 mt-2">
                            <button
                              className="text-blue-600 text-sm"
                              onClick={() => startEditing(column, task)}
                            >
                              Edit
                            </button>

                            <button
                              className="text-red-600 text-sm"
                              onClick={() => deleteTask(column, task.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))}

                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>

      {/* ---- Edit Popup ---- */}
      {editingTask && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white p-5 rounded shadow w-80">
            <h3 className="font-semibold mb-3">Edit Task</h3>

            <input
              className="border p-2 rounded w-full mb-3"
              value={editingTask.text}
              onChange={(e) =>
                setEditingTask({ ...editingTask, text: e.target.value })
              }
            />

            <input
              type="date"
              className="border p-2 rounded w-full mb-3"
              value={editingTask.due || ""}
              onChange={(e) =>
                setEditingTask({ ...editingTask, due: e.target.value })
              }
            />

            <div className="flex justify-end gap-2">
              <button className="px-3 py-1" onClick={() => setEditingTask(null)}>
                Cancel
              </button>

              <button
                className="bg-green-600 text-white px-3 py-1 rounded"
                onClick={saveEdit}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
