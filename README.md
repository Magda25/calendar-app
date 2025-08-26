# CalendarApp

# Prerequisites

Make sure you have installed:
- [Node.js] (v18+)
- [pnpm] (v9+)
- [Docker]

# Setup Instructions

1. # Clone repo

   git clone https://github.com/Magda25/calendar-app.git
   cd calendar-app

2. # Install dependencies

pnpm install

3. # Create a .env file in the root with:

DATABASE_URL=""
JWT_SECRET=""
JWT_EXPIRES_IN=""
FRONTEND_URL=""
BACKEND_URL=""

GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
GOOGLE_REDIRECT_URI=""

4. # Start database with Docker

docker-compose up -d


5. # Run Prisma migrations

pnpm prisma migrate dev


6. # Start full app (frontend + backend)

pnpm run start:all


7. # Open http://localhost:4200 in your browser.