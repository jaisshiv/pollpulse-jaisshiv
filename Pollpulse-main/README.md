# PollPulse

PollPulse is a full-stack polling platform where users can register, create polls, vote securely, and view live results with a pie-chart visualization and Socket.IO updates.

## Project Description

This project includes:

- A Node.js + Express REST API with JWT authentication
- A MongoDB database layer using Mongoose models
- A React frontend (hooks-based) with responsive pages
- Poll result visualization using Chart.js (pie chart)
- Real-time poll result updates using Socket.IO

The app is designed for clean full-stack development, easy local setup, and straightforward deployment.

## Tech Stack

### Frontend

- React 18
- React Router
- Fetch API
- Socket.IO Client
- `react-chartjs-2` + `chart.js`
- Plain CSS (responsive layout)

### Backend

- Node.js
- Express
- Mongoose
- JWT (`jsonwebtoken`)
- `bcryptjs`
- `dotenv`
- `cors`
- Socket.IO

### Database

- MongoDB (local or MongoDB Atlas)

## Features

- User registration and login
- JWT-based authentication
- Secure password hashing with bcrypt
- Create polls with multiple options
- Vote on polls (authenticated)
- Duplicate vote prevention using `voters` array
- Poll expiry support (defaults to 24 hours when omitted)
- Automatic cleanup of expired polls using MongoDB TTL index
- Pie chart result visualization (option labels + vote counts)
- Real-time vote count updates on open poll result pages
- Responsive UI for desktop and mobile

## Installation Steps

### 1. Clone The Repository

```bash
git clone <your-repo-url>
cd PollPulse
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
PORT=5000
CLIENT_URL=http://localhost:3000
```

Run backend:

```bash
npm run dev
```

Backend runs on `http://localhost:5000`.

### 3. Setup Frontend

```bash
cd ../frontend
npm install
```

Optional frontend env (`frontend/.env`):

```env
REACT_APP_API_URL=http://localhost:5000
```

Run frontend:

```bash
npm start
```

Frontend runs on `http://localhost:3000`.

## API Endpoints

Base URL: `http://localhost:5000`

### Auth

`POST /api/auth/register`

Request body:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Pass1234"
}
```

Notes:
- `username` is also accepted as an alias of `name`.
- Password must be at least 6 characters and include both letters and numbers.

Response:

```json
{
  "token": "<jwt-token>"
}
```

`POST /api/auth/login`

Request body:

```json
{
  "email": "john@example.com",
  "password": "Pass1234"
}
```

Response:

```json
{
  "token": "<jwt-token>"
}
```

### Polls

`POST /api/polls/create` (Auth required)

Headers:

```http
Authorization: Bearer <jwt-token>
```

Request body:

```json
{
  "question": "Which framework do you prefer?",
  "options": ["React", "Vue", "Angular"],
  "expiryDate": "2026-12-31T23:59:59.000Z"
}
```

Notes:
- `expiryDate` is optional. If omitted, the backend sets it to 24 hours from creation.
- At least 2 non-empty options are required.

`GET /api/polls`

`GET /api/polls/:id`

`POST /api/polls/vote/:id` (Auth required)

Headers:

```http
Authorization: Bearer <jwt-token>
```

Request body:

```json
{
  "optionId": "<option-object-id>"
}
```

Common vote responses:
- `200` vote accepted (returns updated poll)
- `400` poll expired or invalid request
- `401` missing/invalid token
- `404` poll/option not found
- `409` user already voted

## Real-Time Events (Socket.IO)

Socket server runs on the backend origin (`http://localhost:5000` in local setup).

Client events:
- `join_poll` with `pollId`
- `leave_poll` with `pollId`

Server events:
- `poll_updated` returns the updated poll payload when a vote is recorded

Extra utility endpoint:

- `GET /api/health`

## Screenshots

Add screenshots to `docs/screenshots/` and reference them below:

- Login Page  
  `![Login](docs/screenshots/login.png)`
- Register Page  
  `![Register](docs/screenshots/register.png)`
- Poll List Page  
  `![Poll List](docs/screenshots/poll-list.png)`
- Create Poll Page  
  `![Create Poll](docs/screenshots/create-poll.png)`
- Poll Result Page  
  `![Poll Result](docs/screenshots/poll-result.png)`

## Deployment Instructions

### Backend Deployment (Render/Railway/EC2/VPS)

1. Deploy the `backend` service.
2. Set environment variables:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `PORT` (platform value or `5000`)
   - `CLIENT_URL` (your deployed frontend URL)
3. Ensure MongoDB Atlas network access allows your server.
4. Start command:
   - `npm run start`

### Frontend Deployment (Vercel/Netlify)

1. Deploy the `frontend` folder.
2. Set:
   - `REACT_APP_API_URL=https://<your-backend-domain>`
3. Build command:
   - `npm run build`
4. Output directory:
   - `build`

### Post-Deployment Checklist

- Verify `GET /api/health` returns `{ "status": "ok" }`
- Register a user and log in
- Create a poll, vote, and confirm chart updates
- Confirm duplicate voting is blocked
- Open the same poll in two tabs and verify live updates via Socket.IO

## License

MIT
