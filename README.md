# Backend Developer Internship Assignment

This project implements a scalable REST API with Authentication & Role-Based Access using Node.js, Express, and TypeScript, along with a modern Frontend UI built with Next.js and Tailwind CSS.

## Features

- **Backend**:
  - User Registration & Login (JWT Authentication)
  - Role-Based Access Control (User vs Admin)
  - Product CRUD Operations (Protected Routes)
  - MongoDB Database Integration
  - Secure Password Hashing (Bcrypt)
  - Input Validation (Zod)

- **Frontend**:
  - Modern, Responsive UI (Next.js 13+ App Router, Tailwind CSS)
  - Authentication Flow (Login, Register, Logout)
  - Protected Dashboard
  - Product Management (Create, Read, Delete)

## Project Structure

- `server/`: Backend API (Node.js/Express)
- `client/`: Frontend App (Next.js)

## Setup & (Local) Installation

### Prerequisites
- Node.js (v18+)
- MongoDB (Running locally or MongoDB Atlas URI)

### 1. Backend Setup

1.  Navigate to the `server` directory:
    ```bash
    cd server
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Configure Environment Variables:
    - Create a `.env` file in the `server` root (already created if you used this setup).
    - Ensure `MONGO_URI` points to your MongoDB instance.
    - Default `.env`:
      ```env
      PORT=5000
      MONGO_URI=mongodb://localhost:27017/internship_assignment
      JWT_SECRET=supersecretkey_change_me_in_production
      NODE_ENV=development
      ```
4.  **Create Admin User** (Optional but recommended for testing):
    ```bash
    npm run seed
    ```
    - Creates an admin user: `admin@example.com` / `admin123`

5.  Build and Start the server:
    ```bash
    npm run build
    npm start
    ```
    - Server runs on `http://localhost:5000`.

### 2. Frontend Setup

1.  Navigate to the `client` directory:
    ```bash
    cd client
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Build and Start the client:
    ```bash
    npm run build
    npm start
    ```
    - Client runs on `http://localhost:3000`.

## API Documentation

### Auth
- **POST** `/api/v1/auth/register`
  - Body: `{ "name": "John", "email": "john@example.com", "password": "password123" }`
- **POST** `/api/v1/auth/login`
  - Body: `{ "email": "john@example.com", "password": "password123" }`

### Products
- **GET** `/api/v1/products` (Public)
- **GET** `/api/v1/products/:id` (Public)
- **POST** `/api/v1/products` (Admin Only)
  - Headers: `Authorization: Bearer <token>`
  - Body: `{ "name": "Product 1", "description": "Desc", "price": 100, "category": "Tech", "stock": 10 }`
- **PUT** `/api/v1/products/:id` (Admin Only)
- **DELETE** `/api/v1/products/:id` (Admin Only)

## Notes

- **Admin Access**: Login with `admin@example.com` / `admin123` (after running `npm run seed`) to access Product Create/Delete features.
- Any other registered user will have read-only access to products.
