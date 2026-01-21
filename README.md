# MATCH-ME: Real-Time Compatibility System

MATCH-ME is a real-time matching application with a Sci-Fi themed CRT aesthetic. This project utilizes compatibility algorithms to connect users based on biographical data and proximity.

---

## Quick Start: Docker Setup

The stack is containerized for testing and deployment.

### 1. Prerequisites
- Docker and Docker Compose installed.

### 2. Launching the System
```bash
docker compose up --build
```
- Frontend: http://localhost:3000
- Backend API: http://localhost:9090
- Database: PostgreSQL on port 5432

---

## Postman Testing: Email Privacy Verification

Follow these steps to verify that user emails are strictly protected.

### 1. Authenticate
**POST** `http://localhost:9090/api/auth/login`
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```
*Capture the `token` from the response.*

### 2. Verify Own Profile (Email Visible)
**GET** `http://localhost:9090/api/me/profile`
- **Header**: `Authorization: Bearer <YOUR_TOKEN>`
- **Expected**: Response includes `"email": "user@example.com"`

### 3. Verify Other User's Profile (Email Hidden)
**GET** `http://localhost:9090/api/users/{target_id}/profile`
- **Header**: `Authorization: Bearer <YOUR_TOKEN>`
- **Condition**: `{target_id}` must be a user you are allowed to view (recommended or connected).
- **Expected**: Response shows `"email": null` or the field is missing.

### 4. Verify Common Feed (Zero Leakage)
**GET** `http://localhost:9090/api/match/me`
- **Header**: `Authorization: Bearer <YOUR_TOKEN>`
- **Expected**: returns only a list of User IDs (integers). No PII (Personally Identifiable Information) leaked.

### 5. Verify Basic Info (Zero Leakage)
**GET** `http://localhost:9090/api/users/{target_id}`
- **Header**: `Authorization: Bearer <YOUR_TOKEN>`
- **Expected**: returns Name and Profile Picture URL. No email field present.
