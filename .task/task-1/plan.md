# Task 1 — Khôi phục âm thanh realtime và bổ sung bắt đầu lại trận đấu

> Phạm vi triển khai trên nhánh `feature/game-state-persistence`, dùng Supabase project hiện tại. Không tạo Supabase branch, không merge vào `main` khi chưa có xác nhận của chủ dự án.

## Mục tiêu và nguyên tắc

- [ ] Khi thí sinh tải lại trang hoặc vào lại phòng, trạng thái trận đấu được khôi phục; âm thanh nền có thể tiếp tục sau khi thí sinh cho phép phát âm thanh.
- [ ] Âm thanh/sự kiện phát sinh mới từ MC được truyền realtime đến các màn hình thí sinh.
- [ ] MC có thể đưa trận đấu về trạng thái ban đầu để bắt đầu lượt chơi mới.
- [ ] Restart không xóa phòng, tài khoản, membership hoặc số thứ tự/vị trí của thí sinh.
- [ ] Snapshot trong database là nguồn khôi phục trạng thái bền vững; Supabase Realtime Broadcast chỉ truyền sự kiện tức thời.
- [ ] MC là phía duy nhất được phép phát lệnh thay đổi trạng thái trận đấu.
- [ ] Mọi thay đổi logic phải có comment giải thích mục đích và lý do; không chỉnh sửa UI/logic ngoài phạm vi.

## Step 1 — Khảo sát code hiện tại và lập bản đồ âm thanh

- [ ] Đọc `src/components/Board.jsx` để xác định toàn bộ state trận đấu, lifecycle snapshot và các channel Supabase Realtime đang dùng.
- [ ] Tìm tất cả nơi tạo/phát/dừng nhạc nền, tiếng chuông, âm thanh trả lời, hiệu ứng công bố và chiến thắng.
- [ ] Xác định asset âm thanh, cách khởi tạo Audio/HTMLAudioElement và cách xử lý cleanup khi component unmount.
- [ ] Phân loại từng âm thanh thành **âm thanh nền có trạng thái** hoặc **hiệu ứng một lần (one-shot event)**.
- [ ] Ghi nhận các giới hạn autoplay của trình duyệt và trạng thái tương tác hiện có trên màn hình thí sinh.
- [ ] Không thay đổi code trong bước khảo sát; dùng kết quả để chọn đúng điểm tích hợp, tránh tạo hệ thống phát âm thanh thứ hai.

**Điều kiện hoàn tất**
- [ ] Có danh sách đầy đủ các âm thanh và điểm phát tương ứng.
- [ ] Xác định được channel/event convention hiện tại để tránh xung đột với realtime state đang chạy.

## Step 2 — Chuẩn hóa trạng thái restart về trạng thái ban đầu

- [ ] Đối chiếu toàn bộ state trong `Board.jsx` với dữ liệu snapshot đang lưu để không bỏ sót state liên quan đến tiến trình trận đấu.
- [ ] Tạo một hàm/helper duy nhất sinh ra trạng thái trận đấu ban đầu; dùng cùng cấu trúc cho khởi tạo mới và restart nếu phù hợp.
- [ ] Reset vòng thi, chỉ số câu hỏi, câu hỏi tăng tốc, người đang giành quyền trả lời và các trạng thái hiển thị đáp án/điểm.
- [ ] Reset điểm của tất cả thí sinh về giá trị ban đầu.
- [ ] Reset chuông, danh sách thí sinh đã bấm chuông, các ô đã mở, trạng thái gợi ý và các trạng thái bật/tắt theo từng câu.
- [ ] Reset đồng hồ, token đếm ngược, deadline trả lời và mọi timer đang chạy; bảo đảm timer cũ không tiếp tục tác động sau restart.
- [ ] Reset trạng thái công bố kết quả, người chiến thắng, pháo hoa và các hiệu ứng cuối trận.
- [ ] Đưa trạng thái nhạc nền về trạng thái mặc định đã thống nhất; không tự phát lại các hiệu ứng âm thanh cũ.
- [ ] Giữ nguyên room/match, danh sách thành viên, tài khoản đăng nhập, candidate number và vị trí thí sinh.
- [ ] Thêm comment tại helper/reset flow để giải thích vì sao phải reset đồng bộ tất cả state và timer.

**Điều kiện hoàn tất**
- [ ] Một trạng thái ban đầu duy nhất có thể được dùng để kiểm tra mọi trường dữ liệu sau restart.
- [ ] Không có dữ liệu định danh phòng hoặc membership nào bị xóa/ghi đè.

## Step 3 — Thêm thao tác “BẮT ĐẦU LẠI” dành riêng cho MC

