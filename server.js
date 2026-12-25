const express = require("express");
const path = require("path");
const { connectDatabase, saveDatabase } = require("./database");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "..", "frontend")));

let db;

function getTask(id) {
  const statement = db.prepare(
    "SELECT id, title, description, status, created_at FROM tasks WHERE id = ?"
  );
  statement.bind([id]);
  const task = statement.step() ? statement.getAsObject() : null;
  statement.free();
  return task;
}

function validId(value) {
  return Number.isInteger(Number(value)) && Number(value) > 0;
}

function validateTask(body, partial = false) {
  const errors = {};
  const result = {};

  if (!partial || Object.hasOwn(body, "title")) {
    if (typeof body.title !== "string" || !body.title.trim()) {
      errors.title = "Title is required.";
    } else if (body.title.trim().length > 100) {
      errors.title = "Title must be 100 characters or fewer.";
    } else {
      result.title = body.title.trim();
    }
  }

  if (!partial || Object.hasOwn(body, "description")) {
    if (body.description === undefined && !partial) {
      result.description = "";
    } else if (typeof body.description !== "string") {
      errors.description = "Description must be text.";
    } else if (body.description.length > 500) {
      errors.description = "Description must be 500 characters or fewer.";
    } else {
      result.description = body.description.trim();
    }
  }

  if (!partial || Object.hasOwn(body, "status")) {
    const status = body.status === undefined && !partial ? "Pending" : body.status;
    if (!["Pending", "Completed"].includes(status)) {
      errors.status = "Status must be Pending or Completed.";
    } else {
      result.status = status;
    }
  }

  return { errors, values: result };
}

// GET all tasks
app.get("/api/tasks", (req, res) => {
  const statement = db.prepare(
    "SELECT id, title, description, status, created_at FROM tasks ORDER BY id DESC"
  );
  const tasks = [];
  while (statement.step()) tasks.push(statement.getAsObject());
  statement.free();
  res.json(tasks);
});

// GET one task
app.get("/api/tasks/:id", (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: "Invalid task ID." });
  const task = getTask(Number(req.params.id));
  if (!task) return res.status(404).json({ error: "Task not found." });
  res.json(task);
});

// CREATE task
app.post("/api/tasks", (req, res) => {
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({ error: "A JSON object is required." });
  }
  const { errors, values } = validateTask(req.body);
  if (Object.keys(errors).length) return res.status(400).json({ errors });

  const statement = db.prepare(
    "INSERT INTO tasks (title, description, status) VALUES (?, ?, ?)"
  );
  statement.run([values.title, values.description, values.status]);
  statement.free();
  saveDatabase(db);

  const created = getTask(db.exec("SELECT last_insert_rowid() AS id")[0].values[0][0]);
  res.status(201).json(created);
});

// UPDATE task
app.put("/api/tasks/:id", (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: "Invalid task ID." });
  const id = Number(req.params.id);
  if (!getTask(id)) return res.status(404).json({ error: "Task not found." });
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({ error: "A JSON object is required." });
  }

  const { errors, values } = validateTask(req.body);
  if (Object.keys(errors).length) return res.status(400).json({ errors });

  const statement = db.prepare(
    "UPDATE tasks SET title = ?, description = ?, status = ? WHERE id = ?"
  );
  statement.run([values.title, values.description, values.status, id]);
  statement.free();
  saveDatabase(db);
  res.json(getTask(id));
});

// DELETE task
app.delete("/api/tasks/:id", (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: "Invalid task ID." });
  const id = Number(req.params.id);
  if (!getTask(id)) return res.status(404).json({ error: "Task not found." });

  const statement = db.prepare("DELETE FROM tasks WHERE id = ?");
  statement.run([id]);
  statement.free();
  saveDatabase(db);
  res.status(200).json({ message: "Task deleted successfully." });
});

app.use("/api", (req, res) => res.status(404).json({ error: "API route not found." }));

connectDatabase()
  .then((database) => {
    db = database;
    app.listen(PORT, () => {
      console.log(`Task Manager running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Could not start database:", error);
    process.exit(1);
  });
