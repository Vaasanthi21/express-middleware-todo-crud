import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import rateLimiter from "../middleware/rateLimiter.middleware.js";
import validateTodo from "../middleware/validateTodo.middleware.js";

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, "..", "db.json");

function readDB() {
  try {
    const raw = fs.readFileSync(dbPath, "utf-8");
    const data = JSON.parse(raw || "{}");
    if (!data.todos || !Array.isArray(data.todos)) {
      data.todos = [];
    }
    return data;
  } catch {
    const init = { todos: [] };
    fs.writeFileSync(dbPath, JSON.stringify(init, null, 2), "utf-8");
    return init;
  }
}

function writeDB(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), "utf-8");
}

function nextId(todos) {
  if (todos.length === 0) return 1;
  return Math.max(...todos.map(t => Number(t.id))) + 1;
}

// Create
router.post("/add", validateTodo, (req, res) => {
  const { title } = req.body;
  const db = readDB();

  const newTodo = {
    id: nextId(db.todos),
    title,
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.todos.push(newTodo);
  writeDB(db);

  return res.status(201).json(newTodo);
});

// Read all (rate-limited)
router.get("/", rateLimiter, (req, res) => {
  const db = readDB();
  return res.status(200).json(db.todos);
});

// Read single
router.get("/:todoId", (req, res) => {
  const { todoId } = req.params;
  const db = readDB();
  const todo = db.todos.find(t => String(t.id) === String(todoId));

  if (!todo) return res.status(404).json({ error: "Todo not found" });
  return res.status(200).json(todo);
});

// Update
router.put("/update/:todoId", (req, res) => {
  const { todoId } = req.params;
  const { title, completed } = req.body;

  const db = readDB();
  const idx = db.todos.findIndex(t => String(t.id) === String(todoId));
  if (idx === -1) return res.status(404).json({ error: "Todo not found" });

  if (title !== undefined) {
    if (typeof title !== "string" || title.trim().length === 0) {
      return res.status(400).json({ error: "Invalid 'title' value" });
    }
    db.todos[idx].title = title.trim();
  }

  if (completed !== undefined) {
    if (typeof completed !== "boolean") {
      return res.status(400).json({ error: "Invalid 'completed' value" });
    }
    db.todos[idx].completed = completed;
  }

  db.todos[idx].updatedAt = new Date().toISOString();
  writeDB(db);

  return res.status(200).json(db.todos[idx]);
});

// Delete
router.delete("/delete/:todoId", (req, res) => {
  const { todoId } = req.params;
  const db = readDB();
  const idx = db.todos.findIndex(t => String(t.id) === String(todoId));
  if (idx === -1) return res.status(404).json({ error: "Todo not found" });

  const removed = db.todos.splice(idx, 1)[0];
  writeDB(db);

  return res.status(200).json({ message: "Todo deleted", todo: removed });
});

export default router;
