# CCAR-P Practice — Luyện thi Claude Certified Architect – Professional (Exam Guide v1.1)

Web luyện thi trắc nghiệm song ngữ Anh–Việt cho kỳ thi **Claude Certified Architect – Professional (CCAR-P)**, soạn theo **Exam Guide v1.1, áp dụng từ 07/12/2026**.

- 840 câu hỏi tình huống theo 7 domain và 39 mục tiêu của Exam Guide v1.1, đúng tỉ trọng domain mới (D1 18% · D2 13% · D3 21% · D4 17% · D5 16% · D6 7% · D7 8%)
- Đúng hình thức đề mới: chỉ trắc nghiệm theo tình huống, mỗi câu ghi rõ chọn mấy đáp án; hơn nửa số câu kèm artifact (log, trace, config, ADR, bảng số liệu)
- 12 đề cố định × 70 câu (không trùng câu, đúng tỉ trọng domain) + đề ngẫu nhiên không giới hạn, bấm giờ 120 phút
- Giải thích tiếng Việt 5 phần, từ khoá đáp án đúng in đậm đỏ
- Tab **Kiến thức**: 39 mục tiêu, mỗi mục tiêu có ý chính, bảng "tình huống → chọn gì", ví dụ minh hoạ, bẫy hay gặp và nút luyện riêng
- Thống kê theo domain/mục tiêu, lưu câu khó, làm lại câu sai (lưu trong trình duyệt)

## Chạy

Mở `index.html` trong trình duyệt, hoặc chạy `python3 -m http.server` rồi mở `http://localhost:8000`, hoặc truy cập bản GitHub Pages của repo này. Không cần cài đặt.

## Cấu trúc mã

- `index.html` — khung trang, nạp font, CSS và JS
- `css/base-layout-and-home.css` — design token (sáng/tối), header, nút, trang chủ, bộ lọc
- `css/exam-session-and-result.css` — màn làm bài, bảng câu hỏi, kết quả, responsive
- `js/svg-icons.js` — bộ icon SVG inline (`ic(name)`)
- `js/exam-state-storage-and-routing.js` — hằng số, lưu tiến độ, chấm điểm, theme/font, điều hướng, phím tắt
- `js/render-home-and-practice-setup.js` — trang chủ, bộ đề cố định, màn lọc luyện tập
- `js/render-session-and-result.js` — màn làm bài, giải thích, kết quả
- `js/render-knowledge-review.js` — tab Kiến thức (ghi chú theo mục tiêu, mẹo chọn đáp án)
- `css/knowledge-review-and-artifacts.css` — giao diện tab Kiến thức và khối artifact trong đề

## Cập nhật câu hỏi

- `data/exam-blueprint-v1-1.json` — số câu, thời gian, tỉ trọng domain, danh sách 39 mục tiêu
- `data/questions/<mục tiêu>-*.json` — câu hỏi; `data/knowledge/<mục tiêu>.json` — ghi chú ôn tập
- Schema và quy tắc soạn câu: `data/SPEC.md`

Kiểm một file: `python3 -I build.py --check data/questions/D3-5-a.json`. Sau khi sửa, chạy `python3 -I build.py` để kiểm toàn bộ và tạo lại `questions.js` cùng 12 đề cố định.

## Lưu ý

Đây là tài liệu tự ôn, **không phải đề thi thật** và không liên kết với Anthropic. Câu hỏi được viết mới để ôn các khái niệm trong Exam Guide; một số chi tiết kỹ thuật (API, Claude Code, MCP) có thể thay đổi theo thời gian — hãy đối chiếu tài liệu chính thức tại docs của Anthropic.
