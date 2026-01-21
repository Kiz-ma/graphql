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
  "email": "alicey@example.com",
  "password": "password"
}
```
*Capture the `token` from the response.*

### 2. Verify Own Profile (Email Visible)
**GET** `http://localhost:9090/api/me/profile`
- **Header**: `Authorization: Bearer <YOUR_TOKEN>`
- **Expected**: Response includes `"email": "alicey@example.com"`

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

---

## Technical Architecture

- **Backend**: Java 21, Spring Boot 3.3, Hibernate, PostgreSQL.
- **Frontend**: React 18, TypeScript, Tailwind CSS, Vite.
- **Communication**: REST APIs for data, WebSockets (STOMP) for real-time chat and status.
- **Security**: JWT-based stateless authentication.
- **Seeding**: Automatic 100+ user generation on first launch.

---

## API Reference

### 1. Authentication
#### Register
- **POST** `/api/users/register`
- **Input**:
```json
{
  "firstName": "Alice",
  "lastName": "Y",
  "username": "alicey",
  "email": "alicey@example.com",
  "password": "password",
  "dateOfBirth": "1990-01-01"
}
```

#### Login
- **POST** `/api/auth/login`
- **Input**: `{"email": "alicey@example.com", "password": "password"}`
- **Output**: `{"token": "eyJhbG...", "userId": 1}`

---

### 2. User Profiles (`/api/me` and `/api/users`)
#### Get My Full Profile
- **GET** `/api/me/profile`
- **Output**:
```json
{
  "id": 1,
  "email": "alicey@example.com",
  "bio": "Searching for Weyland-Yutani survivors.",
  "location": "Sevastopol Station",
  "latitude": 45.0,
  "longitude": 9.0
}
```

#### Update My Profile
- **PATCH** `/api/me` (Multipart/Form-Data)
- **Parts**: 
  - `data`: (JSON) `{"bio": "Updated bio", "favoriteMovies": [1, 2]}`
  - `image`: (File) optional profile picture.

#### Get Other User Profile
- **GET** `/api/users/{id}/profile`
- **Output**: (Email will be `null` for other users)
```json
{
  "id": 2,
  "email": null,
  "bio": "I am a synthetic.",
  "location": "Terminal 1"
}
```

---

### 3. Matching & Recommendations
#### Get Recommendations
- **GET** `/api/match/me?limit=10&offset=0`
- **Output**: `[2, 5, 12, 45]`

#### Like/Decline User
- **POST** `/api/match/like/{targetUserId}`
- **POST** `/api/match/decline/{targetUserId}`
- **Output**: `{"mutualMatch": true, "message": "It's a Match!", "matchId": 101}`

---

### 4. Connections & Chat
#### Get Chat List
- **GET** `/api/chat/list`
- **Output**:
```json
[
  {
    "chatId": "2",
    "participants": [1, 2],
    "lastMessage": "Did you see the xenomorph?",
    "updatedAt": "2026-01-21T12:00:00",
    "unreadCount": 0
  }
]
```

#### Get Message History
- **GET** `/api/chat/messages/{partnerId}?page=0&size=20`
- **Output**: Array of `ChatMessageDto`.

---

### 5. Media & Search
#### Search Movies/Actors
- **GET** `/api/movies/search?query=Alien`
- **GET** `/api/movies/actors/search?query=Sigourney`
