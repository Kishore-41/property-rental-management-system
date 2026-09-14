# Property Rental Management System (Enterprise Full-Stack)

A production-grade, full-stack **Property Rental Management System** built with **Spring Boot 3.x**, **MySQL 8**, and **React 18 (Vite + Tailwind CSS)**.

---

## Architecture Overview

- **Backend**: Java 17, Spring Boot 3.3.4, Spring Data JPA, Spring Security 6 (Stateless JWT), Hibernate Validator, Lombok, MapStruct.
- **Database**: MySQL 8.x, InnoDB engine, Normalized 3NF schema, strict foreign key cascading rules (`ON DELETE RESTRICT`), compound query indexes.
- **Frontend**: React 18, Vite 5, Tailwind CSS 3, React Router v6, Axios with Bearer token injection and RFC 7807 `ProblemDetail` normalization, Lucide React icons.
- **Layered Architecture**: `Controller -> Service Interface -> Service Implementation -> Repository -> DTO Pattern`. JPA entities are strictly isolated and never exposed across external API boundaries.

---

## Milestones Delivered

| Milestone | Scope & Deliverables |
| :--- | :--- |
| **Milestone 1** | Core Domain Modeling & Relational Schema (JPA Entities, Enums, DDL, HikariCP config). |
| **Milestone 2** | Security & Authentication (Stateless JWT, Spring Security 6 RBAC: ADMIN, OWNER, TENANT, BCrypt 12). |
| **Milestone 3** | Property Catalog & Dynamic Search API (JPA Specifications, Multi-criteria Filtering, Pagination, `@EntityGraph` N+1 elimination, Ownership security). |
| **Milestone 4** | Rental Application & Agreement Workflow Engine (Deterministic State Machine, Atomic multi-entity approval, double-rental elimination, rival request auto-rejection, `@Version` optimistic locking). |
| **Milestone 5** | Payment Ledger & Maintenance Ticket Module (Cryptographic transaction refs, immutable payment history, active lease gate on maintenance filing, two-party ticket state machine, DB-level revenue aggregation). |
| **Milestone 6** | React Frontend Integration (Vite, Tailwind CSS, Axios Interceptors, RFC 7807 error handling, Protected Routes, Tenant/Owner/Admin dashboards). |

---

## Default Bootstrap Accounts

The application automatically seeds default accounts upon initial startup if not already present:

| Role | Email | Password | Permissions & Portals |
| :--- | :--- | :--- | :--- |
| **ADMIN** | `admin@rental.com` | `Admin@123456` | Platform management, full audit ledger, supervisor overrides. |
| **OWNER** | `owner@rental.com` | `Owner@123456` | Property listing publishing, application approval/rejection, revenue ledger, maintenance dispatch. |
| **TENANT** | `tenant@rental.com` | `Tenant@123456` | Property browsing, application submission, active lease view, rent payments, maintenance filing. |

---

## Running the Application

### 1. Database Setup
Create the MySQL database:
```sql
CREATE DATABASE property_rental_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
*(Optional)* Apply `src/main/resources/db/migration/schema.sql` if not using automated JPA schema validation.

### 2. Backend Startup (Spring Boot)
Configure database credentials via environment variables or in `src/main/resources/application.yml`:
```bash
SPRING_DATASOURCE_URL=jdbc:mysql://localhost:3306/property_rental_db
SPRING_DATASOURCE_USERNAME=root
SPRING_DATASOURCE_PASSWORD=your_password
```
Run the Spring Boot application:
```bash
mvn spring-boot:run
```
The REST API starts on `http://localhost:8080/api/v1`.

### 3. Frontend Startup (React + Vite)
Navigate to the frontend directory and launch the dev server:
```bash
cd frontend
npm install
npm run dev
```
The application will be accessible at `http://localhost:5173`. Requests to `/api/v1` are automatically proxied to the backend on `http://localhost:8080`.

---

## REST API Summary

### Authentication (`/api/v1/auth`)
- `POST /register`: Register as `TENANT` or `OWNER`
- `POST /login`: Authenticate and receive JWT Bearer token
- `GET /me`: Fetch authenticated user profile

### Property Catalog (`/api/v1/properties`)
- `GET /`: Dynamic multi-criteria search (city, minRent, maxRent, bedrooms, propertyType, status)
- `GET /{id}`: Property details
- `GET /my-properties`: List owner's properties (`OWNER`, `ADMIN`)
- `POST /`: Create property listing (`OWNER`, `ADMIN`)
- `PUT /{id}`: Update property (`OWNER`, `ADMIN` with ownership verification)
- `DELETE /{id}`: Delete property (safeguarded against active leases/requests)
- `PATCH /{id}/status`: Toggle status (`AVAILABLE`, `UNDER_MAINTENANCE`)

### Rental Workflow (`/api/v1/rental-requests` & `/api/v1/agreements`)
- `POST /rental-requests`: Submit application (`TENANT`)
- `GET /rental-requests/my-requests`: View submitted applications (`TENANT`)
- `GET /rental-requests/property/{propertyId}`: Review property applications (`OWNER`, `ADMIN`)
- `POST /rental-requests/{id}/approve`: Atomically approve application, generate agreement, and auto-reject rival applications (`OWNER`, `ADMIN`)
- `POST /rental-requests/{id}/reject`: Reject application (`OWNER`, `ADMIN`)
- `POST /rental-requests/{id}/cancel`: Cancel pending application (`TENANT`)
- `GET /agreements`: List agreements
- `GET /agreements/{id}`: Agreement details
- `POST /agreements/{id}/terminate`: Terminate active lease and reset property to `AVAILABLE` (`OWNER`, `ADMIN`)

### Payments & Maintenance (`/api/v1/payments` & `/api/v1/maintenance`)
- `POST /payments`: Submit rent/deposit payment against active lease (`TENANT`)
- `GET /payments/my-payments`: Tenant payment history (`TENANT`)
- `GET /payments/agreement/{agreementId}`: Agreement ledger (`TENANT`, `OWNER`, `ADMIN`)
- `GET /payments/owner-ledger`: Total collected revenue and transaction history (`OWNER`, `ADMIN`)
- `POST /maintenance`: File service ticket against active lease (`TENANT`)
- `GET /maintenance/my-tickets`: View tenant's tickets (`TENANT`)
- `GET /maintenance/property/{propertyId}`: View tickets for property (`OWNER`, `ADMIN`)
- `PATCH /maintenance/{id}/status`: Transition ticket status (`OPEN -> ASSIGNED -> IN_PROGRESS -> RESOLVED -> CLOSED`)
