# InsightCall Backend API Documentation

## Overview

The InsightCall backend provides a comprehensive API for managing AI-powered live call insights and collaboration. This document outlines all available endpoints, their parameters, responses, and usage examples.

## Base URL

- **Development**: `http://localhost:3000/api`
- **Production**: `https://your-domain.com/api`

## Authentication

All API endpoints require authentication using NextAuth.js. Include the session cookie in your requests.

### Authentication Headers
```http
Cookie: next-auth.session-token=your-session-token
```

## API Endpoints

### Authentication

#### POST `/api/auth/signup`
Create a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123",
  "organizationName": "My Company"
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "USER"
  },
  "organization": {
    "id": "org_id",
    "name": "My Company"
  }
}
```

#### POST `/api/auth/signin`
Sign in to an existing account.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "USER"
  }
}
```

### Organization Management

#### GET `/api/organization/me`
Get current user's organization information.

**Response:**
```json
{
  "organization": {
    "id": "org_id",
    "name": "My Company",
    "description": "Company description",
    "members": [
      {
        "id": "member_id",
        "role": "OWNER",
        "user": {
          "id": "user_id",
          "name": "John Doe",
          "email": "john@example.com"
        }
      }
    ]
  },
  "pendingInvites": [],
  "pendingDeleteRequests": []
}
```

#### POST `/api/organization/create`
Create a new organization.

**Request Body:**
```json
{
  "name": "New Organization",
  "description": "Organization description",
  "domain": "company.com"
}
```

#### POST `/api/organization/invite`
Invite a user to the organization.

**Request Body:**
```json
{
  "email": "newuser@company.com",
  "role": "MEMBER"
}
```

#### POST `/api/organization/accept-invite`
Accept an organization invitation.

**Query Parameters:**
- `token`: Invitation token

#### POST `/api/organization/change-role`
Change a member's role (Admin/Owner only).

**Request Body:**
```json
{
  "userId": "user_id",
  "role": "ADMIN"
}
```

#### POST `/api/organization/remove-member`
Remove a member from the organization (Admin/Owner only).

**Request Body:**
```json
{
  "userId": "user_id"
}
```

### Team Management

#### GET `/api/organization/teams`
Get all teams in the organization.

**Response:**
```json
{
  "teams": [
    {
      "id": "team_id",
      "name": "Sales Team",
      "description": "Sales team description",
      "members": [
        {
          "id": "member_id",
          "role": "OWNER",
          "user": {
            "id": "user_id",
            "name": "John Doe"
          }
        }
      ]
    }
  ]
}
```

#### POST `/api/organization/teams`
Create a new team.

**Request Body:**
```json
{
  "name": "New Team",
  "description": "Team description"
}
```

#### PUT `/api/organization/teams/[teamId]`
Update team information.

**Request Body:**
```json
{
  "name": "Updated Team Name",
  "description": "Updated description"
}
```

#### DELETE `/api/organization/teams/[teamId]`
Delete a team.

#### POST `/api/organization/teams/[teamId]/members`
Add a member to a team.

**Request Body:**
```json
{
  "userId": "user_id",
  "role": "MEMBER"
}
```

### Call Management

#### GET `/api/call`
Get all calls for the organization.

**Query Parameters:**
- `status`: Filter by call status
- `teamId`: Filter by team
- `search`: Search in call titles
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20)

**Response:**
```json
{
  "calls": [
    {
      "id": "call_id",
      "title": "Sales Meeting",
      "description": "Weekly sales meeting",
      "status": "SCHEDULED",
      "scheduledFor": "2024-01-15T10:00:00Z",
      "duration": 3600,
      "participants": [
        {
          "id": "participant_id",
          "name": "John Doe",
          "email": "john@example.com",
          "role": "host"
        }
      ]
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 50,
    "pages": 3
  }
}
```

#### POST `/api/call/create`
Create a new call.

**Request Body:**
```json
{
  "title": "New Call",
  "description": "Call description",
  "scheduledFor": "2024-01-15T10:00:00Z",
  "teamId": "team_id",
  "participants": ["user1@example.com", "user2@example.com"]
}
```

#### GET `/api/call/[callId]`
Get call details.

**Response:**
```json
{
  "call": {
    "id": "call_id",
    "title": "Sales Meeting",
    "description": "Weekly sales meeting",
    "status": "IN_PROGRESS",
    "scheduledFor": "2024-01-15T10:00:00Z",
    "duration": 3600,
    "recordingUrl": "/uploads/call_id/recording.mp4",
    "transcript": "Meeting transcript...",
    "sentiment": "POSITIVE",
    "participants": [...],
    "insights": [...],
    "organizationRole": "OWNER"
  }
}
```

#### PATCH `/api/call/[callId]`
Update call information.

**Request Body:**
```json
{
  "title": "Updated Call Title",
  "status": "COMPLETED",
  "duration": 3600,
  "sentiment": "POSITIVE"
}
```

#### DELETE `/api/call/[callId]`
Delete a call (Admin/Owner only).

#### POST `/api/call/[callId]`
Request call deletion (creates a deletion request).

#### PATCH `/api/call/[callId]`
Join a call or update call status.

**Request Body:**
```json
{
  "action": "join"
}
```

or

```json
{
  "status": "IN_PROGRESS"
}
```

#### POST `/api/call/schedule`
Schedule a new call.

**Request Body:**
```json
{
  "title": "Scheduled Call",
  "description": "Call description",
  "scheduledFor": "2024-01-15T10:00:00Z",
  "teamId": "team_id",
  "participants": ["user1@example.com"]
}
```

#### GET `/api/call/active`
Get currently active calls.

#### GET `/api/call/member-dashboard`
Get calls for the current user (member view).

