# TaskFlow — JWT Task Management System

Version: **1.0.0**

A full-stack task manager built for the SPA security and REST API assignment. It includes React, Express, SQLite, JWT authentication, password hashing, protected API routes, validation, and CRUD operations.

## Requirements

- Node.js 20 LTS or newer (npm included)
- Kali Linux, Ubuntu, Windows, or macOS
- Internet connection for the first dependency installation

Check versions:

```bash
node --version
npm --version
```

## 1. Configure the backend

```bash
cd TaskFlow/backend
npm install
cp .env.example .env
```

Generate a strong JWT secret (Linux/macOS):

```bash
openssl rand -hex 32
```

Edit `backend/.env` and replace `JWT_SECRET` with the generated value. Keep `.env` private and never upload it to GitHub. The SQLite database is created automatically on first backend start.

Example `.env`:

```env
PORT=4000
NODE_ENV=development
FRONTEND_ORIGIN=http://localhost:5173
JWT_SECRET=paste_your_64_character_hex_secret_here
JWT_EXPIRES_IN=2h
DATABASE_FILE=./data/taskflow.sqlite
```

Start backend:

```bash
npm run dev
```

Health check in a second terminal:

```bash
curl http://localhost:4000/api/health
```

Expected response:

```json
{"status":"ok","service":"TaskFlow API"}
```

## 2. Configure the frontend

Open a second terminal from the project root:

```bash
cd TaskFlow/frontend
npm install
cp .env.example .env
npm run dev
```

Open **http://localhost:5173**.

## 3. Use the application

1. Select **Create an account**.
2. Enter your name, email, and a password of at least 8 characters.
3. The backend hashes the password and returns a signed JWT.
4. The frontend stores the JWT in JavaScript memory and adds `Authorization: Bearer <token>` to protected API requests.
5. Create, edit, complete, search, filter, and delete tasks.
6. Sign out using the icon at the bottom of the sidebar.

**Session behavior:** The token is intentionally not persisted in localStorage or sessionStorage. Refreshing the page clears the in-memory token and requires the user to sign in again. This is a deliberate security/usability trade-off for this assignment. For a production deployment requiring persistent sessions, consider a Secure, HttpOnly, SameSite cookie with CSRF protection and HTTPS.

## 4. API reference

All task endpoints require `Authorization: Bearer <JWT>`.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/signup` | Register |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user |
| GET | `/api/tasks` | List signed-in user's tasks |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Replace task fields |
| PATCH | `/api/tasks/:id` | Update task fields/status |
| DELETE | `/api/tasks/:id` | Delete task |
| GET | `/api/health` | Health check |

Example task JSON:

```json
{
  "title": "Finish assignment",
  "description": "Complete the SPA security report",
  "dueDate": "2026-12-20"
}
```

## 5. Database

SQLite database file: `backend/data/taskflow.sqlite` (created automatically).

Tables:
- `users`: unique email, name, bcrypt password hash.
- `tasks`: user-owned task data, due date, completion status, timestamps.

Foreign keys and cascading deletion are enabled. Each task query is scoped to the authenticated user's ID to prevent users from accessing another user's tasks.

## 6. Security notes

- Passwords are hashed with bcrypt (12 rounds); plaintext passwords are never stored.
- JWT is signed using a secret supplied by an environment variable.
- JWT expiration is configured using `JWT_EXPIRES_IN`.
- Protected routes verify the JWT on the server.
- Zod validates request payloads on the server; HTML form constraints provide a second client-side layer.
- Helmet sets common HTTP security headers.
- Authentication endpoints have rate limiting.
- CORS permits the configured frontend origin only.
- The frontend keeps the access token in memory, not browser localStorage.
- The API returns generic authentication errors and never returns password hashes.

## 7. Build the frontend

```bash
cd frontend
npm run build
```

The production assets are generated in `frontend/dist`.

## 8. GitHub submission

From the project root:

```bash
git init
git add .
git commit -m "Build TaskFlow JWT task management application"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/taskflow-jwt-manager.git
git push -u origin main
```

Before pushing, confirm `.env` is not tracked:

```bash
git status
```

Create a **public** repository on GitHub first. Replace `YOUR-USERNAME` with your actual GitHub username. Never commit secrets or a real database containing personal data.

## 9. Troubleshooting

- `JWT_SECRET must contain at least 32 characters`: edit `backend/.env`.
- `Cannot reach the server`: ensure backend is running on port 4000.
- CORS error: ensure `FRONTEND_ORIGIN` exactly matches the frontend origin.
- Port in use: change `PORT` in backend `.env` and `VITE_API_URL` in frontend `.env`.
- Native SQLite module install error: use Node.js 20 LTS or newer and reinstall dependencies with `npm install`.

## 10. Scope and production deployment

This is a complete educational full-stack implementation, not a security-audited production service. Before public production deployment, use HTTPS, secure cookie-based sessions or a carefully designed refresh-token flow, CSRF defenses where cookies are used, structured logging, database backups, automated tests, dependency auditing, and deployment-specific CORS/secret configuration.
