# Scalability Note

This document outlines the design decisions and potential strategies for scaling the application.

## Current Architecture

The application follows a modular monolith architecture with separated frontend and backend.
- **Backend**: Node.js/Express, stateless REST API.
- **Database**: MongoDB (NoSQL) for flexible schema design.
- **Frontend**: Next.js CSR/SSR.

## Scaling Strategies

### 1. Database Scaling
- **Indexing**: Ensure indexes are created on frequently queried fields (`email`, `category` in products).
- **Sharding**: As data grows, MongoDB sharding can be implemented to distribute data across multiple servers.
- **Replication**: Use Replica Sets for high availability and read-heavy workload distribution (reading from secondaries).

### 2. Caching
- **Redis**: Implement Redis to cache frequent API responses (e.g., `GET /api/products`).
  - Cache Invalidation: Clear cache on Product Create/Update/Delete.
  - Session Caching: Store JWTs or session data if stateful auth is needed later.

### 3. Load Balancing & Horizontal Scaling
- **Nginx/HAProxy**: Use a load balancer in front of multiple Node.js server instances.
- **Docker/Kubernetes**: Containerize the backend (`Docker`) and orchestrate with Kubernetes (`K8s`) to auto-scale pods based on CPU/Memory usage.
- **Statelessness**: The API is stateless (JWT based), making it easy to add more instances without worrying about sticky sessions.

### 4. Microservices (Future)
- Identify distinct domains (e.g., `Auth Service`, `Product Service`, `Order Service`).
- Extract these domains into separate services that communicate via HTTP/gRPC or a message broker (RabbitMQ/Kafka).
- This allows scaling individual components independently (e.g., scaling Product Service during black friday sales).

### 5. Frontend Optimization
- **CDN**: Serve static assets (JS, CSS, Images) via a CDN (Cloudflare/AWS CloudFront).
- **Next.js ISR**: Use Incremental Static Regeneration for product pages to reduce database load.
