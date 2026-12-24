# IELTS Study: Writing và Speaking

Một website tĩnh để tự ôn IELTS, gồm hai phần **Writing** và **Speaking**. Bấm nút **Writing | Speaking** trên thanh đầu trang để chuyển qua lại; trang sẽ mở lại đúng mục bạn xem lần trước.

Không cần cài đặt hay build.

## Cách chạy

1. Mở thư mục `ielts-website` trong VS Code (**File → Open Folder…**).
2. Cài extension **Live Server** (của Ritwick Dey).
3. Chuột phải vào `index.html` → **Open with Live Server**.

Nên dùng **Chrome** hoặc **Edge**. Bạn vẫn có thể bấm đúp `index.html` để đọc bài, nhưng tính năng micro cần chạy qua Live Server (`localhost`).

Font chữ được tải từ Google Fonts, nên khi không có mạng trang sẽ dùng font mặc định của máy.

## Nội dung

| Phần | Gồm có |
|---|---|
| **Writing** (`index.html`) | Tiêu chí chấm, Academic Task 1, thư General Training, các dạng Task 2, từ vựng B2, linking words, ngữ pháp, lỗi thường gặp, self-test tính giờ, AI chấm bài |
| **Speaking** (`speaking.html`) | Lý thuyết, 12 chủ đề (Part 1, 2, 3) kèm câu trả lời mẫu, nói thử, nghe mẫu, đánh dấu đã thuộc, bôi đen để dịch, thi thử có AI chấm |

## Đưa lên Render

1. Đẩy mã nguồn lên GitHub.
2. Vào https://dashboard.render.com → **New → Blueprint**, chọn repo này. Render đọc `render.yaml` và tạo một Static Site.
3. Mỗi lần push lên nhánh `main`, Render tự deploy lại.

Dữ liệu học tập và API key trên trang Render được lưu riêng, không dùng chung với bản chạy `localhost`.

## Tính năng AI

Khi chạy trên máy hoặc trên Render, phần chấm bài và dịch cần **Claude API key** (tính phí theo lượng dùng, tách biệt với gói Claude.ai).

1. Tạo key tại https://console.anthropic.com → **API Keys**.
2. Trên trang, bấm **Cài API key để dùng AI** ở cuối thanh bên (trên điện thoại: bấm **Topics** trước).
3. Dán key và bấm **Lưu**. Một key dùng cho cả Writing và Speaking.

Nếu chưa có key, trang Writing sẽ tạo sẵn prompt để bạn sao chép và dán vào Claude.

> **Bảo mật:** key chỉ được lưu trong trình duyệt của bạn (localStorage), không nằm trong mã nguồn. Đừng cài key trên máy dùng chung, đừng ghi key vào file và đừng chia sẻ cho người khác.

Model đang dùng khai báo ở biến `MODEL` trong `js/ai.js`.

## Micro và giọng đọc (Speaking)

- **Nói thử** dùng nhận giọng nói của Chrome/Edge: cần cho phép micro và có mạng (Chrome gửi âm thanh lên máy chủ của Google để nhận dạng).
- **Nghe mẫu** dùng giọng đọc tiếng Anh có sẵn của trình duyệt.

## Cấu trúc thư mục

```
ielts-website/
├── index.html            Writing
├── speaking.html         Speaking
├── css/
│   ├── style.css         Giao diện chung: màu, font, header, sidebar, nút, thẻ
│   └── speaking.css      Phần riêng của Speaking
└── js/
    ├── shell.js          Nút chuyển Writing / Speaking
    ├── ai.js             API key, Claude API, micro, giọng đọc
    ├── writing.js        Logic Writing
    ├── speaking.js       Logic Speaking
    └── speaking-data.js  Câu hỏi và câu trả lời mẫu Speaking
```

## Sửa nội dung

- **Thêm mục lý thuyết:** thêm một `<section id="..." data-g="Nhóm" data-t="Tên menu" hidden>` vào `index.html` hoặc `speaking.html`; menu tự cập nhật.
- **Thêm chủ đề Speaking:** thêm một mục vào mảng `T` trong `js/speaking-data.js`. Đặt cụm từ cần tô vàng giữa `**...**`.
- **Thêm từ vựng Writing:** thêm một dòng vào danh sách `V` trong `js/writing.js`, đặt từ cần điền trong `{ }`.
- **Đổi màu hoặc font chung:** sửa các biến ở đầu `css/style.css`; cả hai phần sẽ đổi theo.

## Lưu dữ liệu

Tiến độ, bài viết nháp và lịch sử thi thử lưu trong trình duyệt. Đổi trình duyệt, đổi máy hoặc xoá dữ liệu duyệt web thì các dữ liệu này không còn.
