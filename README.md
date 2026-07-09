# FlyRank API - Minimal Backend

A simple backend server with two JSON endpoints built with Node.js and Express.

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