- [ ] Bổ sung nút restart trong khu vực điều khiển MC, không hiển thị/không cho thí sinh thao tác.
- [ ] Khi MC nhấn nút, hiển thị xác nhận trước khi thực hiện vì thao tác sẽ xóa tiến trình và điểm hiện tại của trận đấu.
- [ ] Nếu MC hủy xác nhận, giữ nguyên toàn bộ trạng thái trận đấu.
- [ ] Nếu MC xác nhận, gọi một hàm trung tâm `restartMatch()`; không rải logic reset ở nhiều handler.
- [ ] Khóa nút hoặc chống double-submit trong lúc restart đang xử lý.
- [ ] Hiển thị lỗi rõ ràng nếu lưu snapshot hoặc gửi sự kiện restart thất bại; không báo thành công trước khi server xác nhận.
- [ ] Thêm comment cho quyền MC, bước xác nhận và cơ chế chống gọi lặp.

**Điều kiện hoàn tất**
- [ ] Thí sinh không thể gọi thao tác restart từ UI.
- [ ] MC có thể hủy hoặc xác nhận restart; thao tác chỉ chạy một lần cho mỗi lần xác nhận.

## Step 4 — Đồng bộ restart qua snapshot và Supabase Realtime

- [ ] Dùng snapshot state ban đầu từ Step 2 để ghi đè `match_states.state` thông qua RPC `save_olympia_snapshot` hiện có.
- [ ] Tăng `revision` theo cơ chế hiện tại; bảo đảm revision mới lớn hơn revision đang lưu.
- [ ] Tuân thủ hàng đợi ghi snapshot hiện tại để không có lần ghi cũ hoàn tất sau restart và ghi đè trạng thái mới.
- [ ] Chỉ sau khi snapshot restart được server xác nhận, broadcast sự kiện `match_restarted` đến các client trong cùng phòng.
- [ ] Sự kiện broadcast chỉ mang thông tin cần thiết (ví dụ event id, revision và loại sự kiện); snapshot database vẫn là nguồn dữ liệu chuẩn.
- [ ] Client nhận `match_restarted` phải hủy timer/hiệu ứng đang chạy, tải hoặc áp dụng snapshot mới nhất và đưa giao diện về vòng 1.
- [ ] Xử lý trường hợp client nhận broadcast trước/sau lần đọc snapshot; không để snapshot cũ ghi đè trạng thái restart mới.
- [ ] Khi thí sinh offline trong lúc restart, lần vào lại tiếp theo phải khôi phục trạng thái ban đầu từ database.
- [ ] Không xóa hoặc tạo lại match, match_members, organization_members hay tài khoản Supabase Auth.

**Điều kiện hoàn tất**
- [ ] MC và các tab thí sinh cùng phòng về trạng thái ban đầu mà không cần tải lại trang.
- [ ] Thí sinh offline/reload trong lúc restart vẫn nhận đúng trạng thái mới nhất.
- [ ] Điểm, vòng, câu hỏi, chuông và timer không bị khôi phục từ snapshot cũ.

## Step 5 — Thiết kế luồng âm thanh realtime

- [ ] Giữ trạng thái nhạc nền (đang bật/tắt, hoặc trạng thái phát cần thiết) trong snapshot để client mới vào biết trạng thái hiện tại.
- [ ] Dùng Supabase Realtime Broadcast cho các lệnh/sự kiện âm thanh mới: bắt đầu/dừng nhạc, tiếng chuông, âm thanh trả lời, công bố đáp án, chiến thắng và các hiệu ứng một lần đang có trong sản phẩm.
- [ ] Chuẩn hóa payload sự kiện gồm loại event, `event_id` duy nhất và timestamp/revision nếu cần; không gửi dữ liệu không cần thiết.
- [ ] Chỉ MC được phát lệnh âm thanh; client thí sinh chỉ nhận và thực thi.
- [ ] Tạo bộ xử lý sự kiện tập trung, ánh xạ event type sang đúng asset/handler hiện có.
- [ ] Dùng `event_id` để loại bỏ event trùng khi reconnect hoặc khi channel phát lại thông báo.
- [ ] Không phát lại hiệu ứng one-shot đã xảy ra trước thời điểm thí sinh tham gia/reconnect.
- [ ] Không dùng snapshot để yêu cầu phát lại tiếng chuông/hiệu ứng cũ; snapshot chỉ khôi phục trạng thái âm thanh nền.
- [ ] Bảo đảm lệnh dừng nhạc dừng đúng audio instance; không tạo nhiều audio instance sau nhiều lần reconnect.
- [ ] Cleanup listener/channel/audio resource đúng lifecycle để tránh đăng ký listener hoặc phát âm thanh nhiều lần.

**Điều kiện hoàn tất**
- [ ] Khi MC phát một sự kiện âm thanh mới, các tab thí sinh đang kết nối nhận và phát đúng một lần.
- [ ] Thí sinh vào muộn không nghe lại hiệu ứng cũ.
- [ ] Trạng thái nhạc nền được khôi phục từ snapshot mà không phát lại các hiệu ứng một lần.

## Step 6 — Xử lý quyền autoplay và trải nghiệm bật âm thanh

