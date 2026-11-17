# AUTH-01 — Audit Auth hiện tại

> Ngày audit: 16/11/2026  
> Phạm vi thiết kế: Figma Mobile P0 tại 360/393/430px  
> Trạng thái: Audit được cập nhật ngày 17/11/2026; Auth implementation local đã hoàn tất phần code chính và đang review/closeout. Product Owner đã xác nhận Google Sign-In thuộc MVP-02 với điều kiện cấu hình OAuth được xác minh.

## Reconciliation với implementation hiện tại — 17/11/2026

- Đã có route/state: `login`, `register`, `forgot-password`, `email-sent`, `verify-email`, `set-new-password`, `reset-success`, `error`, `session-expired` và `account`.
- Đã có `AuthSessionProvider` ở root, restore session, auth listener cleanup, protected route và session-expired state.
- Đã có Supabase adapter cho register, login, Google OAuth, resend verification, password recovery, update password, logout và error mapping.
- Backend đã có `/health` public, `/v1/auth/me` protected, Bearer parsing, Supabase user verification và JSON `401` fail-closed.
- Các lệnh local gần nhất: typecheck, lint, format check, frontend web build và backend build đều pass.
- Chưa có trong repository đủ evidence trực quan/accessibility cho các kích thước yêu cầu; trạng thái Supabase redirect/provider/template cần xác minh theo môi trường đang chạy, không suy ra chỉ từ code.

## Cập nhật implementation — 17/11/2026

- Đã thêm app-level `AuthSessionProvider`, cleanup listener và trạng thái session-expired.
- Đã thêm state route Email sent, Verify email, Set new password, Reset success, Session expired và Error; login/register/forgot password đã có CTA disabled theo validity và thông báo Google disabled.
- Đã thêm backend Bearer guard fail-closed cho `GET /v1/auth/me`; `/health` vẫn công khai. Server dùng Supabase Auth endpoint để lấy identity tối thiểu.
- Đã thêm input focus ring và live region cho lỗi field. Evidence visual 360/393/430, intended redirect, resend/cooldown, recovery callback end-to-end và page composition route mỏng vẫn cần hoàn tất trước khi đóng AUTH-01.
- Đã nối redirect xác minh email theo origin/deep link và triển khai nút Google OAuth qua Supabase adapter. Nếu đăng ký vẫn không gửi email, cần kiểm tra `Auth > Providers > Email > Confirm email` và SMTP/email template trong Dashboard; code không thể bật provider hoặc SMTP thay cho cấu hình môi trường.
- Đã bổ sung mapping lỗi redirect/SMTP để không còn che mất nguyên nhân cấu hình bằng thông báo chung. Supabase vẫn có thể trả phản hồi obfuscated cho email đã tồn tại; cần thử một email mới khi kiểm chứng gửi confirmation.

## 1. Current status

- Frontend đã có route `/auth/login`, `/auth/register`, `/auth/forgot-password`, `/auth/account`; Supabase Auth email/password là integration thật.
- Client dùng `EXPO_PUBLIC_SUPABASE_URL` và `EXPO_PUBLIC_SUPABASE_ANON_KEY`, session persistence qua `localStorage` trên web và `expo-secure-store` trên native; auto refresh được bật.
- Không có demo identity, admin fallback hoặc service-role key trong frontend. Khi thiếu cấu hình, client fail-closed và protected route quay về login.
- React Hook Form + Zod đã dùng cho ba form; validation chạy khi blur và field error nằm gần input. Password visibility và button loading đã có.
- Auth flow đã có các route/state nêu trong phần reconciliation; cần kiểm tra end-to-end trên Supabase thật để đóng acceptance.
- Protected route hiện áp dụng cho `/auth/account` qua `AuthGuard`; chưa có app nghiệp vụ parent ngoài account vì Child Profile chưa bắt đầu.
- Backend đã có auth guard cho `/v1/auth/me`; chưa có API nghiệp vụ nào khác.
- Supabase project `mam-tri-thuc` đang được sử dụng. Email/SMTP và Google provider đã được cấu hình theo các thao tác Dashboard của Product Owner, nhưng redirect allow-list, template và provider readiness vẫn cần evidence môi trường; không lưu credential trong tài liệu.

