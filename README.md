# Dạ Khúc — Một đêm ở Sài Gòn

Trò chơi hẹn hò bằng tiếng Việt dành cho người từ 18 tuổi. Người chơi vào vai Minh (30 tuổi) cùng Linh (28 tuổi) khám phá một căn phòng khách sạn trên tầng 28. Nhân vật và tình huống đều hư cấu.

**[Chơi trên GitHub Pages](https://sataprovn.github.io/love/)**

## Cách chơi

- Mở **Di chuyển** để chọn một trong năm vị trí hoặc chọn **Đi tự do trong phòng 3D**. Trên điện thoại, kéo ngang ảnh để nhìn sang hai bên.
- Chạm điểm sáng trong ảnh hoặc mở **Tương tác**. Ví dụ, cầm ly rồi chạm vào nút **Đang cầm ly** để nâng ly. Ở hành lang, mở cửa kính để vào phòng tắm.
- Nhấn nút góc nhìn để đổi giữa mắt nhìn của Minh và khung cảnh của cả hai. Các cảnh cận sử dụng ảnh tĩnh. Trong chế độ 3D, người chơi di chuyển ở góc nhìn thứ nhất và Linh được hiển thị bằng ảnh phẳng hướng về máy quay.
- Chạm vào ảnh đại diện hoặc dãy trái tim để xem tám kỷ niệm. Thu thập sáu kỷ niệm khác nhau để mở **Đêm riêng tư**. Cảnh này chuyển sang hình ảnh ánh nến.
- Trình duyệt lưu tiến trình và cài đặt vào localStorage. Tin nhắn người chơi chỉ nằm trong bộ nhớ của phiên. Linh trả lời theo kịch bản và từ khóa, không cần tài khoản hay API. Nhạc bắt đầu sau thao tác đầu tiên. Nút sóng âm dùng giọng tiếng Việt của trình duyệt nếu có.

| Phím | Chức năng |
| --- | --- |
| M, ←, → | Mở bản đồ, lùi hoặc tiến một vị trí |
| T, E, V, H | Trò chuyện, tương tác, đổi góc nhìn, ẩn hoặc hiện giao diện |
| W | Mở chế độ đi tự do 3D |
| W A S D trong 3D | Đi tới, sang trái, lùi, sang phải |
| Kéo chuột hoặc vuốt trong 3D | Xoay camera |
| ←, →, E trong 3D | Xoay trái, xoay phải, dùng vật ở gần |
| Esc | Trở lại |

## Chạy cục bộ

Trang tĩnh, không cần biên dịch. Từ thư mục gốc chạy:

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

Mở địa chỉ máy chủ cục bộ ở cổng 3000. Trình duyệt cần hỗ trợ ES modules và WebP. Chế độ đi tự do cần WebGL 2. Nếu máy không hỗ trợ, vẫn có thể chọn từng cảnh trên bản đồ.

## Kiểm thử

Giữ máy chủ đang chạy. Với Node.js và Playwright, chạy ở cửa sổ dòng lệnh khác:

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/smoke.cjs
```

Có thể đặt `CHROME_BIN` tới Chromium đã cài hoặc truyền URL gốc có dấu gạch chéo cuối làm đối số để kiểm thử bản đã triển khai.

## Cấu trúc

- `app.js`, `story.js`, `sound.js` quản lý trạng thái, hội thoại và âm thanh.
- `suite.js` dựng phòng, nội thất, ánh sáng và vùng va chạm. `walk.js` xử lý chuyển động và các điểm tương tác.
- `assets/` chứa ảnh tạo bằng AI, nhạc nền tự soạn, phông Be Vietnam Pro và EB Garamond (OFL), biểu tượng tùy chỉnh và Lucide. Các giấy phép nằm cùng tài nguyên.
- `vendor/` chứa Three.js r169 và RoundedBoxGeometry theo giấy phép MIT. Các tệp cần cho trò chơi được phục vụ trực tiếp từ kho mã.

GitHub Pages dùng thư mục gốc nhánh `main`. Tệp `.nojekyll` cho phép phục vụ trực tiếp tài nguyên tĩnh.
