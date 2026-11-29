# CPC Vote

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Laravel](https://img.shields.io/badge/Laravel-FF2D20?style=for-the-badge&logo=laravel&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-005C84?style=for-the-badge&logo=mysql&logoColor=white)
![Docker Compose](https://img.shields.io/badge/Docker%20Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)

CPC Vote is a web application for Supreme Student Government (SSG) elections at Cordova Public College. Administrators set up elections, the election committee manages voter records, and eligible students review and submit ballots online.

## Features

| Portal | What users can do | Sign-in path |
| --- | --- | --- |
| Student voter | Sign in with a student ID and password, open an election from its QR code, review and submit a ballot, and view the tally and ballot reference. | `/voter/login` |
| Election committee | Manage students and sections, preview and import Excel class lists (`.xlsx` or `.xls`), export section lists, and track voter participation. | `/committee/login` |
| Administrator | Create, schedule, activate, and close elections. Configure ballot positions, candidates, and party lists, share voting QR codes, and monitor turnout and tallies. | `/admin/login` |

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, React Router |
| Backend | PHP, Laravel 12 REST API, Laravel Sanctum, PhpSpreadsheet |
| Data and development | MySQL 8.4 with Docker Compose, in-memory SQLite for backend tests |

## Quick Start

Use Node.js 24 or newer with npm and either Docker Compose or a local PHP and MySQL installation.

```powershell
git clone https://github.com/EDProgrammerist/Voting-System-Project.git
cd Voting-System-Project
```

### 1. Start the backend

For a fresh local installation with Docker Compose, run these commands from the repository root.

```powershell
cd backend
Copy-Item .env.example .env
docker compose up --detach --build
docker compose exec app php artisan key:generate
docker compose exec app php artisan migrate --seed
docker compose exec app php artisan storage:link
```

Alternatively, use PHP 8.2 or newer with `pdo_mysql`, `gd`, and `zip` enabled, plus Composer and MySQL. From `backend/`, run `Copy-Item .env.example .env`, create an empty MySQL database, and set the `DB_*` values in `.env` before running the following commands.

```powershell
composer install
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

The API base URL is `http://localhost:8000/api`. Check the backend health endpoint at [localhost:8000/up](http://localhost:8000/up).

### 2. Start the frontend

Open a separate terminal at the repository root.

```powershell
cd frontend
Copy-Item .env.example .env
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173). The local seed creates an administrator account, sample students, and a draft election. Use the seeded administrator account to sign in, then add at least one candidate to each position before activating the election. [Development seeder](backend/database/seeders/DevelopmentSeeder.php)

## Architecture

The React client calls the Laravel REST API. Sanctum bearer tokens and role middleware control access to the student, committee, and administrator endpoints. The API validates election eligibility and ballot selections, records participation separately from ballot selections, and enforces one submission per eligible voter per election.

```text
├── backend/
│   ├── app/         # Controllers, models, and election logic
│   ├── database/    # Migrations, seeders, and demo fixtures
│   ├── postman/      # API collection and fixtures
│   ├── routes/      # REST API routes
│   ├── tests/       # Laravel feature tests
│   └── compose.yaml # Local PHP, Nginx, and MySQL services
└── frontend/
    ├── design/      # UI design references
    ├── public/      # Public assets
    └── src/         # Pages, components, routes, and API clients
```

### Example API Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/voter/login` | Sign in with a student ID and password |
| `GET` | `/api/voter/ballot` | Load the ballot for the current voter |
| `POST` | `/api/voter/vote` | Submit the current voter's ballot |
| `GET` | `/api/voter/tally` | View election tallies and the voter's ballot reference |
| `POST` | `/api/committee/class-list/preview` | Preview a class-list import before committing it |
| `POST` | `/api/admin/elections/{election}/activate` | Activate a configured draft election |

See the [API route definitions](backend/routes/api.php) and the [Postman collection](backend/postman/SSG_Voting_System.postman_collection.json) for more endpoints and request examples.

## Environment Variables

| File | Variable | Purpose |
| --- | --- | --- |
| `backend/.env` | `APP_KEY` | Laravel application key generated by `php artisan key:generate` |
| `backend/.env` | `APP_URL` | Backend origin used to generate URLs |
| `backend/.env` | `FRONTEND_URL` | Allowed frontend origin for API requests, defaulting to `http://localhost:5173` |
| `backend/.env` | `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | Database connection settings |
| `frontend/.env` | `VITE_API_BASE_URL` | Backend API URL, including the `/api` suffix |
| `frontend/.env` | `VITE_VOTING_SITE_URL` | Optional public frontend origin encoded in voting QR links |

See the [backend environment template](backend/.env.example) and the [frontend environment template](frontend/.env.example).

## Testing and Production Build

From `backend/`, run the Laravel tests. The suite uses an in-memory SQLite database and requires the PHP `pdo_sqlite` extension.

```powershell
php artisan test
```

With Docker, use `docker compose exec app php artisan test`. From `frontend/`, run the lint and build checks.

```powershell
npm run lint
npm run build
```

The frontend build is written to `frontend/dist/`. To preview it with the default backend configuration, stop the Vite dev server and run `npm run preview -- --port 5173 --strictPort` from `frontend/`.

## Deployment

| Component | Repository configuration | Required settings |
| --- | --- | --- |
| Frontend on Vercel | Set the project root to `frontend/` and use [vercel.json](frontend/vercel.json) for the build and route rewrites. | Set `VITE_API_BASE_URL` to the deployed API URL ending in `/api`. Set `VITE_VOTING_SITE_URL` to the public voting site origin. |
| Backend on Render | Set the service root to `backend/` and use the [Dockerfile](backend/Dockerfile). The startup script runs migrations and creates the public storage link. | Set `APP_KEY`, `APP_URL`, `FRONTEND_URL`, and the production database connection. Use `/up` as the health-check path. |

Badges from [Badges4-README.md-Profile](https://alexandresanlim.github.io/Badges4-README.md-Profile/#/).
