# 🏍️ MotoShop – Website Bán Xe Máy

## Công nghệ sử dụng
- **Backend**: Node.js + Express.js
- **Frontend**: Vanilla JS SPA (Single Page Application) – không cần framework
- **Database**: In-memory (JSON trong RAM) – dữ liệu reset khi restart server
- **Auth**: Session-based + bcryptjs
- **Giao diện**: Dark theme, font Bebas Neue, thiết kế premium

---

## 🚀 Cài đặt & Chạy

```bash
# Bước 1: Di chuyển vào thư mục dự án
cd motoshop

# Bước 2: Cài đặt dependencies
npm install

# Bước 3: Chạy server
npm start
# Hoặc chạy development mode (cần nodemon):
npm run dev

# Mở trình duyệt: http://localhost:3000
```

---

## 🔑 Tài khoản Demo

| Tài khoản | Email                   | Mật khẩu |
|-----------|-------------------------|----------|
| Admin     | admin@motoshop.vn       | admin123 |
| User      | user@motoshop.vn        | user123  |

---

## 📋 Tính năng đầy đủ

### 🏠 Trang chủ
- Banner slideshow tự động (3 slide)
- Hiển thị danh mục xe
- Sản phẩm nổi bật (featured)
- Sản phẩm mới nhất
- Tin tức & bài viết
- Thương hiệu hàng đầu

### 🛍️ Trang sản phẩm
- Lọc theo danh mục (xe đua, địa hình, tay ga, côn, điện)
- Lọc theo thương hiệu
- Tìm kiếm theo tên
- Sắp xếp (giá tăng/giảm, bán chạy, mới nhất)

### 🔍 Chi tiết sản phẩm
- Thông tin đầy đủ, thông số kỹ thuật
- Giá, khuyến mãi, % giảm
- Nút yêu thích
- Thêm vào giỏ, điều chỉnh số lượng
- Đánh giá sản phẩm (chỉ người đã mua & hoàn thành đơn mới được đánh giá)

### 🛒 Giỏ hàng & Thanh toán
- Xem giỏ hàng, cập nhật số lượng
- 3 bước checkout: Địa chỉ → Vận chuyển → Thanh toán
- Nhập mã giảm giá (SALE10, NEWUSER, FREESHIP)
- Chọn phương thức vận chuyển (Tiêu chuẩn 50k, Hỏa tốc 150k, Tiết kiệm 30k)
- Chọn phương thức thanh toán (COD, Chuyển khoản, MoMo)

### 👤 Tài khoản người dùng
- Quản lý thông tin cá nhân
- Đổi mật khẩu
- Quản lý địa chỉ giao hàng (thêm, xóa, đặt mặc định)
- Lịch sử đơn hàng với trạng thái
- Danh sách yêu thích

### 🔧 Admin Panel (`/` → Đăng nhập admin → Admin Panel)
| Module           | Chức năng                                        |
|-----------------|---------------------------------------------------|
| Dashboard        | Thống kê tổng quan, biểu đồ doanh thu             |
| Quản lý Sản phẩm | Thêm, sửa, ẩn xe                                  |
| Danh mục         | CRUD danh mục (xe đua, địa hình...)               |
| Thương hiệu      | CRUD thương hiệu                                  |
| Đơn hàng         | Xem danh sách, duyệt, cập nhật trạng thái          |
| Mã giảm giá      | Tạo, xóa mã (%, cố định, miễn ship)              |
| Bài viết         | Tạo, sửa, xóa bài viết tin tức                   |
| Người dùng       | Xem danh sách, khóa/mở khóa tài khoản            |
| Doanh thu        | Báo cáo doanh thu, top sản phẩm bán chạy          |

---

## 🎫 Mã giảm giá Demo

| Mã        | Loại         | Giá trị          | Đơn tối thiểu |
|-----------|-------------|-----------------|---------------|
| SALE10    | Phần trăm   | 10% (tối đa 5M) | 10.000.000 ₫  |
| NEWUSER   | Cố định     | -500.000 ₫      | 5.000.000 ₫   |
| FREESHIP  | Miễn ship   | 100%             | 20.000.000 ₫  |

---

## 📁 Cấu trúc thư mục

```
motoshop/
├── server.js          # Backend chính (Express + API)
├── package.json
├── public/
│   ├── index.html     # Frontend SPA toàn bộ
│   └── uploads/       # Upload ảnh (nếu cần)
└── README.md
```

---

## 💡 Nâng cấp tiếp theo (Production)
- Thay in-memory DB bằng **MongoDB** hoặc **PostgreSQL**
- Thêm upload ảnh sản phẩm thực sự
- Tích hợp payment gateway (VNPAY, MoMo API thật)
- Thêm Redis cho session
- Deploy lên VPS/Railway/Render