## 2. Figma-to-code gap

| Screen/state              | Code hiện tại                                                                                          | Figma requirement                                                                                         | Gap                                                                                                                                                                                        | Priority |
| ------------------------- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| Login                     | Có `/auth/login`; email/password, eye toggle, loading, inline validation, forgot link, Google disabled | Hero 360px, sheet từ y=310, padding 24, input/button 50px pill, Google button và explanation khi disabled | Token/layout chưa được QA pixel-level ở 360/393/430; Google disabled không có explanation; server/network/config error bị quy về invalid credentials; CTA chưa disabled theo form validity | High     |
| Register                  | Có `/auth/register`; 3 field và mismatch inline                                                        | Đúng thứ tự, CTA chỉ enable khi hợp lệ, copy “Tạo tài khoản phụ huynh”, verify-email transition           | Copy khác; CTA chưa disabled khi invalid; sign-up không có session không chuyển state; chưa có success/verify flow                                                                         | High     |
| Forgot password           | Có `/auth/forgot-password`; email validation và loading                                                | Primary send + secondary back; không tiết lộ email tồn tại                                                | Thành công không có UI/redirect; back đang là inline footer, không phải secondary button; chưa có chống gửi lặp/cooldown                                                                   | Critical |
| Email sent                | Có `/auth/email-sent` với trạng thái tĩnh                                                              | State riêng, masked email, CTA quay lại/open mail, resend state                                           | Cần kiểm tra UX/evidence resend và email thật                                                                                                                                              | Medium   |
| Invalid credentials/Error | Có `/auth/error` và inline error mapping                                                               | Error screen thân thiện, retry primary, forgot secondary, back luôn có                                    | Cần QA các nhánh network/config trên môi trường lỗi                                                                                                                                        | Medium   |
| Loading                   | Button loading và guard loading có                                                                     | Loading được announce; CTA disabled; không chớp                                                           | Có nền tảng, nhưng chưa có screen-level recovery và chưa QA screen reader/focus                                                                                                            | Medium   |
| Verify email              | Có `/auth/verify-email` và resend adapter                                                              | Email card, open email, resend/cooldown, đổi email, loading announce                                      | Cần QA resend/cooldown và callback trên Supabase thật                                                                                                                                      | Medium   |
| Set new password          | Có `/auth/set-new-password`, recovery callback và update password                                      | Hai password field, guidance, mismatch inline, update loading                                             | Cần QA link recovery hết hạn và session recovery trên Supabase thật                                                                                                                        | Medium   |
| Password reset success    | Có `/auth/reset-success`                                                                               | Success icon + text, một CTA về login                                                                     | Cần evidence visual                                                                                                                                                                        | Low      |
| Session expired           | Có `/auth/session-expired` qua AuthSessionProvider/AuthGuard                                           | Giải thích phiên hết hạn và CTA đăng nhập lại                                                             | Chưa có test tự động cho event expired/intended route                                                                                                                                      | Medium   |
| Google OAuth              | Có `signInWithOAuth`; button enable khi Supabase env có                                                | Google button dùng brand icon; disabled explanation nếu chưa cấu hình                                     | Cần xác nhận provider/OAuth client/redirect allow-list trên môi trường triển khai                                                                                                          | Medium   |
| Sign out                  | Có trên `/auth/account`                                                                                | Loading/error an toàn, session bị xóa, quay về login                                                      | Có luồng cơ bản; chưa có test và chưa xác minh revoke semantics/multi-device expectation                                                                                                   | Medium   |
| Mobile 360/393/430        | Layout dùng width co giãn, gutter token và max 430                                                     | Fidelity ở 393; wrap ở 360; whitespace ở 430; text 200% không clip                                        | Chưa có evidence trực quan cho cả ba width; desktop không thuộc freeze                                                                                                                     | High     |
| Accessibility/focus       | Có labels, eye label, live region, focus style và inline field error                                   | Focus ring, field error association, focus field đầu lỗi, disabled state, touch ≥44                       | Cần kiểm tra screen reader/keyboard và lưu evidence                                                                                                                                        | Medium   |

