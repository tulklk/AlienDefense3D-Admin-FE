# Báo cáo bàn giao AlienDefense3D Admin V1.0

**IMPLEMENTED** đánh dấu phần đã viết. **VERIFIED LOCAL** đánh dấu kết quả đã chạy tại máy. **MOCK ONLY** đánh dấu tính năng dùng dữ liệu mẫu. **BLOCKED** đánh dấu phần đang chờ hợp đồng hoặc quyền truy cập backend. **NOT IMPLEMENTED** đánh dấu thao tác đã được để ở trạng thái không khả dụng. **NOT DEPLOYED** áp dụng cho Vercel. Hiện chưa có hạng mục nào đạt **VERIFIED BACKEND DEVELOPMENT**.

|   # | Hạng mục                | Kết quả                                                                                                                                                                       |
| --: | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|   1 | Cấu trúc dự án          | **IMPLEMENTED**. App Router, feature modules, UI primitives, API adapters, tests và CI nằm trong repository frontend.                                                         |
|   2 | Công nghệ               | **IMPLEMENTED**. Next.js 16, React 19, TypeScript strict, Tailwind 4, UI theo cấu trúc shadcn với Radix, Lucide, TanStack, React Hook Form, Zod, Recharts, Motion và Sonner.  |
|   3 | Design system           | **IMPLEMENTED**. Dark navy, cyan, purple, Geist, semantic tokens và logo UFO placeholder có thể thay thế.                                                                     |
|   4 | Xác thực                | **MOCK ONLY**. Phiên HttpOnly sau thử thách MFA mẫu, hồ sơ Owner/Analyst, hết phiên và đăng xuất. Xác thực thật **BLOCKED**.                                                  |
|   5 | BFF proxy               | **IMPLEMENTED**. Adapter cùng origin, danh sách route được phép, giới hạn body và timeout. Registry live trống. Các thao tác ghi live yêu cầu xác minh Development.           |
|   6 | Tích hợp API            | **BLOCKED**. Có adapter định kiểu, script tạo type từ OpenAPI và bảng đối chiếu. Thiếu hợp đồng để ánh xạ API Render.                                                         |
|   7 | Dashboard               | **MOCK ONLY**. Chỉ số, biểu đồ theo bản ghi, hoạt động gần đây và lối tắt theo quyền.                                                                                         |
|   8 | Players                 | **MOCK ONLY**. Tra đúng Player ID, hồ sơ, nhãn authority và mở Compose với ID điền sẵn.                                                                                       |
|   9 | Mail                    | **MOCK ONLY**. Compose, templates, drafts, lịch gửi, hủy lịch và mail đã gửi. Máy chủ mock xác minh nội dung, ràng buộc preview với thao tác và lưu kết quả theo mã thao tác. |
|  10 | In-game preview         | **IMPLEMENTED**. Khung Android, nội dung và phần thưởng cập nhật theo form. Claim chỉ để minh họa.                                                                            |
|  11 | Economy                 | **MOCK ONLY**. Gems và Energy hiện authority theo người chơi. Coins, Inventory và tổng toàn hệ thống không khả dụng.                                                          |
|  12 | Transactions            | **MOCK ONLY**. Danh sách, lọc, phân trang và chi tiết ledger. CSV export **NOT IMPLEMENTED** khi thiếu capability.                                                            |
|  13 | Reconciliation          | **MOCK ONLY**. Tra cứu chỉ đọc, so sánh số dư với ledger và hiển thị thao tác đang chờ.                                                                                       |
|  14 | LiveOps                 | **MOCK ONLY**. Kỳ hoạt động và trạng thái settlement ở chế độ chỉ đọc.                                                                                                        |
|  15 | Events                  | **MOCK ONLY**. Thời gian, trạng thái và thông tin phần thưởng mẫu.                                                                                                            |
|  16 | Seasons và Rankings     | **MOCK ONLY**. Danh sách mùa, bộ lọc theo mùa và thứ hạng mẫu.                                                                                                                |
|  17 | Customer Support        | **MOCK ONLY**. Ticket, ghi chú nội bộ, liên kết và mở luồng bồi thường qua mail. Gửi phản hồi và phân công **NOT IMPLEMENTED**.                                               |
|  18 | Admin Users             | **MOCK ONLY**. Danh sách chỉ đọc. Tạo, sửa, vô hiệu hóa và thu hồi phiên **NOT IMPLEMENTED**.                                                                                 |
|  19 | Roles                   | **MOCK ONLY**. Ma trận quyền chỉ đọc và kiểm tra quyền theo phiên. Thay đổi quyền live **BLOCKED**.                                                                           |
|  20 | Audit Logs              | **MOCK ONLY**. Lọc theo thời gian, actor, action và result, xem chi tiết và sao chép Request ID.                                                                              |
|  21 | System Health           | **MOCK ONLY**. Sáu dependency hiển thị Not checked. Probe thật **BLOCKED**.                                                                                                   |
|  22 | Responsive              | **VERIFIED LOCAL**. Compose kiểm tra chiều rộng ở 1920, 1440, 1366, 1280, 1024, 768 và 390 px.                                                                                |
|  23 | Accessibility           | **VERIFIED LOCAL** trong các luồng được thử. Nhãn form, focus, thông báo lỗi và mở/đóng drawer bằng bàn phím.                                                                 |
|  24 | Performance             | **IMPLEMENTED**. Server Components, tải biểu đồ theo trang, phân trang server, font cục bộ và no-store cho phiên. Chưa đo trên Vercel.                                        |
|  25 | Automated tests         | **VERIFIED LOCAL**. 7 unit test, 7 Playwright test, lint, typecheck và production build đều qua.                                                                              |
|  26 | Screenshot              | **VERIFIED LOCAL**. 19 ảnh thật của ứng dụng chạy ở mock mode. [Danh sách ảnh](SCREENSHOT_REVIEW.md).                                                                         |
|  27 | Khởi động Windows       | **VERIFIED LOCAL**. Node.js 24, `npm ci`, sao chép `.env.example` và `npm run dev`. [README](../README.md).                                                                   |
|  28 | Vercel                  | **NOT DEPLOYED**. Có hướng dẫn cấu hình Next.js server runtime và môi trường preview. [Hướng dẫn](DEPLOY_VERCEL.md).                                                          |
|  29 | Biến môi trường         | **IMPLEMENTED**. `ADMIN_DATA_MODE`, `APP_ORIGIN`, `ADMIN_API_BASE_URL` và `BFF_SHARED_SECRET` dùng phía server. [Biến môi trường](ENVIRONMENT_VARIABLES.md).                  |
|  30 | API còn thiếu           | **BLOCKED**. Chưa xác minh endpoint và capability cho toàn bộ nhóm live trong [ma trận API](API_INTEGRATION_MATRIX.md).                                                       |
|  31 | Điều kiện còn thiếu     | **BLOCKED**. Backend OpenAPI, auth/MFA, RBAC, xác nhận môi trường Development, tích hợp UGS và tài nguyên game chính thức.                                                    |
|  32 | Việc cần owner cung cấp | Cung cấp hợp đồng backend, tài liệu auth/RBAC/capabilities và quyền truy cập Development để xác minh. Cấu hình repo riêng tư và Vercel theo tài liệu khi triển khai.          |

Phiên và dữ liệu mock nằm trong bộ nhớ tiến trình. Đăng xuất hoặc khởi động lại sẽ tạo lại trạng thái mẫu khi đăng nhập. Build production đã được thử ở live mode khóa và ở mock mode cục bộ. Luồng gửi thử ghi bản ghi mô phỏng, không thay đổi tài nguyên game.
