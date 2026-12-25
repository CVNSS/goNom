# goNom · Gõ Hán Nôm

Mở index.html bằng trình duyệt hoặc chạy `python -m http.server 8080` tại thư mục chứa index.html rồi truy cập http://localhost:8080. Không cần cài thư viện.

- Hướng dẫn minh họa cách chọn chữ bằng phím số và Enter. Thử vieetj nam → 越南, quoocs nguwx → 國語, trời → 𡗶.
- Bộ gõ độc lập bằng JavaScript cho phép chèn ngay tại con trỏ, hoàn tác, sao chép và tải văn bản UTF-8. Bản nháp và chữ đánh dấu sao lưu bằng localStorage trên trình duyệt.
- Tra cứu theo chữ hoặc âm. Phiên âm thử nghiệm ưu tiên cụm dài nhất trong từ điển, giữ nguyên chữ chưa biết. Cần đối chiếu khi dùng cho nghiên cứu.

Từ điển minh họa ở đầu editor.js theo cấu trúc âm|chữ|nghĩa. Telex được đối chiếu theo mục từ, chưa hỗ trợ mọi cách đặt dấu. Chữ hiếm cần phông hỗ trợ CJK mở rộng. Chưa có mô hình AI, bộ gõ toàn hệ thống Windows hoặc dữ liệu từ phần mềm thương mại.

## Kiểm tra nhanh

1. Nhập taam, nhấn 1 và kiểm tra 心. Thử thay vùng đã chọn bằng 越南.
2. Tra cứu 心, lưu bằng ngôi sao rồi tải lại trang. Kiểm tra văn bản và danh sách Đã lưu.
3. Phiên âm 越南漢喃 và kiểm tra kết quả “việt nam hán nôm”.
