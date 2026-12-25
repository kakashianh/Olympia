# Task 2 — Khôi phục nhạc khi MC quay lại hoặc tải lại trang

## 1. Mục tiêu

Khi MC đang ở vòng Khởi động và đã bật nhạc KĐ 60s, nếu MC F5, đóng/mở lại tab hoặc quay lại trang:

- Trạng thái nhạc vẫn được khôi phục đúng từ snapshot Supabase.
- Ứng dụng chủ động thử tiếp tục phát nhạc sau khi snapshot đã được khôi phục.
- Nếu trình duyệt cho phép autoplay, nhạc tiếp tục mà MC không cần thao tác.
- Nếu trình duyệt chặn autoplay, trạng thái nhạc vẫn giữ là **đang bật**; MC chỉ cần một thao tác tương tác âm thanh (nút **Bật loa**) để tiếp tục nghe, không phải bật lại nút nhạc trong bảng câu hỏi.
- Không phát lại các hiệu ứng âm thanh một lần (countdown, trao giải) chỉ vì reload.

## 2. Hiện trạng và bằng chứng

Đã kiểm tra trên nhánh `feature/game-state-persistence`:

1. `applyMatchSnapshot()` đã khôi phục `isRoundOneMusicOn` từ snapshot.
2. Snapshot được ghi bằng effect debounce 300 ms; nếu reload ngay sau thao tác bật nhạc, có rủi ro trạng thái mới chưa kịp ghi xuống DB.
3. Sau khi khôi phục snapshot, chưa có luồng nào chủ động gọi `playAudio('roundOneMusic', true)` cho tab MC.
4. Nút **Bật loa** chỉ gọi phát nhạc khi đồng thời `gameRound === 1 && isRoundOneMusicOn`. Nếu snapshot chưa lưu hoặc trạng thái khôi phục không đúng, điều kiện này không thỏa mãn.
5. Đã kiểm chứng thủ công: gọi `audio.play()` trên audio element KĐ 60s phát thành công và nghe được nhạc. URL, file MP3 và audio element hoạt động.
6. Sau reload, audio element ở trạng thái `paused: true`, `currentTime: 0`. Điều này cho thấy ứng dụng chưa khởi động playback; không phải bằng chứng file bị lỗi.

## 3. Phương án triển khai

### A. Đồng bộ trạng thái nhạc xuống snapshot đáng tin cậy

- Khi MC bật/tắt nhạc, cập nhật state như hiện tại và đưa snapshot mới vào hàng đợi ghi DB.
- Bổ sung cơ chế ghi/flush ưu tiên cho thao tác bật/tắt nhạc, không phụ thuộc hoàn toàn vào debounce 300 ms.
- Tuần tự hóa với `snapshotWriteQueueRef` hiện có; không cho lần ghi cũ ghi đè trạng thái mới.
- Chỉ xác nhận trạng thái đã lưu sau khi RPC `save_olympia_snapshot` thành công; ghi log lỗi rõ ràng nếu lưu thất bại.
- Không thay đổi schema, RPC hoặc tạo Supabase branch. Dùng DB hiện tại.

### B. Thử khôi phục playback sau khi snapshot sẵn sàng

- Chỉ thực hiện sau khi `restoreSnapshot()` hoàn tất và `snapshotReady === true`.
- Với tab MC, nếu `gameRound === 1` và `isRoundOneMusicOn === true`, thử gọi phát nhạc loop.
- Không phát khi snapshot cho biết nhạc đang tắt hoặc trận đấu không ở vòng 1.
- Không phát lại âm thanh countdown/trao giải khi reload.
- Bắt và phân loại lỗi Promise từ `HTMLMediaElement.play()`. Autoplay bị từ chối không được làm đổi `isRoundOneMusicOn` thành false.
- Chống gọi phát lặp do React render, snapshot restore và Realtime cùng cập nhật; chỉ resume khi audio đang paused hoặc playback chưa bắt đầu.

### C. Hoàn thiện thao tác mở khóa âm thanh

