# CCAR-P Practice — Luyện thi Claude Certified Architect – Professional

Web luyện thi trắc nghiệm song ngữ Anh–Việt cho kỳ thi **Claude Certified Architect – Professional (CCAR-P)**.

- 504 câu hỏi theo phong cách đề thi, chia theo 7 domain và 38 mục tiêu trong Exam Guide
- 8 đề cố định × 63 câu (không trùng câu, đúng tỉ trọng domain) + đề ngẫu nhiên không giới hạn
- 4 dạng câu: 1 đáp án, nhiều đáp án, Matrix Yes/No, Dropdown ghép loại
- Giải thích tiếng Việt 5 phần, từ khoá đáp án đúng in đậm đỏ
- Bấm giờ 120 phút, thống kê theo domain/mục tiêu, lưu câu khó, làm lại câu sai (lưu trong trình duyệt)

## Chạy

Mở `index.html` trong trình duyệt, hoặc truy cập bản GitHub Pages của repo này. Không cần cài đặt.

## Cập nhật câu hỏi

Câu hỏi nằm trong `data/d*.json` (schema trong `data/SPEC.md`). Sau khi sửa, chạy:

```
python build.py
```

để kiểm tra dữ liệu và tạo lại `questions.js` cùng 8 đề cố định.

## Lưu ý

Đây là tài liệu tự ôn, **không phải đề thi thật** và không liên kết với Anthropic. Câu hỏi được viết mới để ôn các khái niệm trong Exam Guide; một số chi tiết kỹ thuật (API, Claude Code, MCP) có thể thay đổi theo thời gian — hãy đối chiếu tài liệu chính thức tại docs của Anthropic.
