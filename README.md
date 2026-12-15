# EduVault — Digital Academic Repository & Resource Sharing System

EduVault is a full-stack digital academic repository and resource-sharing web application built for college and university students. It centralizes lecture notes, study materials, presentations, assignments, practical files, and previous-year question papers inside an admin-moderated, searchable, and peer-reviewed academic library.

---

## Problem Statement

College students frequently rely on scattered messaging groups, expiring drive links, and unorganized folders to find lecture notes, lab manuals, and previous-year question papers. Valuable academic materials are repeatedly lost across semesters, lack quality verification, and cannot be filtered by branch, semester, subject, or format.

## Objectives

1. Build a centralized digital repository for verified academic materials.
2. Enable secure uploading and authenticated downloading with Cloudinary cloud storage.
3. Provide fast backend-powered search, multi-criteria filtering, sorting, and pagination.
4. Support student engagement via persistent bookmarks, 1–5 star ratings, and written reviews.
5. Enforce role-based authentication and authorization (`student` and `admin`).
6. Equip administrators with moderation queues, user account management, report resolution, taxonomy curation, and Recharts analytics.
7. Deliver a responsive, accessible UI supporting persistent light and dark modes.

---

## Features

### Student Portal
- **Secure Authentication**: Registration and login using `bcrypt` password hashing and JWT access/refresh tokens stored in `HttpOnly` cookies.
- **Resource Library**: Debounced backend search across titles, descriptions, subjects, categories, and tags; filters by category, branch, semester, subject, file type, and academic year; sorting and pagination.
- **Resource Details**: Full metadata, inline PDF preview modal, authenticated file downloads, 1–5 star ratings and reviews (create/edit/delete), bookmarks, and content reporting.
- **Student Dashboard**: Personal upload statistics, moderation tracking (`PENDING`, `APPROVED`, `REJECTED` with rejection reasons), edit/delete own uploads, upload form with progress indicator, bookmarks vault, download history, and profile/password settings.

### Administrator Console
- **Platform Overview & Analytics**: Real-time counts and Recharts visualizations (upload trends, download velocity, category distribution, student registration trends).
- **Resource Moderation**: Inspect pending uploads, approve resources for public visibility, reject with mandatory feedback, or delete permanently.
- **User Management**: Search and filter student accounts, view details, enable/disable accounts, or remove unused accounts safely.
- **Reports Queue**: Review student-submitted reports, update resolution status (`UNDER_REVIEW`, `RESOLVED`, `DISMISSED`), and delete violating resources.
- **Taxonomy Management**: Add or remove categories, subjects, and branches.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router DOM, Axios, Lucide React, React Hook Form, Zod, Recharts, Sonner |
| **Backend** | Node.js, Express.js, JWT (`jsonwebtoken`), `bcrypt`, Cookie Parser, CORS, Helmet, Express Rate Limit, Multer, Cloudinary |
| **Database** | MongoDB, Mongoose ODM |
| **Testing & Tooling** | Jest, Supertest, `mongodb-memory-server`, ESLint |

---

## Architecture Overview

EduVault follows a modular monorepo layout separating the React SPA (`client/`) from the Express REST API (`server/`):

- **Authentication & RBAC**: JWT access and refresh tokens are issued as `HttpOnly` cookies, with refresh token versioning (`refreshTokenVersion`) for instant revocation on logout or account suspension.
- **Moderation Pipeline**: All student uploads start in `PENDING` status and are excluded from public resource endpoints until approved by an administrator.
- **Secure File Handling**: Multer memory storage validates file extensions, MIME types, and binary magic-byte signatures (`%PDF`, OOXML `PK`, OLE2) before streaming to Cloudinary (`raw` resource type). Downloads and previews are proxied through authenticated backend endpoints with safe `Content-Disposition` headers.

See [docs/project-overview.md](docs/project-overview.md), [docs/api-documentation.md](docs/api-documentation.md), and [docs/database-schema.md](docs/database-schema.md) for deeper technical details.

---

## Folder Structure

```text
eduvault/
├── client/
│   ├── src/
│   │   ├── api/            # Axios client & refresh interceptor
│   │   ├── components/     # Common UI, layout, resource cards, forms
│   │   ├── contexts/       # AuthContext & ThemeContext
│   │   ├── hooks/          # Custom hooks (useDebounce)
│   │   ├── layouts/        # PublicLayout, DashboardLayout, AdminLayout
│   │   ├── pages/          # Public, Auth, Student, and Admin pages
│   │   ├── routes/         # ProtectedRoute & GuestOnlyRoute
│   │   ├── services/       # API service modules
│   │   ├── styles/         # Tailwind CSS entry
│   │   ├── utils/          # Formatters and constants
│   │   ├── validation/     # Zod form schemas
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
├── server/
│   ├── scripts/
│   │   └── seedAdmin.js    # Admin account & taxonomy seeder
│   ├── src/
│   │   ├── config/         # Environment, MongoDB, Cloudinary config
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Auth, validation, Multer upload, rate limiters, errors
│   │   ├── models/         # User, Resource, Bookmark, Review, Download, Report, Taxonomy
│   │   ├── routes/         # Express route definitions
│   │   ├── services/       # Cloudinary storage abstraction
│   │   ├── utils/          # JWT, sanitization, seed defaults, ApiError
│   │   ├── validators/     # Zod request validation schemas
│   │   ├── app.js          # Express app configuration
│   │   └── server.js       # Server bootstrap
│   ├── tests/              # Jest + Supertest integration tests
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── project-overview.md
│   ├── api-documentation.md
│   └── database-schema.md
├── .gitignore
├── LICENSE
├── render.yaml
└── package.json
```

