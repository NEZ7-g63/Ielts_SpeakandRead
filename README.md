# IELTS Study: Writing và Speaking

Một website tĩnh để tự ôn IELTS, gồm hai phần **Writing** và **Speaking**. Bấm nút **Writing | Speaking** trên thanh đầu trang để chuyển qua lại; trang sẽ mở lại đúng mục bạn xem lần trước.

Không cần cài đặt hay build.

## Cách chạy

1. Mở thư mục `ielts-website` trong VS Code (**File → Open Folder…**).
2. Cài extension **Live Server** (của Ritwick Dey).
3. Chuột phải vào `index.html` → **Open with Live Server**.

Nên dùng **Chrome** hoặc **Edge**. Bạn vẫn có thể bấm đúp `index.html` để đọc bài, nhưng tính năng micro cần chạy qua Live Server (`localhost`).

Toàn bộ website dùng một phông chữ duy nhất (Source Serif 4, khai báo ở biến `--font` trong `css/style.css`), tải từ Google Fonts, nên khi không có mạng trang sẽ dùng font mặc định của máy.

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

## Tài khoản và đồng bộ tiến độ (Supabase)

Khi đã cấu hình, người dùng phải đăng ký hoặc đăng nhập mới dùng được website, và tiến độ được đồng bộ giữa các thiết bị. Nếu `js/config.js` để trống, website chạy chế độ demo: vẫn phải đăng ký, nhưng tài khoản chỉ lưu trong trình duyệt.

1. Tạo dự án miễn phí tại https://supabase.com.
2. Mở **SQL Editor**, dán toàn bộ file `supabase.sql` và bấm **Run**.
3. Vào **Authentication → Sign In / Providers → Email**, đặt độ dài mật khẩu tối thiểu 8. Nếu website mở cho nhiều người, bật **Confirm email** và đặt **Authentication → URL Configuration → Site URL** thành địa chỉ website; nếu chỉ dùng riêng, có thể tắt **Confirm email** để đăng ký xong là dùng được ngay.
4. Vào **Project Settings → API**, copy **Project URL** và khoá **anon / publishable** vào `js/config.js`. Không dùng khoá `service_role` / `secret`.
5. Commit và push để Render deploy lại.

Lưu ý:
- Đăng nhập bảo vệ **tiến độ học** của từng người. Nội dung bài học vẫn là file tĩnh, người biết kỹ thuật có thể xem mà không cần đăng nhập.
- Ai cũng tự đăng ký được. Muốn đóng đăng ký, tắt **Allow new users to sign up** trong Supabase.
- Chưa có chức năng quên mật khẩu.
- API key của Claude không được gửi lên Supabase; đăng xuất sẽ xoá key khỏi trình duyệt.
- Gói miễn phí của Supabase có thể tạm dừng dự án khi lâu không dùng; vào dashboard để bật lại.

## Tính năng AI

Khi chạy trên máy hoặc trên Render, phần chấm bài và dịch cần **Claude API key** (tính phí theo lượng dùng, tách biệt với gói Claude.ai).

1. Tạo key tại https://console.anthropic.com → **API Keys**.
2. Trên trang, bấm **Cài API key để dùng AI** ở cuối thanh bên (trên điện thoại: bấm **Topics** trước).
3. Dán key và bấm **Lưu**. Một key dùng cho cả Writing và Speaking.

Nếu chưa có key, trang Writing sẽ tạo sẵn prompt để bạn sao chép và dán vào Claude.

> **Bảo mật:** key chỉ nằm trong trình duyệt của bạn, không nằm trong mã nguồn. Mặc định key bị xoá khi đóng tab; chỉ lưu lâu dài nếu bạn chọn **Ghi nhớ trên máy này** (đừng chọn trên máy dùng chung). Đừng ghi key vào file hay chia sẻ cho người khác.

Model đang dùng khai báo ở biến `MODEL` trong `js/ai.js`.

## Micro và giọng đọc (Speaking)

- **Nói thử** dùng nhận giọng nói của Chrome/Edge: cần cho phép micro và có mạng (Chrome gửi âm thanh lên máy chủ của Google để nhận dạng).
- **Nghe mẫu** dùng giọng đọc tiếng Anh có sẵn của trình duyệt.

## Cấu trúc thư mục

```
ielts-website/
├── README.md
├── render.yaml           Cấu hình deploy và header bảo mật cho Render
├── supabase.sql          Tạo bảng tiến độ trên Supabase
├── index.html            Writing
├── speaking.html         Speaking
├── css/
│   ├── style.css         Giao diện chung: màu, font, header, sidebar, nút, thẻ
│   ├── intro.css         Trang giới thiệu và hiệu ứng
│   └── speaking.css      Phần riêng của Speaking
└── js/
    ├── lock.js           Ẩn nội dung đến khi đăng nhập
    ├── config.js         Thông tin Supabase (để trống = chế độ demo)
    ├── auth.js           Trang giới thiệu, đăng nhập, đồng bộ tiến độ
    ├── intro.js          Hiệu ứng trang giới thiệu
    ├── local-accounts.js Tài khoản demo lưu trong trình duyệt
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

Tiến độ, bài viết nháp và lịch sử thi thử lưu trong trình duyệt. Nếu đã cấu hình Supabase, dữ liệu này được đồng bộ theo tài khoản; nếu chưa, đổi máy hoặc xoá dữ liệu duyệt web sẽ mất.

## Đăng nhập

- Chưa đăng nhập thì chỉ thấy trang giới thiệu (phong cách học thuật: form đăng nhập, số liệu, mục lục, tiêu chí chấm thi, đoạn mở bài mẫu có chú thích, thẻ thuật ngữ lật được; chuyển động nhẹ khi mở và cuộn trang; dòng ghi chú cuối trang). Đăng nhập xong mới vào được bài học; nút **Đăng xuất** nằm trên thanh đầu trang.
- Khi `js/config.js` còn trống (kể cả sau khi deploy), website chạy **chế độ demo** (`js/local-accounts.js`): tài khoản chỉ lưu trong trình duyệt, không phải tài khoản thật.
- Khi nối Supabase sau này: đăng ký bằng **đúng email đã dùng ở bản demo**, trên cùng trình duyệt và địa chỉ, thì tiến độ demo được chuyển lên database.

## Bảo mật

- CSP chặn script lạ (`index.html`, `speaking.html`, `render.yaml`). Thêm dịch vụ bên ngoài thì phải cập nhật cả ba chỗ.
- Thư viện Supabase được khoá phiên bản và kiểm tra mã băm (SRI). Nâng phiên bản thì phải đổi cả `integrity`.
- API key Claude mặc định chỉ tồn tại đến khi đóng tab.
- Trong Supabase, nếu công khai link thì nên bật thêm CAPTCHA.
- Website là trang tĩnh: đăng nhập bảo vệ tiến độ học, không che được nội dung bài học.
