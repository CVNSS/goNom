# goNom 3.0 · Gõ Hán Nôm

[Mở trang ứng dụng](https://cvnss.github.io/goNom/) hoặc tải toàn bộ kho, giải nén và mở index.html. Không cần khóa API. Bản nháp trong localStorage chỉ có trên trình duyệt hiện tại. Phiên bản 3 lưu bản chuyển riêng, giữ bản 2 trong gn.converter2. Khi tách từ thay đổi, cần kiểm tra lại các lựa chọn cũ. Trước khi sửa nguyên văn, hãy tải bản đối chiếu.

## Gõ và tra cứu

- Trong **Bộ gõ**, nhập âm có dấu, Telex hoặc không dấu. Ví dụ tâm, vieetj nam, di. Nhập số rồi nhấn Enter hoặc bấm thẳng vào thẻ. Nút góc phải mỗi ô chép riêng chữ Unicode. Gõ di để thử số 100.
- Hiển thị tối đa 100 kết quả có thật. Ưu tiên âm đúng rồi các âm không dấu và cụm bắt đầu bằng âm đã chọn. Dùng Tra cứu với chữ hoặc mã U+2029B. Nút sao lưu chữ trên máy.
- Giao diện dùng Google Fonts Be Vietnam Pro và Noto Serif TC. Với chữ hiếm, cài [Nom Na Tong](https://github.com/nomfoundation/font/releases/latest/) hoặc nạp tệp phông từ máy cho phiên hiện tại. Phông chưa hỗ trợ có thể hiện ô trống dù dữ liệu Unicode vẫn giữ nguyên.
- **Chuyển đoạn** nhận Quốc ngữ có dấu. Ctrl + Enter chuyển văn bản. Nhấn từng cụm để duyệt, giữ nguyên hoặc nhập chữ khác. Bật Tách từng âm để kiểm tra chữ trong cụm. Văn bản không nhận diện được giữ nguyên.

## Dữ liệu và xếp hạng

132.589 cặp âm–chữ hoặc cụm từ sau hợp nhất, gồm nhiều dị thể và cách đọc. Đây không phải số lượng định nghĩa hay chữ riêng biệt.

- [Nôm Na Việt](https://github.com/nomnaviet/rime-nom-viet) © 2025 Nôm Na Việt, [MIT](NOM-LICENSE.txt). Từ nom_viet.dict.yaml, Git blob f2261937843be0ca85195282c7d1c3c48f2ec96e. Dùng mã Telex, chữ và trọng số, bỏ phần chú thích. Chuẩn hóa tự động thành 132.397 cặp, trong đó 74.113 mục đa âm. Một số âm ít gặp hoặc biến thể chính tả cần đối chiếu lại.
- [Unihan 15.1](https://www.unicode.org/Public/15.1.0/ucd/Unihan.zip) © 2023 Unicode, Inc., [Unicode License v3](UNICODE-LICENSE.txt). Dữ liệu dẫn xuất từ kVietnamese, kDefinition, kTotalStrokes, kRSUnicode và 173 mục goNom biên soạn. Chú thích EN có thể khác nghĩa Nôm.
- AI ngữ cảnh là mô hình thống kê cục bộ. Khi tải trang, chương trình học số lần chữ xuất hiện cạnh âm trước và sau từ các cụm có số chữ bằng số âm. Điểm xếp hạng kết hợp trọng số từ điển với log tần suất ngữ cảnh đã làm trơn. Bộ gõ sử dụng âm suy ra từ chữ trước con trỏ. Bản chuyển dùng cả hai phía. Tắt AI để chỉ dùng thứ tự từ điển. Thử tách âm với “nhân nghĩa” và “nhân quả”. Mô hình không hiểu toàn bộ nghĩa câu và chưa có đánh giá độc lập trên văn bản học thuật.

## OCR và Word

1. Ảnh OCR nhận PNG, JPEG, WebP và BMP tối đa 20 MB. Chế độ cục bộ dành cho 1–400 chữ in ngang, tách rời, nền sáng. Chương trình so khớp lưới 16 × 16 với mẫu từ phông cục bộ. Nên nạp đúng phông của ảnh. Chữ không chắc có thể thành □ hoặc bị nhận sai.
2. Hai chế độ Hán phồn thể và giản thể tải [Tesseract.js](https://github.com/naptha/tesseract.js) và mô hình từ CDN khi cần. Google Fonts và CDN cần mạng. Ảnh được xử lý trong trình duyệt. Các chế độ này không chuyên cho chữ Nôm hiếm, bản viết tay hay bản khắc dọc.
3. Soát lại chữ, nhấn Phiên âm lại sau khi chỉnh sửa rồi sửa phần Quốc ngữ. Kết quả OCR chỉ giữ trong phiên. Dùng Xuất Word từ OCR, Bộ gõ hoặc Chuyển đoạn để tải DOCX với hai cột theo dòng. Word cần phông trên máy đọc, tệp không nhúng phông. Với phông nạp tạm, tài liệu dùng Nom Na Tong.
4. Kiểm tra nguyên bản và từ điển chuyên ngành trước khi trích dẫn hoặc dùng làm đáp án.

## Phát triển

Chạy `node test.cjs`. Dùng `python3 build-data.py /duong/dan/Unihan` với Unihan_Readings.txt và Unihan_IRGSources.txt bản 15.1. Dùng `python3 build-nom.py nom_viet.dict.yaml` để tái tạo nom-00.js đến nom-08.js. Nếu thay nguồn, kiểm tra lại danh sách tệp trong index.html và số mục. Dữ liệu dựng sẵn được lưu trong kho.
