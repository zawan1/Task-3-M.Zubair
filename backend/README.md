# Municipal Complaint Management API

RESTful Express API for DecodeLabs Project 2.

## Features

- JWT authentication
- Strict server-side validation with Zod
- Role-aware complaint CRUD
- JSON file persistence for local development
- Standard HTTP status codes and structured JSON responses

## Run

1. Open the `backend` folder.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env` and set `JWT_SECRET`.
4. Start the API with `npm start`.

## Endpoints

### Health

- `GET /api/health`

### Authentication

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Complaints

- `GET /api/complaints`
- `POST /api/complaints`
- `GET /api/complaints/:referenceNumber`
- `PATCH /api/complaints/:referenceNumber`
- `PATCH /api/complaints/:referenceNumber/status`
- `PATCH /api/complaints/:referenceNumber/assignment`
- `DELETE /api/complaints/:referenceNumber`

## Demo Accounts

- Admin: `admin@decode-labs.local` / `Password123!`
- Citizen: `citizen@decode-labs.local` / `Password123!`

## Notes

- Citizen users only see and manage their own complaints.
- Admin users can manage all complaints.
- Data is stored in JSON files under `backend/data/`.
