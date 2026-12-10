# Mầm Tri Thức — Coding Standards

## Công cụ chất lượng code

- **ESLint:** kiểm tra lỗi và các pattern code không an toàn.
- **Prettier:** tự động định dạng code thống nhất.
- Đây là hai công cụ bổ sung duy nhất được chốt ở giai đoạn khởi đầu; công cụ khác phải được duyệt trước khi thêm.

## Naming

| Đối tượng            | Quy tắc                        | Ví dụ                      |
| -------------------- | ------------------------------ | -------------------------- |
| File/thư mục         | `kebab-case`                   | `child-profile-service.ts` |
| Component/class/type | `PascalCase`                   | `ChildProfileCard`         |
| Biến/hàm             | `camelCase`                    | `createChildProfile`       |
| Hằng số thật         | `SCREAMING_SNAKE_CASE`         | `MAX_SESSION_MINUTES`      |
| Boolean              | `is/has/can/should`            | `isPublished`              |
| ID                   | nêu rõ đối tượng               | `childId`, `lessonId`      |
| Database             | `snake_case`, số nhiều         | `child_profiles`           |
| API path             | danh từ số nhiều, `kebab-case` | `/v1/learning-sessions`    |

Không dùng tên mơ hồ như `data`, `result`, `helper`, `manager`, `common` nếu không có ngữ cảnh rõ.

## Tách file

- Một file/component/service chỉ có một trách nhiệm chính.
- `app/` chỉ route và layout cấp app.
- `pages/` kết hợp UI và feature để tạo màn hình.
- `features/` chứa logic riêng của chức năng.
- Backend module chứa `controller`, `service`, `repository`, `entity`, `dto`, `validator`.
- Tách file khi vượt khoảng 300 dòng, có nhiều trách nhiệm hoặc khó test.

## Layer rules

```text
Page → Feature → API client
Controller → Service → Repository → Database adapter
```

- UI không gọi database provider trực tiếp; chỉ backend/repository truy cập MariaDB.
- Controller không chứa business rule hoặc SQL.
- Domain không phụ thuộc UI/framework/provider.
- Không tạo import vòng giữa các module.

## Comment và TODO

Comment giải thích lý do, không mô tả lại code hiển nhiên:

```ts
// clientAttemptId prevents duplicate results after a network retry.
```

TODO/FIXME phải có mã việc trong `future-ideas.md` hoặc `product-requirements.md`:

```ts
// TODO(FUTURE-LEARNING): Add a reviewed recommendation rule.
```

## API, database và test

- API dùng version `/v1`, error envelope thống nhất và kiểm tra auth/ownership ở server.
- Database dùng `snake_case`, khóa ngoại `<entity>_id`, thời gian UTC, migration tuần tự.
- Test mô tả hành vi: `rejects cross-parent access`, `does not duplicate an attempt`.
- Mỗi module cần unit test; endpoint quan trọng cần integration/security test.

## Commit

Dùng Conventional Commits:

```text
feat(lesson): add attempt submission
fix(auth): reject missing bearer token
test(progress): cover mastery transition
docs(architecture): define module boundaries
```
