# TaskTracker — Backend

REST API for Task & Time Tracking built with Node.js, Express, and MongoDB.

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Auth**: JWT (jsonwebtoken) + bcryptjs
- **Validation**: express-validator

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/signup | Register |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Current user (protected) |

### Tasks (all protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/tasks | List all tasks |
| POST | /api/tasks | Create task |
| GET | /api/tasks/:id | Get single task |
| PATCH | /api/tasks/:id | Update task |
| DELETE | /api/tasks/:id | Delete task |
| POST | /api/tasks/:id/start | Start timer |
| POST | /api/tasks/:id/stop | Stop timer |

### Time Logs (all protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/timelogs | List logs (filter: ?taskId=) |
| DELETE | /api/timelogs/:id | Delete a log |

### Summary (protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/summary/daily | Daily + weekly summary (filter: ?date=YYYY-MM-DD) |

## Setup

```bash
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm run dev
```

## Deployment (Render / Railway / Fly.io)

1. Set environment variables: `PORT`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`
2. Use `npm start` as the start command
3. MongoDB Atlas recommended for production DB

## Authorization

Every protected route verifies the JWT from `Authorization: Bearer <token>` header and ensures the user can only access their own data through user-scoped MongoDB queries.
