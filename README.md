# Task Management System

A full-stack CRUD application. Users can create, view, edit and delete tasks. The frontend communicates with an Express API, and the API stores records in a persistent SQLite database.

## Features

- Create, read, update and delete tasks
- SQLite database designed with a `tasks` table
- Server-side input validation
- JSON API responses and appropriate HTTP status codes
- Data persists after the server restarts
- Responsive browser interface

## Technology stack

- HTML, CSS and JavaScript
- Node.js and Express
- SQLite using `sql.js`

## Requirements

Install Node.js (LTS version recommended).

## Run locally

1. Open a terminal in the `backend` folder.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the server:

   ```bash
   npm start
   ```

4. Open http://localhost:3000 in your browser.

The `tasks.db` SQLite file is created automatically in the `backend` folder the first time the server starts. It is updated whenever a task is created, edited or deleted.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/tasks` | List all tasks |
| GET | `/api/tasks/:id` | Get one task |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Replace/update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

### Example POST body

```json
{
  "title": "Finish internship project",
  "description": "Test the CRUD features",
  "status": "Pending"
}
```

Valid statuses are `Pending` and `Completed`. Titles are required and limited to 100 characters. Descriptions are limited to 500 characters.

## Test persistence

1. Add a task in the browser.
2. Stop the server with `Ctrl + C`.
3. Start it again using `npm start`.
4. Refresh the browser. The task should still be there.

## Database schema

```sql
CREATE TABLE tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Pending',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

## Notes for reviewers

Run the app locally by following the instructions above. The SQLite database file is generated on first run and is intentionally not required to be committed to GitHub.
