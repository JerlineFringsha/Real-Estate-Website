# Premium Real-Estate Platform

A highly scalable, modern real-estate listing platform designed with a clean light/dark glassmorphic aesthetic.

## Tech Stack
* **Frontend**: Next.js App Router, Tailwind CSS, TypeScript, Lucide Icons, Axios
* **Backend**: Node.js, Express.js, TypeScript, Winston (Logger), Zod (Validation), Swagger (Documentation)
* **Database**: PostgreSQL (Dockerized), Prisma ORM

---

## Folder Structure
```text
/
├── docker-compose.yml       # Local PostgreSQL setup
├── backend/                 # Node.js/Express.js Service
│   ├── prisma/              # Database Schema & Migrations
│   ├── src/                 # REST API Source Code
│   └── package.json
└── frontend/                # Next.js App Router Client
    ├── src/                 # Client UI Pages & Contexts
    └── package.json
```

---

## How to Run the Project

### Prerequisite
* Make sure **Docker Desktop** is installed and running on your system.
* Make sure **Node.js (v18+)** is installed.

### Step 1: Start PostgreSQL
In the root directory, run:
```bash
docker compose up -d
```
This spins up the database container on port `5432` with username `postgres`, password `postgrespassword` and database `realestate`.

### Step 2: Set Up Backend
1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. The dependencies are already installed. Check the `.env` file to ensure the configuration details match your environment.
3. Run Prisma database migrations to generate database tables:
   ```bash
   npx prisma migrate dev --name init
   ```
4. Start the backend developer server:
   ```bash
   npm run dev
   ```
The backend API server will run at `http://localhost:5000`. You can access the **Swagger JSDoc API documentation** at `http://localhost:5000/api-docs`.

### Step 3: Set Up Frontend
1. Open a new terminal in the root directory and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. The dependencies are already installed. Start the development server:
   ```bash
   npm run dev
   ```
The frontend application will run at `http://localhost:3000`.

---

## Features Walkthrough
1. **JWT Authentication**: Users can register as a **Standard User** (for browsing and inquiring) or a **Property Agent** (for creating and managing listings).
2. **Property CRUD**: Agents can publish new property listings with multiple uploaded images, edit titles, pricing, specs, addresses, and delete properties.
3. **Advanced Search & Filtering**: Users can filter listings by location, price ranges, property type (Apartment, House, Condo, Villa), and bedroom/bathroom quantities.
4. **Similar Properties Recommendations**: The details page suggests similar properties within +/- 25% price range sharing the same category type.
5. **Inquiry System**: Users can submit inquiries for properties, which automatically route to the corresponding listing Agent's dashboard.
