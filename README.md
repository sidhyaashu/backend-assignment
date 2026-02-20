# Professional Full-Stack E-Commerce API & Dashboard

A production-ready, highly scalable full-stack application featuring a modular Node.js/Express backend and a modern Next.js 16 frontend. This project demonstrates advanced architectural patterns, robust security, and cloud-native practices.

---

## 🚀 Tech Stack

### **Backend (Core API)**
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js (v4.x for maximum middleware compatibility)
- **Database**: MongoDB with Mongoose ODM
- **Caching**: Redis (via `ioredis`) for high-performance data retrieval
- **Validation**: Zod (Schema-based request validation)
- **Security**: JWT (Access/Refresh Token flow), Bcryptjs, Helmet, Mongo-Sanitize, Rate-Limiting
- **Documentation**: Swagger/OpenAPI 3.0

### **Frontend (Admin Dashboard)**
- **Framework**: Next.js 16 (App Router, React 19)
- **Styling**: Tailwind CSS v4 (Modern, high-performance styling)
- **Icons**: Lucide React
- **State Management**: React Context API (Auth Provider)
- **HTTP Client**: Axios with interceptors for automatic token handling and response unwrapping

### **Infrastructure & DevOps**
- **Containerization**: Docker (Multi-stage builds for optimized image sizes)
- **Orchestration**: Docker Compose
- **Services**: Client, Server, MongoDB (with Auth), Redis (with Persistence)

---

## ✨ Key Features

### 🛡️ Advanced Authentication System
- **Double-Token Strategy**: 15-minute Access Tokens + 7-day Refresh Tokens.
- **Secure Storage**: Refresh tokens are stored in **HttpOnly, SameSite=Strict** cookies to mitigate XSS and CSRF attacks.
- **Automatic Interceptors**: Client-side interceptors handle 401 errors, token rotation, and standardized response unwrapping.

### ⚡ Performance & Scalability
- **Redis Caching**: Smart caching for product listings. Cache is automatically invalidated on POST/PUT/DELETE operations.
- **DB Indexing**: Optimized MongoDB queries with indexing on frequently queried fields like `Product.user`.
- **Rate Limiting**: Protects against Brute-Force and DoS via `express-rate-limit`.

### 👥 Role-Based Access Control (RBAC)
- **Admin Role**: Full access to Product CRUD and User Management (List/Delete).
- **User Role**: Read-only access to products and personal profile management.
- **Protected Routes**: Middleware-level authorization for sensitive endpoints.

---

## 🛠️ Getting Started

### Prerequisites
- Docker & Docker Compose
- Node.js v18+ (if running locally without Docker)

### 1. Fast Track (Docker Compose)
The easiest way to see the full architecture in action.

```bash
# 1. Clone and navigate to the project
git clone https://github.com/sidhyaashu/backend-assignment.git
cd backend-assignment

# 2. Build and start all services (Client, Server, Mongo, Redis)
docker-compose up --build
```

### 2. Initializing Admin Data
Once the containers are running, seed the database with an admin account:

```bash
docker exec -it backend-internship-20-feb-server-1 npm run seed:prod
```
- **Admin Email**: `admin@example.com`
- **Password**: `admin123`

---

## 📡 API Documentation

The API is fully documented with Swagger. Once the server is running, visit:
👉 **`http://localhost:5000/api-docs`**

### **Primary Endpoints**
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| POST | `/api/v1/auth/register` | Create a new user | Public |
| POST | `/api/v1/auth/login` | Login & receive tokens | Public |
| POST | `/api/v1/auth/refresh` | Rotate access token | Public (Cookie) |
| GET | `/api/v1/products` | List all products | Public (Cached) |
| POST | `/api/v1/products` | Create a product | Admin |
| GET | `/api/v1/admin/users` | List all users | Admin |

---

## 🔒 Security Measures
- **NoSQL Injection**: Requests are sanitized via `express-mongo-sanitize`.
- **Header Security**: `helmet` is configured to set secure HTTP headers.
- **Password Safety**: Salted hashing using `bcryptjs`.
- **Input Integrity**: Every request body is validated against a strict Zod schema before hitting the controllers.
- **Database Auth**: MongoDB is configured with root authentication for production readiness.

---

## 📂 Project Structure
```text
.
├── client/                 # Next.js Frontend
│   ├── app/                # App Router (Pages & Layouts)
│   ├── components/         # UI Components (Tailwind v4)
│   └── context/            # Auth Management
├── server/                 # Express Backend
│   ├── src/
│   │   ├── config/         # DB, Redis, Logger configs
│   │   ├── controllers/    # Business Logic
│   │   ├── middleware/     # Auth & Error handling
│   │   ├── models/         # Mongoose Schemas
│   │   └── utils/          # Helpers (Tokens, Wrappers)
└── docker-compose.yml      # Service Orchestration
```

---

## 👨‍💻 Author
**Internship Assignment Submission**  
Built with focus on Production Readiness, Security, and Scalability.