Các khác biệt token đáng chú ý: Figma dùng primary `#2F7D52`, text `#183B29`, secondary text `#496354`, border `#B8D8C0`, input/button 50–52px và radius pill. Code đã có token gần handoff nhưng cần audit lại mọi primitive; không được hard-code riêng trong screen.

## 3. File plan

### Files to create

```text
apps/frontend/app/auth/email-sent.tsx
apps/frontend/app/auth/verify-email.tsx
apps/frontend/app/auth/set-new-password.tsx
apps/frontend/app/auth/password-reset-success.tsx
apps/frontend/app/auth/error.tsx
apps/frontend/src/pages/auth/login-page.tsx
apps/frontend/src/pages/auth/register-page.tsx
apps/frontend/src/pages/auth/forgot-password-page.tsx
apps/frontend/src/pages/auth/email-sent-page.tsx
apps/frontend/src/pages/auth/verify-email-page.tsx
apps/frontend/src/pages/auth/set-new-password-page.tsx
apps/frontend/src/pages/auth/password-reset-success-page.tsx
apps/frontend/src/pages/auth/auth-error-page.tsx
apps/frontend/src/features/auth/auth-session-provider.tsx
apps/frontend/src/features/auth/auth-recovery.ts
apps/backend/src/integrations/supabase-auth.ts
apps/backend/src/guards/auth-guard.ts
apps/backend/src/errors/http-error.ts
docs/evidence/auth-*.md
```

### Files to modify

```text
apps/frontend/app/_layout.tsx
apps/frontend/app/auth/_layout.tsx
apps/frontend/app/auth/login.tsx
apps/frontend/app/auth/register.tsx
apps/frontend/app/auth/forgot-password.tsx
apps/frontend/app/auth/account.tsx
apps/frontend/src/components/auth-guard.tsx
apps/frontend/src/components/sign-out-button.tsx
apps/frontend/src/design-system/components.tsx
apps/frontend/src/design-system/tokens.ts
apps/frontend/src/features/auth/auth-schemas.ts
apps/frontend/src/services/auth-service.ts
apps/frontend/src/services/supabase-client.ts
apps/frontend/src/layouts/app-shell.tsx
apps/backend/src/main.ts
apps/frontend/.env.example
docs/05-decisions.md
docs/06-implementation-plan.md
```

Các file trong `app/` phải trở về vai trò route mỏng; page composition và feature logic chuyển vào `src/pages/auth`/`src/features/auth` theo coding standards.

### Files to remove

```text
Không đề xuất xóa file ở AUTH-01.
```

`auth-form-store.ts` cần được đánh giá lại trong AUTH-02: submit state theo form có thể để React Hook Form quản lý; không xóa trước khi xác nhận không còn consumer.

## 4. Auth data flow

```text
Form
→ React Hook Form + Zod validation
→ auth feature/use case
→ Supabase Auth adapter
→ SecureStore (native) / localStorage (web)
→ app-level auth state
→ route guard
→ protected app

Protected API request
→ Authorization: Bearer <access token>
→ backend auth guard
→ Supabase JWT/user verification
→ authenticated parent context
→ controller/service
```

Không dùng `user_metadata` để quyết định role/ownership. Backend phải fail-closed và chỉ đưa identity tối thiểu vào request context.

## 5. Credential/dependency checklist

### Đã có

- `EXPO_PUBLIC_SUPABASE_URL` và `EXPO_PUBLIC_SUPABASE_ANON_KEY` được cấu hình local; `.env.example` chỉ có placeholder rỗng.
- Supabase project `mam-tri-thuc` ở trạng thái active healthy.
- `@supabase/supabase-js`, `expo-secure-store`, React Hook Form, Zod và Zustand.
- Expo `58.0.25`, Expo Router `58.0.31`, React `19.3.1`, React Native `0.88.1`, React Native Web `0.21.4`.

