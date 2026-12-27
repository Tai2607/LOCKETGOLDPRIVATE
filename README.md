# Locket Gold Private — Server Tự Lưu Trữ Độc Lập 100% (Hạn 2099)

Bộ mã nguồn máy chủ mở khóa **Locket Gold Vĩnh Viễn (Hạn 2099)** tự lưu trữ độc lập, không phụ thuộc vào bất kỳ bên thứ ba nào, không cần cài app trung gian (Shadowrocket / Loon), cài đặt trực tiếp qua iOS Configuration Profile (`dns.mobileconfig`).

---

## 📁 Cấu Trúc Thư Mục

```text
├── index.tsx              # Toàn bộ mã nguồn server Bun: DoH spoofing, TLS port 8443, API RevenueCat spoofing, Web Dashboard
├── dns.mobileconfig       # File cấu hình DNS-over-HTTPS & Chứng chỉ gốc Private Root CA cho iPhone
├── Dockerfile             # Dockerfile chạy ứng dụng trên bất kỳ server / VPS nào
├── package.json           # Cấu hình dự án Bun / Node
├── certificates/          # Bộ chứng chỉ gốc và khóa riêng tư
│   ├── ca_cert.pem        # Chứng chỉ Root CA (Hạn 10 năm: 2026 - 2036)
│   ├── ca_key.pem         # Khóa bí mật của Root CA (Bảo mật tuyệt đối)
│   ├── server_cert.pem    # Chứng chỉ TLS nhánh cho api.revenuecat.com (395 ngày, chuẩn Apple)
│   └── server_key.pem     # Khóa bí mật TLS của Server
└── scripts/               # Bộ công cụ tự động hóa
    ├── verify_server.py   # Script kiểm tra toàn diện DoH, TLS Handshake và RevenueCat API
    └── renew_certs.py     # Script tự động ký lại chứng chỉ máy chủ sau 1 năm mà không cần cài lại hồ sơ trên iPhone
```

---

## 🚀 Cách Chạy & Triển Khai

### Cách 1: Chạy trực tiếp bằng Bun (Local hoặc VPS)
Yêu cầu máy đã cài **Bun** (`curl -fsSL https://bun.sh/install | bash` hoặc `powershell -c "irm bun.sh/install.ps1 | iex"`):

```bash
# Cài đặt và khởi chạy
bun run index.tsx
```
- Cổng HTTP/Dashboard: `3000` (đọc từ biến môi trường `PORT`)
- Cổng TLS: `8443`

### Cách 2: Chạy bằng Docker
```bash
# Build image
docker build -t locket-gold-private .

# Chạy container mở cả 2 cổng
docker run -d --name locket-server -p 3000:3000 -p 8443:8443 locket-gold-private
```

### Cách 3: Triển khai lên Railway (Khuyên dùng)
1. Đăng nhập vào [Railway](https://railway.com).
2. Tạo một **Project mới** -> Chọn **Deploy from Repo** (hoặc tạo Service rỗng).
3. Thêm biến môi trường:
   - `PORT` = `3000`
4. Cấu hình mạng trên Railway:
   - **Public Networking:** Bấm `Generate Domain` để nhận tên miền HTTPS công khai (ví dụ: `locket-gold-server-production.up.railway.app`).
   - **TCP Proxies:** Thêm một TCP Proxy trỏ cổng container `8443` ra ngoài. Bạn sẽ nhận được địa chỉ IP và Port công khai (ví dụ: `66.33.22.254:33051`).
5. Nếu đổi IP/Port của TCP Proxy, chỉ cần cập nhật lại giá trị `PROXY_IP` và `PROXY_PORT` ở đầu file `index.tsx` và trong file `dns.mobileconfig`.

---

## 📲 Hướng Dẫn Kích Hoạt Trên iPhone

1. Dùng trình duyệt **Safari** trên iPhone truy cập vào đường dẫn website của bạn hoặc tải trực tiếp file `dns.mobileconfig`.
2. Bấm **Cho phép (Allow)** để tải hồ sơ cấu hình về máy.
3. Mở **Cài đặt (Settings)** -> Bấm vào mục **Đã tải về hồ sơ (Profile Downloaded)** ở đầu trang -> Bấm **Cài đặt (Install)** và nhập mật khẩu màn hình.
4. **Bật Tin cậy Chứng chỉ (Bắt buộc):**
   - Vào **Cài đặt -> Cài đặt chung -> Giới thiệu -> Cài đặt tin cậy chứng chỉ** (ở cuối cùng).
   - Tìm mục **`Private Locket Gold Root CA`** và **Gạt BẬT XANH (ON)**.
5. Kiểm tra mục **Cài đặt -> Cài đặt chung -> VPN & Quản lý thiết bị -> DNS** đảm bảo đang tích chọn **`Locket Gold Private DNS`**.
6. Vuốt tắt hẳn app Locket ở đa nhiệm rồi mở lại. Huy hiệu vàng và tính năng Locket Gold hạn **2099** sẽ kích hoạt ngay lập tức!

---

## 🔑 Gia Hạn Chứng Chỉ Sau 1 Năm (Nếu Cần)

- Chứng chỉ Root CA cài trên iPhone có hạn **10 năm (đến 2036)**.
- Theo quy định bảo mật của Apple, chứng chỉ nhánh TLS máy chủ có thời hạn tối đa 398 ngày (đã ký 395 ngày).
- Sau hơn 1 năm nữa, bạn chỉ cần chạy:
  ```bash
  python scripts/renew_certs.py
  ```
  Script sẽ tự động lấy `ca_key.pem` ký ra `server_cert.pem` mới có hạn 395 ngày tiếp theo. Sau đó chỉ cần dán chứng chỉ mới vào `index.tsx` mà **người dùng trên iPhone không cần phải cài lại bất kỳ file nào**!
# LOCKETGOLDFORIPHONE
