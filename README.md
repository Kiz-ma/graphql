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

## Testing Guide & Requirements

Use this checklist to verify the system's compliance with project requirements.

### 1. Core Onboarding & Profile
- [ ] Registration: Register with email and password.
- [ ] Onboarding Lock: Recommendations restricted until profile completion (5 Step setup).
- [ ] Biographical Data: Minimum of 5 data points (Movies, Genres, Actors, Location, Bio) required.
- [ ] Profile Picture: Set, change, or remove photo.
- [ ] Privacy: Email addresses only shown to owners; never returned in API calls for others.
- [ ] Location & Distance: Proximity-based match filtering.

### 2. Matching Logic & Recommendations
- [ ] Recommendations Root: Application roots to MainPage (matching feed) after login.
- [ ] Quality Control: verify good matches appear and poor matches do not based on compatibility logic.
- [ ] Limiting & Sorting: 10 recommendations at a time, prioritized by compatibility.
- [ ] Dismissals: Dismissed recommendations do not reappear.

### 3. Connections & Social Interaction
- [ ] Connection Flow: Send, accept, or reject requests.
- [ ] Visibility Rules: Profile info visible only to recommended, requested, or connected users.
- [ ] Disconnection: Links can be severed from the user's profile.

### 4. Real-Time Chat System
- [ ] Restriction: Chat only between connected profiles.
- [ ] Real-Time Performance: Instant message delivery via WebSockets (No Polling).
- [ ] Visual Cues: Unread indicators, typing indicators, and online/offline status.
- [ ] History: Ordered by activity; date and time included; paginated API.

### 5. System Architecture
- Backend: Java (Spring Boot).
- Frontend: React with TypeScript.
- Database: PostgreSQL.
- Mobile: Fully responsive for phone and desktop.
- Data Seed: When database is empty on startup, it will seed with 100 users.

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