---

## Installation & Setup

### Prerequisites
- Node.js v20+ and npm v10+
- MongoDB Atlas cluster (or local MongoDB instance)
- Cloudinary account (for persistent file storage)

### 1. Install Dependencies
```bash
npm install
npm run install:all
```

### 2. Environment Setup

Create `server/.env` from `server/.env.example`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/eduvault?retryWrites=true&w=majority
JWT_SECRET=your_strong_random_access_secret
JWT_REFRESH_SECRET=your_different_strong_random_refresh_secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
MAX_FILE_SIZE_MB=20
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
ADMIN_EMAIL=admin@eduvault.edu
ADMIN_PASSWORD=ChangeMe@12345
ADMIN_NAME=EduVault Administrator
```

Create `client/.env` from `client/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Database & Admin Account Setup
Ensure `MONGODB_URI`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` are set in `server/.env`, then run:
```bash
npm run seed:admin
```
This seeds default academic categories, subjects, and branches and creates the initial administrator account.

### 4. Development Commands

Run both backend and frontend concurrently from the root directory:
```bash
npm run dev
```

Or run them separately:
```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm run dev:server

# Terminal 2 — Frontend Vite Dev Server (http://localhost:5173)
npm run dev:client
```

---

## API Overview

- `GET /api/health` — Server & Cloudinary configuration health check
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/refresh`
- `GET /api/resources`, `GET /api/resources/:id`, `POST /api/resources`, `PUT /api/resources/:id`, `DELETE /api/resources/:id`, `GET /api/resources/my-uploads`, `POST /api/resources/:id/download`, `GET /api/resources/:id/preview`, `GET /api/resources/trending`, `GET /api/resources/recent`, `GET /api/resources/stats`
- `GET /api/bookmarks`, `POST /api/bookmarks/:resourceId`, `DELETE /api/bookmarks/:resourceId`
- `GET /api/resources/:resourceId/reviews`, `POST /api/resources/:resourceId/reviews`, `PUT /api/reviews/:id`, `DELETE /api/reviews/:id`
- `GET /api/users/profile`, `PUT /api/users/profile`, `PUT /api/users/change-password`, `GET /api/users/download-history`
- `POST /api/reports`, `GET /api/reports/my-reports`
- `GET /api/taxonomies`
- `GET /api/admin/dashboard`, `GET /api/admin/analytics`, `GET /api/admin/resources`, `PATCH /api/admin/resources/:id/approve`, `PATCH /api/admin/resources/:id/reject`, `DELETE /api/admin/resources/:id`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/status`, `DELETE /api/admin/users/:id`, `GET /api/admin/reports`, `PATCH /api/admin/reports/:id`, `POST /api/admin/taxonomies`, `DELETE /api/admin/taxonomies/:id`

---

## Testing

Backend integration tests use **Jest**, **Supertest**, and **mongodb-memory-server** so they run against a real in-memory MongoDB engine without touching production data:

```bash
npm test
```

Frontend production build & linting:
```bash
npm run build
npm run lint
```

---

## Deployment Instructions

### Backend (Render)
1. Push repository to GitHub.
2. Create a new Web Service on Render (or use the included `render.yaml` blueprint) with root directory `server`.
3. Configure all required environment variables (`MONGODB_URI`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `CLIENT_URL` pointing to your Vercel URL, and `CLOUDINARY_*` credentials).
4. Set `NODE_ENV=production` so `HttpOnly` cookies use `Secure` and `SameSite=None` across origins.
5. Run `npm run seed:admin` once in the Render shell to initialize the admin user.

### Frontend (Vercel)
1. Import the repository into Vercel with root directory `client`.
2. Set `VITE_API_URL` to your deployed Render API URL (e.g. `https://eduvault-api.onrender.com/api`).
3. `client/vercel.json` automatically configures SPA route rewrites for React Router.

---

## Screenshots

> Add screenshots of your running application here (Landing Page, Resource Library, Resource Details, Student Dashboard, Admin Analytics) before final GitHub showcase submission.

---

## Future Enhancements
- Email verification and password-reset flows via SMTP / Resend
- Collaborative study playlists and semester bundles
- Automated duplicate file checksum detection (SHA-256)
- Full-text indexing inside uploaded PDF documents

## Contributors
- EduVault Project Team (CSE Academic Showcase)

## License
This project is licensed under the [MIT License](LICENSE).
