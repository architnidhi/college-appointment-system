# College Appointment System API

Node.js + MongoDB backend API for a college appointment system that allows students to book appointments with professors.

## Features
- User authentication (students & professors)
- Professor availability management
- Appointment booking system
- JWT-based authorization

## API Endpoints
### Auth
- POST /api/auth/register - Register new user
- POST /api/auth/login - Login user
- GET /api/auth/me - Get current user

### Availability
- POST /api/availability - Create availability slots (Professor only)
- GET /api/availability/:professorId - View professor availability
- GET /api/availability/my - View my availability (Professor)
- DELETE /api/availability/:id - Delete availability (Professor)

### Appointments
- POST /api/appointments - Book appointment (Student)
- GET /api/appointments/my - View my appointments
- GET /api/appointments/:id - View appointment details
- PUT /api/appointments/:id/cancel - Cancel appointment

## Setup
1. Install dependencies: `npm install`
2. Create .env file with your variables
3. Start MongoDB locally
4. Run: `npm run dev`

## Deployment
This API is ready for deployment on Render, Heroku, or Railway.
