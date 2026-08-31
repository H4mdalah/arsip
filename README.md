# Arsip Project

This project is a full-stack application using:

- Laravel for the backend API and business logic
- Next.js for the frontend user interface

## Project Structure

- `backend/` — Laravel application
- `frontend/` — Next.js application

## Tech Stack

- Backend: Laravel, PHP, MySQL
- Frontend: Next.js, React, TypeScript

## Getting Started

### 1. Start the backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve
```

The Laravel app will run on:

- http://localhost:8000

### 2. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

The Next.js app will run on:

- http://localhost:3000

## Notes

- The Laravel backend handles APIs, authentication, and database logic.
- The Next.js frontend consumes the Laravel API and provides the web interface.
- This repository is organized as a monorepo with separate backend and frontend apps.

## License

This project is for internal use and development purposes.
