# EduVault REST API Documentation

Base URL: `/api`

All authenticated routes accept HttpOnly `accessToken` cookies (or `Authorization: Bearer <token>`).

---

## 1. Health Check
- `GET /api/health` — Returns API health, environment, Cloudinary configuration status, and max upload limit.

## 2. Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new student account (always assigns `role: "student"`).
- `POST /api/auth/login` — Authenticate with email & password; sets `accessToken` and `refreshToken` HttpOnly cookies.
- `POST /api/auth/logout` — Revokes refresh token version and clears auth cookies.
- `GET /api/auth/me` *(Protected)* — Returns current authenticated user profile.
- `POST /api/auth/refresh` — Rotates access & refresh cookies using `refreshToken` cookie.

## 3. Resources (`/api/resources`)
- `GET /api/resources` — Public paginated search & filter of `APPROVED` resources.
  - Query params: `search`, `branch`, `semester`, `subject`, `category`, `resourceType`, `academicYear`, `sort` (`latest`, `downloads`, `rating`, `alphabetical`), `page`, `limit`.
- `GET /api/resources/trending` — Top approved resources by downloads & rating.
- `GET /api/resources/recent` — Most recently approved resources.
- `GET /api/resources/stats` — Public aggregate counts & popular subjects.
- `GET /api/resources/my-uploads` *(Protected)* — Current user's uploads with moderation status & rejection reasons.
- `GET /api/resources/:id` — Resource details (`APPROVED` for public; `PENDING`/`REJECTED` visible only to owner or admin).
- `POST /api/resources` *(Protected, Multipart `file`)* — Upload a validated study file (max 20 MB; PDF/PPT/PPTX/DOC/DOCX). Created with `status: "PENDING"`.
- `PUT /api/resources/:id` *(Protected, Owner/Admin)* — Update metadata or replace file (non-admin edits return resource to `PENDING` moderation).
- `DELETE /api/resources/:id` *(Protected, Owner/Admin)* — Delete resource, cloud file, and related records.
- `POST /api/resources/:id/download` *(Protected)* — Streams file download, logs `Download` history, and increments `downloadCount`.
- `GET /api/resources/:id/preview` — Streams inline PDF preview (`APPROVED` or owner/admin).

## 4. Bookmarks (`/api/bookmarks`) *(Protected)*
- `GET /api/bookmarks` — List current user's bookmarked approved resources.
- `POST /api/bookmarks/:resourceId` — Bookmark an approved resource (`409` on duplicate).
- `DELETE /api/bookmarks/:resourceId` — Remove a bookmark.

## 5. Reviews (`/api/resources/:resourceId/reviews` & `/api/reviews`)
- `GET /api/resources/:resourceId/reviews` — List paginated reviews for an approved resource.
- `POST /api/resources/:resourceId/reviews` *(Protected)* — Create 1–5 star review + comment (one per user per resource).
- `PUT /api/reviews/:id` *(Protected, Owner)* — Update review and recalculate resource average rating.
- `DELETE /api/reviews/:id` *(Protected, Owner/Admin)* — Delete review and recalculate resource average rating.

## 6. User Profile & History (`/api/users`) *(Protected)*
- `GET /api/users/profile` — Profile details, dashboard statistics, and recent activity.
- `PUT /api/users/profile` — Update `name`, `college`, `branch`, `semester`, `avatar`.
- `PUT /api/users/change-password` — Verify current password, update password, and rotate tokens.
- `GET /api/users/download-history` — Paginated download history for the authenticated user.

## 7. Reports (`/api/reports`) *(Protected)*
- `POST /api/reports` — Report an approved resource (`reason`, `description`).
- `GET /api/reports/my-reports` — List reports submitted by the current user.

## 8. Taxonomies (`/api/taxonomies`)
- `GET /api/taxonomies` — Public list of active categories, subjects, and branches.

## 9. Administration (`/api/admin`) *(Protected, Admin Role Required)*
- `GET /api/admin/dashboard` — Platform KPIs and recent uploads.
- `GET /api/admin/analytics` — Time-series aggregations for Recharts (`uploadTrends`, `downloadTrends`, `categoryDistribution`, `registrationTrends`).
- `GET /api/admin/resources` — All resources across all statuses with search & filters.
- `PATCH /api/admin/resources/:id/approve` — Approve a resource for public library visibility.
- `PATCH /api/admin/resources/:id/reject` — Reject a resource with a required `reason`.
- `DELETE /api/admin/resources/:id` — Permanently delete any resource.
- `GET /api/admin/users` — List student accounts with search, filter, and upload count.
- `PATCH /api/admin/users/:id/status` — Enable or disable a student account (`isActive`).
- `DELETE /api/admin/users/:id` — Remove a student account (blocked if user has uploads to preserve repository integrity).
- `GET /api/admin/reports` — List all content reports with status filtering.
- `PATCH /api/admin/reports/:id` — Update report status (`UNDER_REVIEW`, `RESOLVED`, `DISMISSED`) and resolution note.
- `POST /api/admin/taxonomies` — Add a new category, subject, or branch.
- `DELETE /api/admin/taxonomies/:id` — Delete a taxonomy item.
