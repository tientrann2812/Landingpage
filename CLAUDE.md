# Landingpage: project video Remotion

Project làm video bằng Remotion (React + TypeScript).

## Người dùng
- Người mới, dùng Windows + PowerShell. Trả lời bằng tiếng Việt, hướng dẫn từng bước đơn giản, xưng "mình" và gọi người dùng là "fen".
- Project trên máy họ nằm ở `C:\Users\Admin\Landingpage`. Git, Node.js và ExecutionPolicy RemoteSigned đã được cài đặt sẵn.
- Họ lấy bản mới và xem bằng cách chạy: `cd Landingpage`, `git pull`, `npm run dev` (Studio ở http://localhost:3000).

## Cấu trúc
- `src/index.ts`: `registerRoot(RemotionRoot)`
- `src/Root.tsx`: khai báo các `<Composition>`. Mỗi video mới thêm một Composition với `id` riêng.
- `src/HelloWorld.tsx`: video mẫu 1920x1080, 30fps, 90 frame (chữ fade-in).
- `src/ryyTheme.tsx`: bộ nhận diện chung của Ryy TV, phong cách gaming neon (hồng/tím/cyan, font Bungee + Chakra Petch trong `public/fonts`, khung cắt góc, glitch, HUD, phông synthwave, ô mạng xã hội). Chữ trên overlay viết tiếng Anh. Overlay mới nên dùng lại file này.
- Overlay live (1920x1080, 300 frame lặp liền mạch): `StartingSoon` (màn hình chờ), `StreamEnding` (kết thúc live), `TalkshowOverlay` (nền trong suốt, render WebM `--codec=vp8 --image-format=png --pixel-format=yuva420p`), `TalkshowPreview` (xem thử). `DonateQR`: 2 mã QR donate luân phiên (ảnh trong `public/`).
- `journey/`: web app cá nhân "Ryy — $1M Journey" (HTML/CSS/JS thuần, không liên quan Remotion, giao diện tiếng Anh, dữ liệu trong localStorage). Chó của Ryy chỉ gọi là Merry. Cách chạy và deploy: `journey/README.md`.
- Scripts: `npm run dev` (Studio), `npm run render` (render HelloWorld ra `out/video.mp4`).

## Quy trình mỗi khi làm video
1. Viết composition mới trong `src/` và đăng ký nó trong `src/Root.tsx`.
2. Chạy `npx tsc` để kiểm tra lỗi.
3. Render thử rồi gửi file MP4 cho người dùng xem trước:
   `npx remotion render src/index.ts <CompositionId> out/<ten>.mp4`
   Ở môi trường cloud, Remotion không tải được Chrome, nên thêm:
   `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1194/chrome-linux/headless_shell`
4. Commit rồi push lên nhánh `master` (không commit `out/`). Sau đó nhắc người dùng chạy `git pull`.

## Đăng bài mạng xã hội (Buffer API)
- Đăng qua Buffer GraphQL API: `POST https://api.buffer.com` (key `BUFFER_API_KEY` là network secret, proxy tự gắn, không cần header). Không dùng Zapier để đăng video (Zapier kẹt file >~100MB); Đọc/sửa Google Sheet bằng connector Google Sheets (get_values / update_values, tab `SCHEDULE`); Zapier dự phòng.
- Kênh (organization `6ad70d6a8eb97bdea3931f0f`): TikTok `ryyfc.legit` = `6ad70e63778b240e2f65d535`, YouTube `Ryy TV` = `6ad70e07778b240e2f65d357`, Facebook Page `Ryy TV` = `6ad70d91778b240e2f65d08d`. Múi giờ Asia/Ho_Chi_Minh (giờ VN = UTC+7).
- `createPost` input: `channelId`, `text`, `schedulingType: automatic`, `mode: customScheduled` + `dueAt` (UTC ISO), hoặc `mode: shareNow` khi bảng ghi "now"; `assets: [{video:{url}}]`. Facebook: `metadata.facebook.type = reel`, nếu lỗi "no longer than 1m 30s" thì dùng `post`. YouTube: `metadata.youtube {title, categoryId:"20", privacy:public, madeForKids:false, ...}`. TikTok/Reels cần video ≥ 3 giây.
- Sửa/hủy bài đã hẹn: `editPost` (id, dueAt, mode, text...) / `deletePost`. Xem bài: query `posts(input:{organizationId, filter:{status, createdAt}})`.
- Buffer gói Essentials (trả phí từ 9/12/2026): không giới hạn số bài hẹn giờ, có first comment.
- Comment affiliate (chỉ Facebook, TikTok không tự comment được): mỗi bài Facebook gắn `metadata.facebook.firstComment` = câu comment + xuống dòng + link. Nếu dòng video trong trang SCHEDULE có cột "Link san pham" (và "Comment san pham") thì dùng đúng link đó; nếu trống thì xoay vòng lần lượt các sản phẩm trong trang AFFILIATE (worksheet id `62781613`, cột "Cmt sản phẩm", "Link sản phẩm"). Lần xoay gần nhất: bài "short reaction 1" (11/12 07:00) dùng sản phẩm số 5 → bài kế tiếp dùng sản phẩm số 6. Sau mỗi lần hẹn, cập nhật dòng này.
- Video nằm trên Google Drive `tientran.dth98@gmail.com`. File phải để "Bất kỳ ai có đường liên kết" (người dùng tự bật, Drive tool không bật được). Link video cho Buffer: `https://drive.usercontent.google.com/download?id=<FILE_ID>&export=download&confirm=t`
- Bảng lịch: Google Sheet "Lich dang MXH" (id `1eNS8ilU7wMouUwwZ-CGzU5PaKBZ5UEJS3ueYSEuFxug`), cột: Ten file video, Trang dang, Ngay dang, Gio dang, Caption, Hashtag, Trang thai (`Cho` / `Da hen gio` / `Da dang`), Link bai dang, Ghi chu. Cập nhật trạng thái sau khi đăng/hẹn giờ.
- Caption / tiêu đề: lấy NGUYÊN VĂN cột Caption, không thêm không bớt gì (không thêm tên game, "Phần N", "| Ryy TV", emoji hay câu kêu gọi bình luận). Chỉ nối thêm hashtag ở dòng dưới.
- Hashtag: nếu cột Hashtag có ghi theo từng nền tảng thì dùng đúng như vậy; nếu trống thì dùng bộ mặc định bên dưới.
- Kiếm tiền YouTube: API/Buffer không bật được. Vẫn lên lịch YouTube qua Buffer, người dùng tự bật kiếm tiền sau.
- Hashtag cố định theo nền tảng (`<game>` = tên game viết liền, ví dụ `themimic`):
  - TikTok: `#ryyrauram #<game> #gamingontiktok`
  - YouTube (Shorts): `#shorts #ryytv`; tiêu đề = nguyên văn cột Caption; mô tả = Caption + hashtag. Danh mục Gaming, công khai, không dành cho trẻ em.
  - Facebook: `#<TênGame> #Ryy`
