# Barangay Logging System for Personnel and Visitors

Laravel 13 REST API (MySQL + Sanctum tokens) and a Next.js (Tailwind, shadcn-style UI, Lucide) frontend.

## 1. Backend (`backend/`) — follows the Laravel + MySQL lab guide

1. Start **Apache** and **MySQL** in XAMPP, open http://localhost/phpmyadmin and create the database `my_project_api` (utf8mb4_unicode_ci).
2. In `backend/`:
   ```
   composer install
   composer require laravel/sanctum
   copy .env.example .env          (cp on Mac/Linux)
   php artisan key:generate
   php artisan migrate
   php artisan db:seed
   php artisan serve
   ```
   `.env.example` already holds the guide's settings (mysql, `my_project_api`, `root`, blank password, file sessions/cache, sync queue).
   Do **not** run `php artisan install:api` — routes and the `personal_access_tokens` migration are already included.
3. Seeded accounts (local use only):

   | Email | Password | Role |
   | --- | --- | --- |
   | admin@example.com | Admin12345 | Secretary |
   | juandelacruz01@example.com | Password123 | Captain |

### API (all under `/api`)

| Method | Endpoint | Auth |
| --- | --- | --- |
| POST | /register, /login | Public |
| GET | /user | Bearer |
| POST | /logout | Bearer |
| GET | /dashboard | Bearer |
| GET, POST | /visitors (`?search=`, `?date=YYYY-MM-DD`) | Bearer |
| PUT | /visitors/{id} | Bearer |
| PATCH | /visitors/{id}/timeout | Bearer |
| GET, POST, PUT | /officials, /officials/{id} (write = Captain/Secretary) | Bearer |
| GET | /audit-logs | Bearer |

Check with `php artisan route:list --path=api -v`, then test in Postman exactly as in the lab guide (use `Accept: application/json`).

## 2. Frontend (`frontend/`)

```
cd frontend
npm install
copy .env.local.example .env.local   (cp on Mac/Linux)
npm run dev
```
Open http://localhost:3000 and sign in with a seeded account. The API URL is `NEXT_PUBLIC_API_URL` (default `http://127.0.0.1:8000/api`).

Pages: Login, Dashboard, Visitor Log (add / search / edit / time out), Daily Monitoring, Officials / Users, Activity Log.
