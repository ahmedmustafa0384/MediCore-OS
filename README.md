# Clinic Management System

Full-stack clinic management system with a Node.js/Express/Sequelize/MySQL backend and a Next.js frontend.

## Architecture

### Backend (`clinic-backend`)
- **Runtime**: Node.js (CommonJS)
- **Framework**: Express 4
- **ORM**: Sequelize 6 with MySQL 8
- **Authentication**: JWT (access + refresh tokens)
- **Validation**: Joi schemas on all mutating endpoints
- **Security**: Helmet, CORS (restricted origins), express-rate-limit
- **Idempotency**: DB-backed `Idempotency-Key` middleware for financial/pharmacy operations
- **Migrations**: sequelize-cli (no `db.sync({ alter: true })`)

### Frontend (`clinic`)
- **Framework**: Next.js 16 (App Router), React 19
- **i18n**: i18next with full RTL/LTR support (Arabic/English)
- **State**: sessionStorage for tokens (no localStorage secrets)
- **API layer**: Axios with automatic token refresh, 401/403/409 handling

## ERD

```
users (id, name, email, password, role, phone, address, gender, departmentId)
  └─ belongsTo departments (departmentId)
  └─ hasMany bookings (userid, doctorid)

departments (id, name)
  └─ hasMany users (doctors)
  └─ hasMany bookings (departmentId)

bookings (id, userid, doctorid, departmentId, date, time, reason, state)
  └─ UNIQUE(doctorid, date, time)  -- double-booking prevention

patients (id, mrn UNIQUE, name, dob, gender, allergies JSON)
  └─ hasMany prescriptions (patientId)
  └─ hasMany invoices (patientId)

active_ingredients (id, name UNIQUE)
  └─ hasMany medications (activeIngredientId)

medications (id, sku UNIQUE, barcode UNIQUE, name, activeIngredientId)
  └─ hasMany medication_batches (medicationId)

medication_batches (id, medicationId, batchNumber, expiryDate, quantity)
  └─ FEFO dispensing with row locking

invoices (id, patientId, totalAmount, status: open|closed|refunded)
  └─ hasMany ledgers (invoiceId)  -- immutable audit trail
  └─ hasOne insurance_claim (invoiceId)
  └─ hasMany payments (invoiceId)
  └─ hasMany refunds (invoiceId)

ledgers (id, invoiceId, amount, type: debit|credit, reference)
  └─ immutable, never updated/deleted

insurance_claims (id, invoiceId, claimAmount, status: pending|approved|rejected)
payments (id, invoiceId, amount, method)
refunds (id, invoiceId, amount, reason)

idempotency_keys (id, key UNIQUE, response JSON)
  └─ stored per request for idempotent financial/pharmacy operations

audit_logs (id, entity, entityId, action, changedBy, changes JSON)
  └─ every medical/financial change logged
```

## Security Fixes Applied

| Vulnerability | Fix |
|---|---|
| Mass Assignment | Allowlist fields in `updateuser`; explicit field creation in all controllers |
| IDOR | Ownership checks in `deleteuser`; patient existence checks in booking/prescription |
| SQL Injection | Sequelize parameterized queries throughout; no raw string interpolation |
| XSS | Helmet security headers; Joi input sanitization |
| JWT | Short-lived access tokens (1d), refresh token rotation, error messages sanitized |
| CORS | Restricted origins via `CORS_ORIGINS` env var; credentials enabled |
| Rate Limiting | Global 100 req/15min; auth endpoints 10 req/15min |
| Error Leakage | Global error handler returns generic messages; no stack traces to client |

## Key Features

1. **Atomic Transactions**: All dispensing, booking, and financial operations run inside `sequelize.transaction()` with row-level locking (`LOCK.UPDATE`)
2. **FEFO Dispensing**: Medication batches dispensed by earliest expiry date first with stock decrement under lock
3. **Double-Booking Prevention**: Unique DB index on `bookings(doctorid, date, time)` + `SELECT ... FOR UPDATE` in transaction
4. **Allergy Checking**: Dispensing checks patient allergies against medication active ingredient name
5. **RBAC**: `auth` + `authorizeRoles(...roles)` on all sensitive routes; roles: admin, user, doctor, pharmacist, billing
6. **Audit Log**: Every medical/financial change recorded in `audit_logs` table
7. **Immutable Ledger**: Ledger entries are insert-only; closed invoices cannot be modified
8. **Idempotency-Key**: DB-stored idempotency keys prevent duplicate financial/pharmacy operations

## API Endpoints

### Auth
| Method | Endpoint | Description | Auth | Roles |
|---|---|---|---|---|
| POST | `/user/register` | Register user | No | - |
| POST | `/user/login` | Login | No | - |
| PUT | `/user/update` | Update profile | Yes | All |
| DELETE | `/user/delete` | Delete user | Yes | Admin/Owner |
| POST | `/user/add-doctor` | Add doctor | Yes | Admin |
| GET | `/user/doctors` | List doctors | Yes | All |

### Departments
| Method | Endpoint | Description | Auth | Roles |
|---|---|---|---|---|
| POST | `/department/` | Create department | Yes | Admin |
| GET | `/department/` | List departments | Yes | All |

### Bookings
| Method | Endpoint | Description | Auth | Roles |
|---|---|---|---|---|
| POST | `/booking/` | Create booking | Yes | Admin, Receptionist, User |

### Medications
| Method | Endpoint | Description | Auth | Roles |
|---|---|---|---|---|
| POST | `/medication/medications` | Create medication | Yes | Admin, Doctor |
| GET | `/medication/medications` | List medications | Yes | All |
| POST | `/medication/batches` | Create batch | Yes | Admin |

### Dispensing
| Method | Endpoint | Description | Auth | Roles |
|---|---|---|---|---|
| POST | `/dispense/dispense` | Dispense medication (FEFO) | Yes | Pharmacist, Admin |

### Dashboard
| Method | Endpoint | Description | Auth | Roles |
|---|---|---|---|---|
| GET | `/dashboard/` | Dashboard stats | Yes | All |

## Running with Docker

```bash
# Copy environment file
cp clinic-backend/.env.example clinic-backend/.env
# Edit .env with your values

# Start all services
docker-compose up --build

# Run migrations and seed
docker-compose exec backend npx sequelize-cli db:migrate
docker-compose exec backend npx sequelize-cli db:seed:all
```

## Running Backend Tests

```bash
cd clinic-backend
npm install
npm test
```

Tests cover: RBAC (doctor denied admin routes), race conditions (concurrent dispensing), invoice protection (closed invoice modification blocked).

## CV Description

- Designed and implemented atomic database transactions with row-level locking for FEFO medication dispensing, preventing double-booking and over-dispensing under concurrent load
- Built role-based access control (RBAC) with JWT authentication, authorizeRoles middleware, and 401/403 enforcement across all sensitive endpoints
- Implemented an immutable audit ledger and DB-stored idempotency keys for financial and pharmacy operations, ensuring tamper-proof medical records