### Cần cấu hình/xác minh

- Supabase Site URL và redirect allow-list cho local web, preview/staging và `mamtrithuc://` recovery callback.
- Email confirmation policy/template và password recovery template.
- Google provider enabled state, OAuth Client ID/Secret và redirect URI trong Supabase; project có Google identities nhưng điều này không chứng minh cấu hình hiện tại hoàn chỉnh.
- Bật leaked-password protection trong Supabase Auth; Security Advisor đang báo `WARN`.
- Cơ chế backend xác minh access token/JWT và issuer/audience/project binding.

### Chưa cần cho local

- Service-role key ở frontend: không cần và bị cấm.
- Google OAuth nếu Product Owner tiếp tục quyết định giữ disabled.
- Database schema cho Child Profile/business data trong AUTH-01.

### Không được gửi qua chat

- Password, OTP, access token, refresh token, OAuth Client Secret, private key, service-role/secret key.

## 6. Implementation sequence

### AUTH-02 — Auth client and environment

- Chốt redirect matrix, email policy và Google scope; chuẩn hóa Supabase adapter, app-level auth state và error taxonomy.
- Tách route khỏi page/feature; bật leaked-password protection qua dashboard sau khi PO duyệt thay đổi môi trường.

### AUTH-03 — Login

- Khớp Figma Mobile P0; phân biệt validation, invalid credentials, network và configuration state; redirect đúng intended route.

### AUTH-04 — Register

- Hoàn thiện form validity/disabled state; xử lý cả session tức thời và email confirmation; điều hướng Verify email.

### AUTH-05 — Forgot password

- Hoàn thiện Email sent, resend/cooldown, recovery callback, Set new password và success state.

### AUTH-06 — Session persistence and route guard

- Một auth provider/store cấp app; session restore/refresh; protected route group; session-expired state; backend Bearer guard fail-closed.

### AUTH-07 — Logout and error states

- Logout, invalid credentials, network/config/error recovery; không log credential/token/PII thừa; response backend `401` thống nhất.

### AUTH-08 — Responsive/accessibility QA

- QA 360/393/430, text 200%, keyboard/screen reader, focus/error linkage, touch target và evidence.

## 7. Acceptance criteria

### AUTH-02

- Environment matrix và redirect URLs được ghi trong docs mà không chứa secret.
- Supabase adapter fail-closed; không demo fallback; client chỉ dùng publishable/anon key.
- Auth event/session có một nguồn state cấp app; không lưu password trong Zustand/storage/log.
- Error taxonomy phân biệt validation, auth, network, config và recovery mà không lộ lỗi kỹ thuật.

### AUTH-03

- Login khớp frame 360/393/430; email/password có label, Phosphor icon, Eye/EyeSlash và focus/error state.
- Validation blur/submit hiển thị cạnh field; submit invalid focus field đầu lỗi.
- Loading khóa submit; invalid credentials thân thiện; login thành công chuyển tới intended protected route.
- Google button chỉ hoạt động khi provider/redirect được xác minh; nếu disabled phải có explanation.

### AUTH-04

- Email, password và confirmation dùng Zod; mismatch inline; CTA disabled khi form chưa hợp lệ hoặc đang submit.
- Sign-up có session đi vào protected flow; sign-up cần confirmation đi tới Verify email.
- Không lộ email tồn tại qua lỗi chi tiết ngoài policy đã chốt; không log password.

### AUTH-05

- Forgot password luôn trả UX chống enumeration; success đi tới Email sent.
- Email sent hiển thị email masked/phù hợp; resend có cooldown và loading; có open-email/back action.
- Recovery link mở đúng route trên web/native; Set new password xử lý recovery session, hai field và mismatch inline.
- Update thành công đi tới Password reset success; link hết hạn có recovery action rõ.

### AUTH-06

