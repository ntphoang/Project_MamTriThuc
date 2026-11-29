# Mầm Tri Thức

V1: phụ huynh đăng nhập, trẻ chọn **môn → kỹ năng → bài học**, học và xem tiến độ. Một tài khoản dùng cho một trẻ. Hiện chỉ Tiếng Việt có bài đã phát hành.

## Chạy local

Yêu cầu Node.js và npm. Cài package bằng `npm install`. Tạo `apps/frontend/.env.local` và `apps/backend/.env` từ các file `.env.example`; chỉ dùng public Supabase URL/anon key ở frontend, không commit secret.

Trong hai terminal riêng:

```bash
npm run build:backend
npm run start --workspace @mam-tri-thuc/backend
npm run start --workspace @mam-tri-thuc/frontend -- --web --port 8083
```

Đặt `EXPO_PUBLIC_API_URL` ở frontend trùng địa chỉ backend, mặc định `http://localhost:3000`. Mở `http://localhost:8083/auth/login`; sau login ứng dụng vào `/learn/home`. Backend có `GET /health` công khai. Khi sửa backend, build và khởi động lại tiến trình.

## Kiểm tra

```bash
npm run typecheck
npm run lint
npm run format:check
npm run test
npm run build:frontend
npm run content:validate
```

## Cấu trúc

- `apps/frontend`: Expo Router, Auth, danh mục học, player và thống kê.
- `apps/backend`: API Bearer cho hồ sơ học, bài published, phiên học và tiến độ.
- `packages/`: domain và API contracts.
- `database/migrations/`: lịch sử schema; giữ lại dù feature V1 không dùng tất cả bảng.
- `content/vi/`: nguồn nội dung đã biên tập, không phải dữ liệu giả production.
- `docs/PROJECT.md`: trạng thái và acceptance criteria hiện hành.
- `docs/03-design-system.md`: token/UI; `docs/FUTURE.md`: tính năng hoãn sau V1.

Không dùng service-role key trong client. Chưa coi V1 được nghiệm thu đến khi có E2E bằng tài khoản test riêng và kiểm tra trên thiết bị thật.
