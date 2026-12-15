# EduVault — Project Overview & Architecture

## Overview
EduVault is a full-stack digital academic repository and resource-sharing web application built for university and college students. It provides a centralized, moderated platform where students can upload, discover, preview, download, bookmark, rate, and review study materials across branches, semesters, and subjects.

## Core Objectives
1. Centralize fragmented academic resources (lecture notes, question papers, PPTs, assignments, practical files).
2. Enforce quality control via an administrator moderation pipeline (`PENDING` -> `APPROVED` / `REJECTED`).
3. Provide fast, multi-faceted backend search and filtering with pagination.
4. Enable student engagement through persistent bookmarks, 1–5 star ratings, written reviews, and content reporting.
5. Secure all endpoints with bcrypt password hashing, JWT tokens in HttpOnly cookies, role-based access control, rate limiting, and server-side file validation.

## System Architecture

```text
[ React + Vite + Tailwind Client ]
         │  (Axios with HttpOnly Cookies)
         ▼
[ Express.js REST API Server ]
   ├── Auth & RBAC Middleware (JWT + Cookie Parser)
   ├── Validation & Sanitization (Zod + NoSQL Key Stripping)
   ├── Rate Limiting & Security Headers (Helmet + express-rate-limit)
   ├── File Upload Validation (Multer Memory Storage + Magic-Byte Inspection)
   ├── MongoDB + Mongoose ODM (Atlas / Local)
   └── Cloudinary Raw File Storage (Secure Cloud Delivery)
```

## Key Architectural Decisions
- **HttpOnly Cookie JWT Auth with Refresh Rotation**: Access tokens (`15m`) and refresh tokens (`7d`) are stored in `HttpOnly` cookies rather than `localStorage` to mitigate XSS token theft. A `refreshTokenVersion` counter on the `User` document enables immediate session revocation on logout, password change, or account suspension.
- **Server-Proxied Secure Downloads & Previews**: Raw Cloudinary URLs are kept hidden (`select: false`) from list/detail APIs. Downloads (`POST /api/resources/:id/download`) and PDF previews (`GET /api/resources/:id/preview`) verify authorization and `APPROVED` status on the backend, enforce safe `Content-Disposition` filenames, and stream the document only after logging analytics.
- **Magic-Byte Upload Verification**: Uploaded files are checked not only by extension and MIME type, but also by file header signatures (`%PDF` for PDFs, `PK` for OOXML `.docx`/`.pptx`, and OLE2 `D0 CF 11 E0` for `.doc`/`.ppt`) before being streamed to Cloudinary.
- **Database-Driven Taxonomies**: Categories, subjects, and branches are stored in a `Taxonomy` collection (seeded automatically with sensible defaults) so administrators can extend or curate classifications without redeploying code.