### Call Notes

#### GET `/api/call/[callId]/notes`
Get all notes for a call.

**Response:**
```json
{
  "notes": [
    {
      "id": "note_id",
      "content": "Important discussion point",
      "userId": "user_id",
      "userName": "John Doe",
      "createdAt": "2024-01-15T10:00:00Z",
      "updatedAt": "2024-01-15T10:00:00Z"
    }
  ]
}
```

#### POST `/api/call/[callId]/notes`
Create a new note.

**Request Body:**
```json
{
  "content": "New note content"
}
```

#### PATCH `/api/call/[callId]/notes/[noteId]`
Update a note.

**Request Body:**
```json
{
  "content": "Updated note content"
}
```

#### DELETE `/api/call/[callId]/notes/[noteId]`
Delete a note.

### Call Actions

#### POST `/api/call/[callId]/join`
Join a call.

#### POST `/api/call/[callId]/leave`
Leave a call.

#### POST `/api/call/[callId]/end`
End a call (host only).

### Real-time Features

#### POST `/api/socket`
WebSocket-like endpoint for real-time features.

**Request Body:**
```json
{
  "action": "join-call",
  "callId": "call_id"
}
```

Available actions:
- `join-call`: Join a call room
- `note-update`: Update a note in real-time
- `new-note`: Create a new note
- `call-status-update`: Update call status
- `ai-insight`: Save AI-generated insight
- `participant-action`: Broadcast participant action

### File Upload

#### POST `/api/upload`
Upload a file (recording, transcript, etc.).

**Form Data:**
- `file`: File to upload
- `callId`: Call ID
- `fileType`: Type of file (recording, transcript, summary, notes)

**Response:**
```json
{
  "success": true,
  "url": "/uploads/call_id/recording_1234567890.mp4",
  "fileName": "recording_1234567890.mp4",
  "size": 1048576,
  "type": "video/mp4"
}
```

#### DELETE `/api/upload`
Delete a file.

**Query Parameters:**
- `path`: File path to delete

### Analytics

#### GET `/api/analytics/dashboard`
Get comprehensive analytics for the dashboard.

**Query Parameters:**
- `days`: Number of days to analyze (default: 30)
- `teamId`: Filter by team
- `userId`: Filter by user

**Response:**
```json
{
  "metrics": {
    "totalCalls": 150,
    "completedCalls": 120,
    "averageDuration": 1800,
    "completionRate": 80
  },
  "sentiment": [
    {
      "sentiment": "POSITIVE",
      "_count": 80
    }
  ],
  "status": [
    {
      "status": "COMPLETED",
      "_count": 120
    }
  ],
  "trends": [
    {
      "week": "2024-01",
      "callCount": 25,
      "avgDuration": 1800
    }
  ],
  "topInsights": [
    {
      "type": "ACTION_ITEM",
      "_count": 45
    }
  ],
  "recentActivity": [...],
  "teamStats": [...],
  "memberStats": [...],
  "aiInsights": [...],
  "dateRange": {
    "start": "2023-12-15T00:00:00Z",
    "end": "2024-01-15T00:00:00Z",
    "days": 30
  }
}
```

### Call Deletion Requests

#### GET `/api/call/delete-request`
Get pending deletion requests (Admin/Owner only).

#### POST `/api/call/delete-request/[requestId]/approve`
Approve a deletion request (Admin/Owner only).

#### POST `/api/call/delete-request/[requestId]/reject`
Reject a deletion request (Admin/Owner only).

## Error Responses

All endpoints return consistent error responses:

```json
{
  "error": "Error message",
  "details": ["Additional error details"] // Optional
}
```

Common HTTP status codes:
- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `409`: Conflict
- `500`: Internal Server Error

## Rate Limiting

API endpoints are rate-limited to prevent abuse:
- **Window**: 15 minutes
- **Max Requests**: 100 requests per window
- **Headers**: Rate limit information is included in response headers

## WebSocket Events

For real-time features, the following events are available:

### Client to Server
- `join-call`: Join a call room
- `note-update`: Update a note
- `new-note`: Create a new note
- `call-status-update`: Update call status
- `ai-insight`: Save AI insight
- `participant-action`: Broadcast participant action

### Server to Client
- `joined-call`: Confirmation of joining call
- `participant-joined`: New participant joined
- `note-updated`: Note was updated
- `note-created`: New note was created
- `call-status-changed`: Call status changed
- `ai-insight-received`: New AI insight
- `participant-action`: Participant performed action
- `error`: Error message

## Environment Variables

Required environment variables:

```env
# Database
DATABASE_URL="file:./dev.db"

# NextAuth
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# OpenAI (for AI features)
OPENAI_API_KEY="your-openai-api-key"

# Email (for notifications)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"

# Features
ENABLE_AI_FEATURES="true"
ENABLE_EMAIL_NOTIFICATIONS="true"
ENABLE_FILE_UPLOADS="true"
ENABLE_REAL_TIME_FEATURES="true"
```

## SDK Examples

### JavaScript/TypeScript

```typescript
// Create a call
const response = await fetch('/api/call/create', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    title: 'New Call',
    description: 'Call description',
    scheduledFor: new Date().toISOString(),
  }),
});

const data = await response.json();
```

### Python

```python
import requests

# Get organization info
response = requests.get('http://localhost:3000/api/organization/me')
data = response.json()
```

### cURL

```bash
# Create a call
curl -X POST http://localhost:3000/api/call/create \
  -H "Content-Type: application/json" \
  -d '{
    "title": "New Call",
    "description": "Call description",
    "scheduledFor": "2024-01-15T10:00:00Z"
  }'
```

## Support

For API support and questions, please refer to the project documentation or create an issue in the repository. 