- [ ] Kiểm tra trình duyệt có cho phép phát âm thanh tự động sau reload hay không; không giả định autoplay luôn được phép.
- [ ] Nếu trình duyệt chặn autoplay, hiển thị một thao tác rõ ràng như “BẬT ÂM THANH” để thí sinh chủ động tương tác.
- [ ] Sau thao tác người dùng, kích hoạt audio context/audio element và đồng bộ với trạng thái nhạc nền hiện tại từ snapshot.
- [ ] Ghi nhận trạng thái audio đã được mở khóa trong vòng đời tab hiện tại; không coi đây là trạng thái trận đấu dùng chung.
- [ ] Nếu thao tác phát âm thanh thất bại, giữ UI hoạt động và cho phép thí sinh thử bật lại.
- [ ] Không tự phát các hiệu ứng one-shot chỉ vì người dùng vừa mở khóa âm thanh.

**Điều kiện hoàn tất**
- [ ] Trên trình duyệt cho phép autoplay, âm thanh nền hoạt động theo trạng thái đã lưu.
- [ ] Trên trình duyệt chặn autoplay, một lần tương tác của thí sinh cho phép nghe âm thanh nền và các event mới tiếp theo.
- [ ] Không phát dồn các hiệu ứng đã xảy ra trong thời gian tab bị khóa âm thanh.

## Step 7 — Kiểm thử chức năng, realtime và hồi quy

- [ ] Chạy kiểm tra lint/build của dự án và xử lý lỗi phát sinh từ phần thay đổi.
- [ ] Kiểm thử 2 tab thật: một MC và một thí sinh trong cùng room.
- [ ] Kiểm thử đủ 4 thí sinh cùng MC; xác nhận mọi client nhận cùng revision/trạng thái.
- [ ] Kiểm thử thí sinh reload/đóng tab rồi vào lại: điểm, vòng, câu hỏi và trạng thái nhạc nền phải khôi phục đúng.
- [ ] Kiểm thử MC bật/tắt nhạc và phát từng loại hiệu ứng; mỗi client nhận event đúng một lần.
- [ ] Kiểm thử thí sinh vào muộn/reconnect: không phát lại tiếng chuông, công bố đáp án hoặc hiệu ứng chiến thắng cũ.
- [ ] Kiểm thử restart khi trận đấu đang ở giữa từng vòng và khi đang ở màn hình công bố kết quả.
- [ ] Kiểm thử restart với nhiều tab thí sinh đang mở; tất cả về vòng 1, điểm ban đầu, timer dừng và chuông được reset.
- [ ] Kiểm thử thí sinh offline lúc restart rồi vào lại; xác nhận snapshot mới được khôi phục.
- [ ] Kiểm thử hủy hộp thoại restart, double-click nút restart và lỗi mạng trong lúc lưu snapshot.
- [ ] Hồi quy đăng nhập MC, tham gia phòng bằng tài khoản thí sinh ẩn danh, phân quyền và các chức năng vòng thi hiện tại.
- [ ] Ghi lại kết quả test đạt/chưa đạt và các lỗi còn tồn tại; không đánh dấu hoàn tất nếu chưa chạy được test tương ứng.

**Điều kiện hoàn tất**
- [ ] Build/lint thành công (nếu repo có cấu hình tương ứng).
- [ ] Các kịch bản realtime và restart nêu trên được kiểm thử trên trình duyệt thật.
- [ ] Không có hồi quy ở luồng đăng nhập, tham gia phòng hoặc các vòng thi.

## Step 8 — Review và bàn giao

- [ ] Review diff để bảo đảm chỉ thay đổi các file cần thiết.
- [ ] Kiểm tra mọi thay đổi logic mới đều có comment giải thích.
- [ ] Kiểm tra không có secret, credential hoặc dữ liệu người dùng được commit.
- [ ] Tổng hợp file đã sửa, kiến trúc triển khai, kết quả build/test và giới hạn còn lại.
- [ ] Đẩy thay đổi lên đúng nhánh `feature/game-state-persistence`.
- [ ] Chờ chủ dự án kiểm thử và xác nhận trước khi merge vào `main`.

**Điều kiện hoàn tất**
- [ ] Có báo cáo bàn giao kèm commit SHA và bằng chứng test.
- [ ] Chưa merge nếu chưa có xác nhận rõ ràng.

---

## Quy ước triển khai

- **Branch:** `feature/game-state-persistence`
- **Database:** Supabase project hiện tại; không tạo project/branch database mới.
- **Snapshot:** `match_states` + RPC `save_olympia_snapshot` hiện có.
- **Realtime:** Supabase Realtime Broadcast cho sự kiện tức thời.
- **Quyền điều khiển:** MC là nguồn phát lệnh; thí sinh chỉ nhận.
- **An toàn dữ liệu:** restart chỉ reset state trận đấu, không xóa phòng, thành viên, tài khoản hoặc vị trí thí sinh.
- **Quy tắc code:** mọi sửa đổi logic phải có comment; giữ nguyên phần không liên quan.
- **Merge:** chỉ thực hiện khi chủ dự án đồng ý sau khi kiểm thử.
