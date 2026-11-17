# Mầm Tri Thức

Ứng dụng học tại nhà cho học sinh tiểu học Việt Nam, giúp trẻ học theo tốc độ riêng và giúp phụ huynh đồng hành qua từng bước nhỏ.

## Trạng thái dự án

- Project Foundation: hoàn thành.
- MVP-01 Design System và App Shell: hoàn thành.
- Chặng 1 — Auth phụ huynh: implementation local hoàn thành, đang review/closeout evidence.
- Chặng 2 — Hồ sơ trẻ: chưa bắt đầu.

> Auth hiện hỗ trợ email/mật khẩu, xác minh email, đăng nhập Google theo cấu hình Supabase, khôi phục mật khẩu, session restore, route guard và đăng xuất. Các feature học tập và hồ sơ trẻ chưa triển khai.

## Công nghệ

- Frontend: Expo, React Native, Expo Router, React Native Web, TypeScript.
- Form và validation: React Hook Form, Zod.
- State: Zustand.
- Auth/data adapter: Supabase Auth.
- Icon: Phosphor Icons.
- Backend: Node.js, TypeScript, HTTP server tối giản.
- Code quality: ESLint và Prettier.

## Cấu trúc repository

```text
apps/
├─ frontend/       # Expo app và Expo Router
└─ backend/        # Node.js API tối thiểu
packages/
├─ domain/         # Domain types/rules thuần TypeScript
└─ contracts/      # API contracts dùng chung
database/          # migrations, seeds, policies
docs/              # product, architecture, design và audit evidence
```

## Yêu cầu môi trường

- Node.js phiên bản tương thích với lockfile hiện tại.
- npm.
- Một Supabase project nếu muốn chạy đầy đủ Auth.

## Cài đặt

Từ thư mục gốc repository:

```bash
npm install
```

Tạo file môi trường local từ các file mẫu:

```text
apps/frontend/.env.local
apps/backend/.env
```

Frontend cần các biến:

```env
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
```

Backend cần các biến:

```env
PORT=3000
SUPABASE_URL=
SUPABASE_ANON_KEY=
```

Không commit file `.env`, access token, refresh token, service-role key hoặc OAuth secret.

## Chạy local

### Frontend

Chạy web Expo tại port `8083`:

```bash
npm run start --workspace @mam-tri-thuc/frontend -- --web --port 8083
```

Mở:

```text
http://localhost:8083/auth/login
```

Các route Auth chính:

- `/auth/login`
- `/auth/register`
- `/auth/forgot-password`
- `/auth/verify-email`
- `/auth/set-new-password`
- `/auth/reset-success`
- `/auth/session-expired`

### Backend

Build và chạy:

```bash
npm run build:backend
npm run start --workspace @mam-tri-thuc/backend
```

Mặc định backend chạy tại `http://localhost:3000`.

Endpoint public:

```text
GET /health
```

Response:

```json
{ "status": "ok" }
```

Endpoint Auth hiện có:

```text
GET /v1/auth/me
Authorization: Bearer <supabase-access-token>
```

Request thiếu hoặc có token không hợp lệ sẽ nhận `401`. Không đưa token thật vào log hoặc documentation output.

## Kiểm tra chất lượng

```bash
npm run typecheck
npm run lint
npm run format:check
npm run build:frontend
npm run build:backend
```

## Supabase Auth

Cần cấu hình trong Supabase Dashboard:

- Email provider và Email Confirmations.
- SMTP và Email Templates nếu dùng email riêng.
- Site URL và redirect allow-list cho web/native.
- Google provider, OAuth client và redirect URI nếu bật Google Sign-In.

Template email tiếng Việt mẫu nằm tại `docs/supabase-email-templates/`. Không commit credential SMTP hoặc OAuth secret.

## Quy ước nhánh

- `main`: bản chính thức, chỉ nhận thay đổi đã review.
- `dev`: nhánh tích hợp.
- `feat/<name>`: chức năng mới.
- `fix/<name>`: sửa lỗi hoặc điều chỉnh hiện có.

Ví dụ:

```bash
git switch -c feat/child-profile
git commit -m "feat: add child profile foundation"
git push -u origin feat/child-profile
```

Commit dùng Conventional Commits, không commit secret và không dùng dữ liệu giả làm dữ liệu production.

## Tài liệu

- `AGENTS.md`: quy định làm việc trong repository.
- `docs/01-product.md`: product brief.
- `docs/02-architecture.md`: architecture và layer rules.
- `docs/03-design-system.md`: token, component và responsive rules.
- `docs/05-decisions.md`: các quyết định đã chốt.
- `docs/06-implementation-plan.md`: roadmap và trạng thái milestone.
- `docs/07-backlog.md`: backlog hiện tại.
- `docs/08-design-handoff.md`: handoff thiết kế.
- `docs/09-auth-audit.md`: audit và các việc cần đóng của Auth.

## Phạm vi chưa triển khai

Child Profile CRUD, lesson player, learning path, progress, recommendation, parent report, admin content workflow và database schema nghiệp vụ chưa nằm trong implementation hiện tại.
