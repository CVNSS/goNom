# goNom 2.0 · Gõ Hán Nôm

Mở index.html bằng trình duyệt hoặc chạy `python -m http.server 8080` tại thư mục chứa trang rồi truy cập http://localhost:8080. Không cần cài thư viện. Bản nháp, hiệu đính và chữ đã lưu nằm trong localStorage của trình duyệt. Chữ Nôm hiếm cần phông hỗ trợ CJK mở rộng.

## Chuyển đoạn và hiệu đính

1. Dán Quốc ngữ có dấu, nhấn Ctrl + Enter. Ví dụ “Học sinh nghiên cứu văn học Việt Nam.” cho kết quả “學生研究文學越南.”
2. Đối chiếu từng cụm. Màu vàng chỉ nhiều lựa chọn, đỏ chỉ âm chưa tìm thấy, xanh chỉ phần đã duyệt. Chọn cách viết, giữ nguyên tiếng Việt hoặc tự nhập chữ. Bản gốc và bản chuyển cùng xuất hiện khi in.
3. Tải bản đối chiếu UTF-8 trước khi sửa nguyên văn. Tệp gồm hai văn bản, bảng lựa chọn, nguồn và trạng thái. Thay đổi nguyên văn sẽ đặt lại phần hiệu đính. “Đưa vào bộ gõ” nối kết quả vào cuối bản nháp soạn thảo.
4. Dùng Bộ gõ với Telex (vieetj nam), phím số hoặc Enter. Tra cứu theo âm, chữ hoặc mã như U+2029B. Có thể lưu chữ và phiên âm ngược bản thảo.

## Phạm vi dữ liệu

Bản phát hành có 8.602 cặp âm – chữ hoặc cụm từ riêng biệt, bao gồm 173 mục goNom. Dữ liệu dẫn xuất từ [Unihan 15.1](https://www.unicode.org/Public/15.1.0/ucd/Unihan.zip) © 2023 Unicode, Inc. theo [Unicode License v3](UNICODE-LICENSE.txt). Trong unihan.js, 8.307 chữ có kVietnamese cung cấp 8.497 cặp trước khi hợp nhất. Các trường phụ là kDefinition (tiếng Anh), giá trị đầu tiên của kTotalStrokes và kRSUnicode khi có. Xem [UAX #38](https://www.unicode.org/reports/tr38/).

Chuyển đoạn ưu tiên cụm dài nhất rồi đến từng âm có dấu. Mục goNom đứng trước, tiếp theo là thứ tự mã Unicode. Dấu câu, xuống dòng và âm chưa gặp được giữ lại. Đây là gợi ý theo âm. Không có mô hình phân giải nghĩa theo ngữ cảnh. Chú giải tiếng Anh có thể khác nghĩa Nôm. Cần đối chiếu văn bản gốc và từ điển chuyên ngành trước khi trích dẫn. Các mục goNom là ví dụ biên soạn, chưa qua phản biện học thuật.

## Kiểm thử và tái tạo

Chạy `node test.cjs` để kiểm tra số mục, Unicode, Telex, tách cụm, dấu câu và hiệu đính. Chạy `python3 build-data.py /duong/dan/Unihan` với hai tệp Unihan_Readings.txt và Unihan_IRGSources.txt của Unicode 15.1 để tái tạo unihan.js. Có thể dùng tệp nén bz2. Không cần thực hiện bước này để sử dụng trang.