- Session tồn tại qua reload/restart theo platform, auto refresh hoạt động và subscription được cleanup.
- Protected route chưa auth/expired đều fail-closed; expired có state riêng và intended route an toàn.
- Backend: thiếu/malformed/invalid/expired Bearer token trả `401` JSON thống nhất; token hợp lệ tạo parent identity context tối thiểu.
- Không có admin/demo fallback; không tin role từ user-editable metadata.

### AUTH-07

- Logout xóa local session và redirect login; loading/error được announce.
- Không log password, access token, refresh token hoặc auth payload; UI không hiển thị lỗi kỹ thuật.
- Error screen có retry, back/forgot action đúng Figma; backend không trả PII không cần thiết.

### AUTH-08

- Có evidence cho Login/Register/Forgot/Email sent/Error/Verify/Set password/Success ở 360, 393 và 430px.
- Không overflow/cắt tiếng Việt; form/CTA full-width; touch target ≥44px; text 200% vẫn scroll và dùng được.
- Focus ring rõ; error được liên kết accessibility với field; live region cho loading/success/error; password toggle có label.
- Typecheck, ESLint, Prettier, frontend build, backend build và các auth/security test phù hợp đều pass.

## 8. Risks and blockers

### Critical

- Chưa có blocker code local được phát hiện; việc đóng release còn phụ thuộc xác minh Supabase và evidence QA.

### High

- Supabase leaked-password protection và các cảnh báo Security Advisor cần được kiểm tra lại trên project hiện tại ([remediation](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection)).
- Chưa có mobile visual/accessibility evidence tại 360/393/430 và evidence tablet/desktop cho layout two-card.

### Medium

- Google identities/provider đã được dùng; readiness của client/redirect allow-list vẫn cần xác minh và lưu bằng chứng không chứa secret.
- `getSession()` phù hợp restore phía client nhưng không được dùng thay server-side token verification.
- Một số route vẫn chứa page composition trực tiếp; đây là khoản nợ layer cần xử lý sau khi đóng Auth, không phải blocker runtime hiện tại.
- Security Advisor báo bảng `learning.parent_profiles` bật RLS nhưng chưa có policy. Bảng này ngoài AUTH-01, nhưng phải giữ inaccessible và được review trước Child Profile ([remediation](https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy)).

### Low

- Tablet/desktop đã có responsive implementation hai card nhưng chưa có high-fidelity Figma freeze.
- Asset logo/auth illustration hiện là asset local đang dùng; production ownership/license chưa được ghi nhận.

## Audit evidence

- Đã đọc `AGENTS.md` và `docs/01`–`08`.
- Đã đối chiếu Figma file `AILtutS0GFqe5DRAno8PBI`, page `03 — Auth`, các frame `2:2`, `2:43`, `2:85`, `16:2`, `16:16`, `43:2`, `43:21`, `43:55`.
- Đã kiểm tra route/component/service/session/storage/backend/env key/dependency hiện tại.
- Đã kiểm tra Supabase project status, provider identities dạng aggregate và Security Advisor; không đọc hoặc ghi secret.
- Đã đối chiếu implementation hiện tại, route, service, session provider, backend guard và các lệnh build/typecheck; chưa đọc hoặc ghi secret.

## Product Owner decision

- Google Sign-In **thuộc MVP-02**.
- Email/password được triển khai và kiểm chứng trước.
- Google button chỉ được enable sau khi xác minh provider, OAuth Client và redirect allow-list trên Supabase.
- Nếu Supabase chưa đủ cấu hình, button phải giữ disabled kèm explanation; không dùng demo/fallback auth. Code hiện chỉ suy ra khả năng enable từ biến môi trường, nên provider/redirect vẫn phải được xác minh ngoài code.

**Bước tiếp theo:** hoàn tất review/closeout Chặng 1 bằng evidence responsive/accessibility và xác minh Supabase redirect/email/Google configuration; chưa bắt đầu Chặng 2 cho tới khi các mục này được ghi nhận.
