# IELTS Study: Writing và Speaking

Website tự ôn IELTS, gồm hai phần **Writing** và **Speaking**. Bấm nút **Writing | Speaking** trên thanh đầu trang để chuyển qua lại; trang mở lại đúng mục bạn xem lần trước. Phải có tài khoản mới vào được bài học, và tiến độ học được lưu trong database theo tài khoản.

## Công nghệ

| Phần | Dùng |
|---|---|
| Frontend | React + Tailwind CSS (build bằng Vite) cho trang giới thiệu và đăng nhập; HTML, CSS, JavaScript cho hai trang bài học |
| Backend | Node.js + Express (JavaScript) |
| Database | MongoDB (thư viện Mongoose). Không dùng SQL |

## Chạy trên máy

Cần [Node.js](https://nodejs.org) 22 trở lên. Trên Windows, bấm đúp **`start.cmd`**, hoặc chạy:

```
npm install
npm run local
```

Rồi mở http://localhost:5500/. Nên dùng **Chrome** hoặc **Edge**.

- Không cần cài MongoDB. Lần chạy đầu tiên chương trình tự tải một bản MongoDB (khoảng 900 MB, chỉ tải một lần).
- Tài khoản và tiến độ trên máy nằm trong `server/.data/`. Xoá thư mục này là mất hết.
- Muốn dùng database trên mạng thay cho bản cục bộ: chép `.env.example` thành `.env` và điền `MONGODB_URI`.
- Sửa mã xong thì tắt rồi chạy lại.
- Live Server của VS Code **không còn dùng được**, vì website giờ cần máy chủ riêng.

Chạy kiểm thử: `npm test`.

## Đưa lên Render

GitHub chỉ chứa mã nguồn, không chứa dữ liệu. Database thật đặt ở MongoDB Atlas.

1. Tạo tài khoản tại https://www.mongodb.com/atlas, tạo một cluster **Free (M0)**.
2. Trong **Database Access**, tạo một user và mật khẩu. Trong **Network Access**, cho phép `0.0.0.0/0` (Render gói miễn phí không có IP cố định, nên mật khẩu database phải mạnh).
3. Bấm **Connect → Drivers**, copy chuỗi kết nối, điền mật khẩu và thêm tên database `ielts` trước dấu `?`.
4. Vào https://dashboard.render.com → **New → Blueprint**, chọn repo này. Render đọc `render.yaml` và hỏi giá trị `MONGODB_URI`: dán chuỗi kết nối vào đó.
5. Mỗi lần push lên nhánh `main`, Render tự deploy lại.

`JWT_SECRET` (khoá ký phiên đăng nhập) do Render tự sinh. Đừng ghi chuỗi kết nối hay mật khẩu vào mã nguồn.

Gói miễn phí của Render ngủ khi lâu không có ai vào, nên lần mở đầu tiên sẽ chậm khoảng một phút.

## Nội dung

| Phần | Gồm có |
|---|---|
| **Writing** (`/writing.html`) | Tiêu chí chấm, Academic Task 1, thư General Training, các dạng Task 2, từ vựng B2, linking words, ngữ pháp, lỗi thường gặp, self-test tính giờ, AI chấm bài |
| **Speaking** (`/speaking.html`) | Lý thuyết, 12 chủ đề (Part 1, 2, 3) kèm câu trả lời mẫu, nói thử, nghe mẫu, đánh dấu đã thuộc, bôi đen để dịch, thi thử có AI chấm |

Toàn bộ website dùng một phông chữ duy nhất (Source Serif 4), tải từ Google Fonts.

## Tài khoản và tiến độ

- Chưa đăng nhập thì chỉ thấy trang giới thiệu (form đăng nhập, số liệu, mục lục, tiêu chí chấm thi, đoạn mở bài mẫu, thẻ thuật ngữ lật được). Máy chủ không gửi trang bài học cho người chưa đăng nhập.
- Mật khẩu mới cần 8 đến 72 ký tự, gồm chữ và số. Phiên đăng nhập kéo dài 7 ngày.
- Tiến độ tự lưu lên database khoảng 3 giây sau khi thay đổi, và theo bạn sang máy khác.
- Tài khoản ở bản demo cũ (chỉ lưu trong trình duyệt) **không dùng được nữa**. Hãy tạo lại tài khoản với đúng email đó, trên cùng trình duyệt và địa chỉ, thì tiến độ cũ được chuyển theo.
- Chưa có chức năng quên mật khẩu, và ai có link cũng tự đăng ký được.

## Tính năng AI

Chấm bài và dịch cần **Claude API key** (tính phí theo lượng dùng, tách biệt với gói Claude.ai).

1. Tạo key tại https://console.anthropic.com → **API Keys**.
2. Trên trang, bấm **Cài API key để dùng AI** ở cuối thanh bên (trên điện thoại: bấm **Topics** trước).
3. Dán key và bấm **Lưu**. Một key dùng cho cả Writing và Speaking.

Nếu chưa có key, trang Writing tạo sẵn prompt để bạn sao chép và dán vào Claude.

> **Bảo mật:** key chỉ nằm trong trình duyệt và gửi thẳng tới Anthropic, không qua máy chủ của website. Mặc định key bị xoá khi đóng tab; chỉ lưu lâu dài nếu chọn **Ghi nhớ trên máy này** (đừng chọn trên máy dùng chung).

Model đang dùng khai báo ở biến `MODEL` trong `lessons/js/ai.js`.

## Micro và giọng đọc (Speaking)

- **Nói thử** dùng nhận giọng nói của Chrome/Edge: cần cho phép micro và có mạng (Chrome gửi âm thanh lên máy chủ của Google để nhận dạng).
- **Nghe mẫu** dùng giọng đọc tiếng Anh có sẵn của trình duyệt.

## Cấu trúc thư mục

```
ielts-website/
├── client/               Frontend React + Tailwind (trang giới thiệu, đăng nhập)
│   ├── index.html
│   └── src/              App.jsx, LoginForm.jsx, Reveal.jsx, api.js, index.css
├── server/               Backend Express
│   ├── index.js          Khởi động máy chủ
│   ├── app.js            Đường dẫn, header bảo mật, chặn trang bài học
│   ├── auth.js           Đăng ký, đăng nhập, phiên
│   ├── progress.js       API lưu tiến độ
│   ├── models.js         Bảng dữ liệu MongoDB
│   └── db.js             Kết nối database
├── lessons/              Hai trang bài học (chỉ gửi cho người đã đăng nhập)
│   ├── writing.html
│   ├── speaking.html
│   ├── css/
│   └── js/               writing, speaking, speaking-data, ai, shell, sync
├── test/api.test.js      Kiểm thử backend
├── render.yaml           Cấu hình deploy
├── start.cmd             Bấm đúp để chạy trên Windows
└── vite.config.js
```

## API

| Đường dẫn | Việc |
|---|---|
| `POST /api/auth/register`, `POST /api/auth/login` | Tạo tài khoản, đăng nhập |
| `POST /api/auth/logout`, `GET /api/auth/me` | Đăng xuất, xem ai đang đăng nhập |
| `GET /api/progress`, `PUT /api/progress` | Đọc và lưu tiến độ của chính mình |

## Sửa nội dung

- **Thêm mục lý thuyết:** thêm một `<section id="..." data-g="Nhóm" data-t="Tên menu" hidden>` vào `lessons/writing.html` hoặc `lessons/speaking.html`; menu tự cập nhật.
- **Thêm chủ đề Speaking:** thêm một mục vào mảng `T` trong `lessons/js/speaking-data.js`. Đặt cụm từ cần tô vàng giữa `**...**`.
- **Thêm từ vựng Writing:** thêm một dòng vào danh sách `V` trong `lessons/js/writing.js`, đặt từ cần điền trong `{ }`.
- **Sửa trang giới thiệu:** `client/src/App.jsx`; màu và font ở `client/src/index.css`.
- **Đổi màu hoặc font của bài học:** các biến ở đầu `lessons/css/style.css`.

## Bảo mật

- Mật khẩu được băm bằng bcrypt. Phiên đăng nhập là cookie `HttpOnly`, `SameSite=Lax`.
- Giới hạn 20 lần đăng nhập hoặc đăng ký trong 15 phút cho mỗi địa chỉ IP.
- Mỗi người chỉ đọc và sửa được tiến độ của mình. API key Claude bị máy chủ từ chối nếu gửi lên.
- Header bảo mật (CSP, chống nhúng iframe, HSTS) đặt trong `server/app.js`. Thêm dịch vụ bên ngoài thì phải cập nhật CSP ở đó.
