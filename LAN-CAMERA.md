# Olympia Camera LAN (5 laptop)

## Kiến trúc
- WebRTC P2P mesh: tối đa 5 laptop, video đi trực tiếp giữa các trình duyệt.
- WebSocket signaling chạy trên chính máy chủ Olympia trong LAN.
- Không dùng Supabase, LiveKit Cloud, STUN/TURN Internet cho kết nối cùng LAN.
- Mỗi laptop cần một ID người tham gia ổn định và duy nhất trong phòng.

## Chuẩn bị HTTPS nội bộ
Trình duyệt chỉ cho phép camera trong secure context. Dùng `mkcert` trên máy chủ LAN để tạo chứng chỉ được các laptop tin cậy.

1. Cài mkcert trên máy chủ và từng laptop theo hướng dẫn của dự án mkcert.
2. Trên máy chủ, lấy IP LAN (ví dụ `192.168.1.10`) và tạo chứng chỉ:
   ```bash
   mkcert -install
   mkdir -p certs
   mkcert -key-file certs/lan-key.pem -cert-file certs/lan-cert.pem 192.168.1.10 localhost 127.0.0.1
   ```
3. Cài/trust CA root của mkcert trên từng laptop còn lại. Không chia sẻ private key CA.
4. Chạy:
   ```bash
   npm install
   npm run build
   npm run start:lan
   ```
5. Truy cập `https://192.168.1.10:4173` từ 5 laptop. Mở cổng TCP 4173 trên firewall máy chủ.

## Ghi chú
- `certs/` không được commit lên Git; private key chỉ nằm trên máy chủ.
- Signaling server giới hạn 5 peer/phòng và chỉ relay signaling, không nhận luồng video.
- Phần UI camera và WebRTC peer lifecycle sẽ được tích hợp tiếp vào các avatar Olympia.
