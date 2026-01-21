# MATCH-ME: Real-Time Compatibility System

MATCH-ME is a real-time matching application with a Sevastopol-themed CRT aesthetic. This project utilizes compatibility algorithms to connect users based on biographical data, movie preferences, and proximity.

---

## Quick Start: Docker Setup

The stack is containerized for testing and deployment.

### 1. Prerequisites
- Docker and Docker Compose installed.
- TMDB API Key: Ensure docker-compose.yml has a valid TMDB_API_KEY in the matchme-backend environment.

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
- [ ] Onboarding Lock: Recommendations restricted until profile completion (5 Phase setup).
- [ ] Biographical Data: Minimum of 5 data points (Movies, Genres, Actors, Location, Bio) required.
- [ ] Profile Picture: Set, change, or remove photo. Fixed to square aspect ratio.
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

### 5. Technical Requirements
- [ ] Payload IDs: All API responses include an id.
- [ ] Endpoint Specificity: Correct data structures for /recommendations, /connections, /users, /profile, and /bio.
- [ ] Me Shortcuts: /me endpoints map correctly to the authenticated user.
- [ ] Security (404 Logic): 404 returned for missing or restricted profile access.

### 6. System Architecture
- Backend: Java (Spring Boot).
- Frontend: React with TypeScript.
- Database: PostgreSQL.
- Mobile: Fully responsive for phone and desktop.
- Data Seed: Method provided to load 100+ fictitious users.
