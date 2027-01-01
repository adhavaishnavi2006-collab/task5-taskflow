# TaskFlow – Task Management System

A Full Stack Task Management System developed using **Node.js, Express.js, SQLite, HTML, CSS, and JavaScript** as part of the YR NOVATECH Full Stack Development Internship – Task 5.

## Project Description

TaskFlow is a web-based application that helps users create, manage, update, search, and organize tasks through a simple dashboard.

## Technologies Used

- HTML
- CSS
- JavaScript
- Node.js
- Express.js
- SQLite
- Express.js REST API
- Postman

## Features

- Add new tasks
- View all tasks
- Edit existing tasks
- Delete tasks
- Search tasks by title or description
- Filter tasks by status
- Filter tasks by priority
- Task pagination
- Dashboard statistics
- Due dates for tasks
- Responsive user interface

## Task Status

- Pending
- In Progress
- Completed

## Task Priority

- Low
- Medium
- High

## Project Structure

```text
task5/
│
├── database/
│   └── database.js
│
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── routes/
│   └── tasks.js
│
├── .env
├── .gitignore
├── index.js
├── package.json
├── package-lock.json
└── README.md
```

## Installation and Setup

1. Clone the repository:

```bash
git clone https://github.com/adhavaishnavi2006-collab/task5-taskflow.git
```

2. Open the project folder:

```bash
cd task5-taskflow
```

3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

5. Open the application:

```text
http://localhost:3000
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | Get all tasks |
| GET | `/api/tasks/:id` | Get a task by ID |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

## Health Check

```text
GET /api/health
```

## Database

SQLite is used to store task information, including title, description, status, priority, due date, and timestamps.

## Author

**Vaishnavi Adhav**

YR NOVATECH – Full Stack Development Internship

## GitHub Repository

https://github.com/adhavaishnavi2006-collab/task5-taskflow
