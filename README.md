# Todo API — v2


## Setup

```bash
npm install
cp .env.example .en
npm run dev
```

---

## Project Structure

```
├── index.js                        # App entry point
├── .env.example
├── src/
│   ├── config/
│   │   ├── db.js                   # MongoDB connection
│   │   ├── cors.js                 # CORS options
│   │   └── jwt.js                  # Token helpers + cookie options
│   ├── models/
│   │   ├── userModel.js            # User schema (with bcrypt + roles)
│   │   └── todoModel.js            # Todo schema (with owner ref)
│   ├── controllers/
│   │   ├── authController.js       # register, login, refresh, logout, me
│   │   ├── todoController.js       # CRUD for todos
│   │   └── adminController.js      # Admin-only user management
│   ├── middleware/
│   │   ├── authMiddleware.js       # verifyToken + authorizeRoles (RBAC)
│   │   └── errorMiddleware.js      # Global error handler
│   └── routes/
│       ├── authRoutes.js
│       ├── todoRoutes.js
│       └── adminRoutes.js
```

---

## Auth Flow

```
1. POST /auth/register     → create account
2. POST /auth/login        → receive { accessToken } in body
                             + refreshToken in httpOnly cookie
3. Use accessToken in:     Authorization: Bearer <accessToken>
4. POST /auth/refresh      → get a new accessToken (cookie auto-sent)
5. POST /auth/logout       → clears the cookie
```

---

## API Endpoints

### Auth
| Method | Route            | Auth      | Description              |
|--------|------------------|-----------|--------------------------|
| POST   | /auth/register   | Public    | Register new user        |
| POST   | /auth/login      | Public    | Login, get tokens        |
| POST   | /auth/refresh    | Cookie    | Refresh access token     |
| POST   | /auth/logout     | Public    | Clear refresh cookie     |
| GET    | /auth/me         | JWT       | Get current user info    |

### Todos
| Method | Route        | Auth       | Description                          |
|--------|--------------|------------|--------------------------------------|
| GET    | /todo        | JWT        | Get todos (own; admin sees all)      |
| GET    | /todo/:id    | JWT        | Get one todo (owner or admin)        |
| POST   | /todo        | JWT        | Create todo                          |
| PUT    | /todo/:id    | JWT        | Update todo (owner or admin)         |
| DELETE | /todo/:id    | JWT        | Delete todo (owner or admin)         |

### Admin (role: admin only)
| Method | Route                   | Auth        | Description        |
|--------|-------------------------|-------------|--------------------|
| GET    | /admin/users            | JWT + admin | List all users     |
| PATCH  | /admin/users/:id/role   | JWT + admin | Update user role   |
| DELETE | /admin/users/:id        | JWT + admin | Delete user        |

---

## RBAC Roles

| Role  | Permissions                                   |
|-------|-----------------------------------------------|
| user  | CRUD own todos, view own profile              |
| admin | All of the above + manage all todos and users |

---

## Security Features

- **JWT access tokens** — short-lived (15m), sent via `Authorization: Bearer`
- **Refresh tokens** — long-lived (7d), stored in `httpOnly; secure; sameSite=strict` cookie
- **bcrypt** — passwords hashed with cost factor 12
- **CORS** — whitelist-based, `credentials: true`
- **Rate limiting** — 100 req/15min globally; 20 req/15min on `/auth`
- **RBAC** — role checked per route via `authorizeRoles()` middleware
