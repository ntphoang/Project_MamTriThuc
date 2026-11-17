# Mầm Tri Thức — Architecture Brief

## Mục tiêu

Domain độc lập UI/provider; server là nguồn dữ liệu chính; published content mới được trả cho trẻ; parent ownership và admin least privilege phải kiểm tra ở server/database.

## Cấu trúc repository

```text
mam-tri-thuc/
├─ apps/
│  ├─ frontend/
│  │  ├─ app/                    # Expo Router, chỉ route/layout cấp app
│  │  └─ src/
│  │     ├─ components/          # UI dùng chung
│  │     ├─ layouts/             # Auth/Child/Parent layout
│  │     ├─ pages/               # Màn hình nghiệp vụ
│  │     ├─ features/            # Logic theo chức năng
│  │     ├─ hooks/               # Hook dùng chung
│  │     ├─ services/            # API/auth/storage client
│  │     ├─ store/               # Zustand
│  │     ├─ design-system/       # tokens và primitives
│  │     └─ utils/
│  └─ backend/
│     └─ src/
│        ├─ modules/             # auth, profile, content, learning...
│        │  └─ <module>/
│        │     ├─ <module>.controller.ts
│        │     ├─ <module>.service.ts
│        │     ├─ <module>.repository.ts
│        │     ├─ <module>.entity.ts
│        │     ├─ <module>.dto.ts
│        │     └─ <module>.test.ts
│        ├─ config/
│        ├─ database/             # client/adapter database
│        ├─ integrations/         # Supabase và dịch vụ ngoài
│        ├─ guards/                # auth/role/ownership
│        ├─ errors/
│        └─ main.ts
├─ packages/
│  ├─ domain/                    # entity/rule thuần TypeScript
│  └─ contracts/                 # API DTO, error code
├─ database/                     # migrations, seeds, policies
├─ docs/
└─ package.json
```

Frontend dùng `features` để gom logic theo chức năng; backend dùng `modules` và các layer controller/service/repository/entity bên trong. Đây là modular monolith, chưa tách microservices.

## Ranh giới phụ thuộc

```text
Frontend page → feature hook/service → API client
Backend controller → service/use case → repository interface → database adapter
```

- `app/` chỉ điều hướng.
- `components/` không chứa business rule.
- `controller` không truy cập database trực tiếp.
- `domain` không phụ thuộc React Native, HTTP hoặc Supabase.
- Module không truy cập state nội bộ của module khác.

## Domain

`ParentAccount`, `ChildProfile`, `Subject`, `Skill`, `CurriculumMapping`, `LearningPath`, `Lesson`, `Activity`, `Question`, `Choice`, `LearningSession`, `Attempt`, `Progress`, `Recommendation`, `ParentInsight`, `AuditEvent`.

Child nhìn thấy skill/path; `gradeReference` chỉ dùng để khởi tạo/lọc đề xuất và mapping chương trình.

## Luồng dữ liệu

Client gửi access token → API xác thực parent và ownership → application service xử lý → Supabase Postgres/Storage lưu dữ liệu → API trả DTO tối thiểu.

Nộp answer cần `sessionId`, `questionId`, `clientAttemptId`, answer. Server validate, chấm theo published lesson version, lưu idempotent, cập nhật progress và trả feedback/recommendation.

## API lõi

```text
GET/POST/PATCH/DELETE /v1/children
GET /v1/children/:id/recommendations
GET /v1/lessons/:id
POST /v1/learning-sessions
POST /v1/learning-sessions/:id/attempts
POST /v1/learning-sessions/:id/complete
GET /v1/children/:id/progress
GET /v1/children/:id/insights
```

Admin content dùng draft → review → published → archived. Public API không trả draft.

## Quyền

- Parent: chỉ đọc/ghi/xóa hồ sơ và tiến độ của con mình.
- Child mode: chỉ đọc published lesson và ghi qua session được cấp.
- Admin: content workflow theo role, dữ liệu trẻ tối thiểu, thao tác nhạy cảm có audit.
- Request thiếu auth hoặc ownership phải fail-closed.

## Recommendation MVP

Rule-based: chưa học → bài cơ bản; đúng ổn định → tăng độ khó; sai liên tiếp → bài hỗ trợ; mỗi đề xuất có `reasonCode`.

## Roadmap

1. Product/domain/permission decisions và content slice Tiếng Việt.
2. Design system, app shell và responsive states.
3. Auth + child profile.
4. Published lesson + player + session/attempt idempotency.
5. Feedback + progress + recommendation.
6. Parent insight + time-break.
7. Privacy/delete, audit, RLS/API integration test.
8. Content review/publish, device QA, staging và beta.

## Cổng trước production

Supabase test project; OAuth config nếu dùng Google; schema/migration đã review; fail-closed auth; cross-parent tests; consent/delete/retention policy; mobile/device smoke test; build và preview evidence.

## Công cụ chất lượng code

Giai đoạn đầu chỉ dùng ESLint để kiểm tra code và Prettier để định dạng code. Chưa thêm test framework, monitoring, cache, queue hoặc framework backend khác ngoài stack đã chốt.
