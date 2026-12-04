# Cùng Hana ôn Flyer

Ứng dụng web ôn luyện chứng chỉ tiếng Anh Cambridge **Pre A1 Starters → A1 Movers → A2 Flyers** dành cho học sinh tiểu học, chạy hoàn toàn trên trình duyệt và sẵn sàng host miễn phí trên **GitHub Pages**.

## Cách đưa lên GitHub Pages (3 bước)

1. **Đẩy mã nguồn lên GitHub** (nhánh `main`).
2. Vào kho lưu trữ trên GitHub → **Settings** → **Pages** → mục **Build and deployment** chọn **Source: GitHub Actions**.
3. Chờ vài chục giây để workflow `Deploy to GitHub Pages` chạy xong, sau đó mở đường dẫn `https://<ten-tai-khoan>.github.io/<ten-repo>/`.

> **Mẹo cập nhật thư mục Google Drive:** Mỗi khi bạn thêm tệp PDF mới vào thư mục Google Drive, ứng dụng sẽ tự động đồng bộ mỗi ngày qua GitHub Actions, hoặc bạn có thể vào tab **Actions → Deploy to GitHub Pages → Run workflow** để cập nhật ngay lập tức.

## Chạy thử trên máy cá nhân

```bash
npm install
npm run sync-drive
npm run dev
```
