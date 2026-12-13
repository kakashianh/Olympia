# Olympia Camera LAN (5 laptop)

## Kiến trúc
- WebRTC P2P mesh: tối đa 5 laptop (MC + 4 thí sinh); video truyền trực tiếp giữa các trình duyệt.
- WebSocket signaling chạy trên máy chủ Olympia trong LAN, chỉ chuyển tiếp SDP/ICE, không nhận video.
- Không cần Supabase, LiveKit Cloud, STUN/TURN Internet khi 5 máy cùng LAN.
- Mỗi laptop đăng nhập đúng một vai trò/vị trí: MC hoặc một trong 4 thí sinh.

## 1. Chuẩn bị HTTPS nội bộ
Trình duyệt chỉ cấp quyền camera trong secure context. Dùng `mkcert` trên máy chủ LAN.

1. Cài mkcert và cài local CA trên máy chủ.
2. Lấy IP LAN cố định của máy chủ, ví dụ `192.168.1.10`.
3. Tại thư mục dự án, tạo chứng chỉ:
   ```bash
   mkcert -key-file certs/lan-key.pem -cert-file certs/lan-cert.pem 192.168.1.10 localhost 127.0.0.1
   ```
4. Chạy `mkcert -CAROOT` trên máy chủ, lấy riêng file `rootCA.pem` trong thư mục đó. Cài/trust file này vào kho chứng chỉ tin cậy của từng laptop còn lại. **Không bao giờ sao chép hoặc chia sẻ `rootCA-key.pem`**.
   - Windows: mở `rootCA.pem` → Install Certificate → Local Machine → Trusted Root Certification Authorities.
   - macOS: mở Keychain Access, import vào System, đặt Trust thành Always Trust.
   - Linux: cài root CA vào kho CA hệ thống theo distro.
5. Đảm bảo firewall máy chủ cho phép TCP cổng 4173 trong mạng LAN.

## 2. Chạy Olympia trong LAN
Trên máy chủ:
```bash
npm install
npm run build
npm run start:lan
``

Mở trên cả 5 laptop:
`https://192.168.1.10:4173/Olympia/`

Mỗi máy cấp quyền camera khi trình duyệt hỏi. MC chọn vai trò MC; 4 laptop còn lại chọn đúng thí sinh 1–4. Tất cả dùng cùng mã phòng trong URL (mặc định `olympia-live`).

## 3. Lưu ý vận hành
- Máy chủ và 5 laptop phải cùng mạng LAN; router/switch vẫn phải hoạt động khi mất Internet.
- Chất lượng phụ thuộc Wi-Fi/LAN và camera laptop. Ưu tiên Wi-Fi 5 GHz hoặc Ethernet.
- Mỗi người cần chọn vị trí duy nhất. Nếu cùng một vị trí được đăng nhập hai lần, máy thứ hai bị từ chối.
- Chứng chỉ trong `certs/` và private key không được commit lên Git.
- Mỗi máy tự gửi một luồng video đến bốn máy còn lại. Không có âm thanh trong bản triển khai này.
- Bản P2P mesh hiện là nền tảng ban đầu; cần kiểm tra thực tế trên đủ 5 laptop và trình duyệt trước khi dùng trong chương trình trực tiếp.
