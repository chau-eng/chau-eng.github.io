# 📋 HƯỚNG DẪN ĐĂNG BÀI QUA GOOGLE SHEET (TAB PROJECT & TAB CBS)

Bảng tính Google Sheet của bạn đã được kết nối thành công với Website:
👉 **Link bảng tính của bạn:** [Bấm để mở Google Sheet](https://docs.google.com/spreadsheets/d/1L0aiKK-O39OQdSOoNjOAmDE6PN2HUg1dfrHDiOIJUG8/edit?usp=sharing)

---

### 1. CÁCH ĐĂNG DỰ ÁN MỚI (TAB `Project`)

Tại Tab **`Project`**, mỗi hàng là một công trình. Các cột quy định như sau:

| A | B | C | D | E | F | G | H |
|---|---|---|---|---|---|---|---|
| **Ten** | **TheLoai** | **DiaDiem** | **DienTich** | **HinhAnh** | **MoTa** | **VaiTro** | **HienThi** |

#### 📸 CÂU HỎI: 1 DỰ ÁN CÓ NHIỀU ẢNH THÌ NHẬP NHƯ THẾ NÀO?
* **Rất đơn giản:** Tại cột **`HinhAnh`**, bạn chỉ cần dán nhiều đường link ảnh, **ngăn cách nhau bằng dấu phẩy `,`** (hoặc dấu chấm phẩy `;` hoặc bấm `Alt + Enter` xuống dòng).
* **Ví dụ mẫu trong ô `HinhAnh`:**
  ```text
  images/APT.png, images/UBND.jpg, https://drive.google.com/file/d/1abcxyz.../view?usp=sharing
  ```
* **Cách website hiển thị:**
  1. Ngoài trang chủ: Hiển thị ảnh đầu tiên làm ảnh bìa đại diện, kèm huy hiệu **`📷 3 ảnh`** ở góc ảnh.
  2. Khi bấm **"Xem chi tiết & ảnh"**: Mở cửa sổ popup với **bộ sưu tập ảnh (Gallery Slider)**:
     * Có 2 nút mũi tên **❮** và **❯** để lướt xem từng ảnh.
     * Có dải ảnh thu nhỏ (Thumbnails) bên dưới để bấm chọn xem ảnh bất kỳ.
     * Có thể dùng phím mũi tên **← / →** trên bàn phím để chuyển ảnh.

#### 📝 Ý nghĩa các cột khác trong Tab `Project`:
* **Ten:** Tên công trình (ví dụ: *Chung cư An Phú Tây*)
* **TheLoai:** Phân loại (*Chung cư, Nhà xưởng, Kiểm định, Biệt thự...*) -> Website tự tạo nút lọc theo thể loại này.
* **DiaDiem:** Địa chỉ công trình (*Quận 1, TP.HCM*)
* **DienTich:** Diện tích sàn hoặc quy mô tầng (*45.000 m², 18 tầng*)
* **MoTa:** Mô tả giải pháp kết cấu, phương án móng, tiêu chuẩn áp dụng.
* **VaiTro:** Vai trò của bạn trong dự án (*Chủ trì thiết kế kết cấu, Kỹ sư kiểm định...*)
* **HienThi:** Gõ `YES` để hiện lên web, gõ `NO` để tạm ẩn.

---

### 2. CÁCH ĐĂNG CÁC CHỨC NĂNG CON CỦA CBS (TAB `CBS`)

> [!NOTE]
> Phần giới thiệu tổng quan về CBS (tính năng chung, lợi ích tiết kiệm 70% thời gian, nút liên hệ nhận tool) đã được đặt cố định trên web. Bạn **chỉ cần dùng Tab `CBS` để đăng từng chức năng con / module kèm video YouTube demo**.

Tại Tab **`CBS`**, mỗi hàng là một tính năng con của tool:

| A | B | C |
|---|---|---|
| **ChucNang** | **MoTa** | **URL** |

* **ChucNang:** Tên chức năng con (ví dụ: *Module 1: Tự động trích xuất nội lực ETABS & SAFE*)
* **MoTa:** Mô tả ngắn tính năng này làm được gì, hỗ trợ kỹ sư ra sao.
* **URL:** Đường link video YouTube (ví dụ: `https://www.youtube.com/watch?v=xxxx` hoặc `https://youtu.be/xxxx`).
  * Website sẽ **tự động chuyển link YouTube thành khung xem video 16:9** chạy trực tiếp trên web, khách xem bấm Play là phát luôn!

---

### ⚡ CÁCH WEBSITE CẬP NHẬT
* Mỗi khi bạn nhập thêm dòng mới hoặc sửa nội dung trên Google Sheet:
* Bạn chỉ việc **F5 (Tải lại trang web)** là toàn bộ công trình mới hoặc video chức năng mới sẽ xuất hiện ngay lập tức!
* Không cần thao tác code, không cần cấu hình lại máy chủ.
