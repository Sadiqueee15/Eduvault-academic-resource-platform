# EduVault Database Schema (MongoDB / Mongoose)

## 1. User (`users`)
| Field | Type | Constraints / Notes |
| --- | --- | --- |
| `name` | String | Required, 2–100 chars |
| `email` | String | Required, unique, lowercase |
| `password` | String | Required, bcrypt hashed (12 rounds), `select: false` |
| `college` | String | Required, max 150 chars |
| `branch` | String | Required, max 100 chars |
| `semester` | Number | Required, 1–12 |
| `role` | String | Enum `['student', 'admin']`, default `'student'` |
| `avatar` | String | Optional URL |
| `isActive` | Boolean | Default `true` |
| `refreshTokenVersion` | Number | Default `0`, `select: false` |
| `createdAt`, `updatedAt` | Date | Managed by Mongoose `timestamps: true` |

## 2. Resource (`resources`)
| Field | Type | Constraints / Notes |
| --- | --- | --- |
| `title` | String | Required, 3–200 chars |
| `description` | String | Required, 10–2000 chars |
| `subject` | String | Required |
| `branch` | String | Required |
| `semester` | Number | Required, 1–12 |
| `category` | String | Required |
| `academicYear` | String | Required |
| `tags` | [String] | Default `[]` |
| `resourceType` | String | Enum `['PDF', 'PPT', 'PPTX', 'DOC', 'DOCX']` |
| `originalFileName` | String | Required |
| `fileUrl` | String | Required, `select: false` |
| `publicId` | String | Required, `select: false` |
| `fileSize` | Number | Required, bytes |
| `mimeType` | String | Required |
| `uploadedBy` | ObjectId | Ref `User`, required |
| `status` | String | Enum `['PENDING', 'APPROVED', 'REJECTED']`, default `'PENDING'` |
| `rejectionReason` | String | Default `''` |
| `downloadCount` | Number | Default `0` |
| `averageRating` | Number | Default `0` |
| `reviewCount` | Number | Default `0` |
| `createdAt`, `updatedAt` | Date | Managed by `timestamps: true` |

**Indexes**: Text index across `title`, `description`, `subject`, `category`, `tags`; compound indexes on `(status, createdAt)`, `(status, downloadCount)`, `(status, averageRating)`, `(status, branch, semester, category, resourceType)`, and `(uploadedBy, createdAt)`.

## 3. Bookmark (`bookmarks`)
- `user`: ObjectId ref `User`, required
- `resource`: ObjectId ref `Resource`, required
- `createdAt`: Date
- **Unique Index**: `{ user: 1, resource: 1 }`

## 4. Review (`reviews`)
- `user`: ObjectId ref `User`, required
- `resource`: ObjectId ref `Resource`, required
- `rating`: Number (integer 1–5), required
- `comment`: String (3–1000 chars), required
- `createdAt`, `updatedAt`: Date
- **Unique Index**: `{ user: 1, resource: 1 }`

## 5. Download (`downloads`)
- `user`: ObjectId ref `User`, required
- `resource`: ObjectId ref `Resource`, required
- `downloadedAt`: Date
- **Indexes**: `{ user: 1, downloadedAt: -1 }`, `{ resource: 1, downloadedAt: -1 }`, `{ downloadedAt: -1 }`

## 6. Report (`reports`)
- `reportedBy`: ObjectId ref `User`, required
- `resource`: ObjectId ref `Resource`, required
- `reason`: Enum (`Inappropriate Content`, `Copyright Violation`, `Incorrect / Outdated Material`, `Corrupted / Unreadable File`, `Spam / Duplicate`, `Other`)
- `description`: String
- `status`: Enum (`OPEN`, `UNDER_REVIEW`, `RESOLVED`, `DISMISSED`), default `OPEN`
- `reviewedBy`: ObjectId ref `User`
- `resolutionNote`: String
- `createdAt`, `updatedAt`: Date

## 7. Taxonomy (`taxonomies`)
- `name`: String, required
- `slug`: String, lowercase, required
- `type`: Enum (`category`, `subject`, `branch`)
- `description`: String
- `isActive`: Boolean, default `true`
- **Unique Index**: `{ type: 1, slug: 1 }`