- Nút **Bật loa** là thao tác tương tác để mở khóa âm thanh khi autoplay bị chặn.
- Khi MC nhấn nút này, nếu trạng thái snapshot vẫn cho biết nhạc KĐ 60s đang bật thì resume nhạc ngay trong click handler.
- Nếu nhạc đang bật nhưng playback bị chặn, không yêu cầu MC tắt/bật lại nút nhạc trong QuestionPanel.
- Không biến thao tác **Bật loa** thành thao tác bật/tắt trạng thái nhạc; hai trạng thái này độc lập:
  - `isRoundOneMusicOn`: MC muốn nhạc của vòng 1 bật hay tắt.
  - `audioOutputEnabled`: tab đã được người dùng cho phép phát âm thanh hay chưa.
- Giữ nguyên xử lý âm thanh microphone và các hiệu ứng hiện tại.

### D. Đồng bộ Realtime

- Giữ event `round_one_music_changed` để các tab thí sinh nhận trạng thái bật/tắt.
- MC không phụ thuộc vào broadcast tự gửi lại (channel hiện cấu hình `self: false`); playback local phải được xử lý trực tiếp từ thao tác MC và luồng restore.
- Không để event Realtime cũ ghi đè trạng thái mới hơn trong snapshot.
- Khi chuyển khỏi vòng 1 hoặc MC tắt nhạc, dừng audio và giữ snapshot ở trạng thái tắt theo logic hiện có.

### E. Comment và khả năng bảo trì

- Mọi thay đổi logic phải có comment giải thích mục đích, đặc biệt ở luồng flush snapshot, resume sau restore, xử lý autoplay rejection và chống phát lặp.
- Giữ phạm vi thay đổi tập trung trong `src/components/Board.jsx`, trừ khi kiểm tra cho thấy cần tách helper.

## 4. Kịch bản kiểm thử

| # | Kịch bản | Kết quả mong đợi |
|---|---|---|
| 1 | MC bật nhạc vòng 1, chờ snapshot lưu, F5 | Snapshot vẫn ghi `isRoundOneMusicOn: true`; app thử resume sau restore |
| 2 | MC bật nhạc rồi F5 ngay lập tức | Thao tác bật/tắt được flush; không mất trạng thái do debounce |
| 3 | Trình duyệt cho phép autoplay | Nhạc tự tiếp tục, không cần click |
| 4 | Trình duyệt chặn autoplay | Không đổi trạng thái nhạc; click **Bật loa** sẽ tiếp tục nhạc |
| 5 | MC đã tắt nhạc rồi F5 | Không tự phát nhạc |
| 6 | Reload ở vòng khác vòng 1 | Không tự phát nhạc KĐ 60s |
| 7 | MC tắt nhạc khi đang phát | Audio dừng; snapshot và thí sinh nhận trạng thái tắt |
| 8 | Hai tab MC/thí sinh | Chỉ MC điều khiển nhạc; thí sinh nhận đúng trạng thái và không phát trùng |
| 9 | Reload khi pháo hoa/trao giải đang hiển thị | Hiệu ứng hình ảnh tiếp tục theo snapshot; không tự phát lại hiệu ứng âm thanh một lần |
| 10 | Mất mạng hoặc RPC lưu snapshot lỗi | Có log lỗi; không báo đã lưu thành công hoặc âm thầm đổi trạng thái nhạc |

## 5. Tiêu chí nghiệm thu

- [ ] Reload không làm mất trạng thái bật/tắt nhạc đã được lưu.
- [ ] Ứng dụng tự thử resume nhạc sau khi khôi phục snapshot.
- [ ] Khi autoplay bị chặn, một lần click **Bật loa** đủ để nghe tiếp nếu nhạc đang được bật.
- [ ] MC không phải bật lại nút nhạc trong QuestionPanel.
- [ ] Không phát lặp hoặc phát nhầm hiệu ứng âm thanh một lần.
- [ ] Realtime giữa MC và thí sinh vẫn đồng bộ.
- [ ] Mọi thay đổi logic có comment.
- [ ] Build/lint và kiểm thử hai tab hoàn tất trước khi đề xuất merge.

## 6. Phạm vi và nguyên tắc an toàn

- Làm việc trên nhánh `feature/game-state-persistence`; không merge vào `main` nếu chưa được MC chấp thuận.
- Dùng Supabase project/DB hiện tại; không tạo Supabase branch, không migration và không thay đổi schema.
- Không sửa luồng pháo hoa hoặc các phần giao diện không liên quan.
- Không khẳng định autoplay luôn được hỗ trợ: quyền tự phát âm thanh do trình duyệt quyết định. Ứng dụng phải thử resume và có đường lui bằng thao tác **Bật loa**.
