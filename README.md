# FlyRank API - Minimal Backend

A simple backend server with two JSON endpoints built with Node.js and Express.

## Endpoint Mapping

| Method | Endpoint | Description | Response Format |
|--------|----------|-------------|-----------------|
| GET | `/api/hello` | Returns a greeting message | JSON with message and status |
| GET | `/api/time` | Returns current server timestamp | JSON with timestamp and timezone |

### Request/Response Flow

```
Client Request → Server Processing → JSON Response
```

**Example Flow:**
```
1. Client sends: GET /api/hello
2. Server receives request
3. Server processes and generates response
4. Server sends: {"message": "Hello from FlyRank API!", "status": "success"}
```

## Endpoints

### GET /api/hello
Returns a greeting message.

**Response:**
```json
{
  "message": "Hello from FlyRank API!",
  "status": "success"
}
```

### GET /api/time
Returns the current server timestamp.

**Response:**
```json
{
  "timestamp": "2026-07-09T14:30:00.000Z",
  "timezone": "America/Bogota"
}
```

## Installation

```bash
npm install
```

## Usage

Start the server:
```bash
npm start
```

The server will run on `http://localhost:3000` by default.

## Testing with curl

```bash
curl http://localhost:3000/api/hello
curl http://localhost:3000/api/time
```

## Testing in browser

Simply open these URLs in your browser:
- http://localhost:3000/api/hello
- http://localhost:3000/api/time
