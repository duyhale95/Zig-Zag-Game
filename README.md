# 🎮 ZigZag Omega - Remastered Edition 🚀
Dự án game 3D chạy trên nền tảng Web được nâng cấp và tối ưu hóa vượt trội cho môn học **Kỹ thuật Đồ họa Máy tính**. Trò chơi được xây dựng bằng **React**, **Three.js (React Three Fiber - R3F)**, **TypeScript** và quản lý trạng thái bằng **Zustand**.

---

## 🌟 Giới thiệu Dự án
**ZigZag Omega** là một bản làm lại (Remastered) toàn diện từ trò chơi ZigZag 2.5D/Endless Runner truyền thống sang môi trường đồ họa 3D hoàn chỉnh. Dự án được phát triển nhằm minh họa trực quan các khái niệm, thuật toán và kỹ thuật cốt lõi trong đồ họa máy tính như: phép chiếu camera, các phép biến đổi hình học không gian (Affine & Quaternion), bản đồ ánh sáng và bóng đổ (Shadow Mapping), vật liệu phản xạ vật lý (PBR) cùng với các kỹ thuật tối ưu hóa hiệu năng WebGL Pipeline.

---

## 🛠️ Các Công nghệ cốt lõi
* **Core Framework:** React 19, TypeScript
* **3D Graphics Engine:** [Three.js](https://threejs.org/)
* **React Integration:** [React Three Fiber (R3F)](https://r3f.docs.pmnd.rs/) & [Drei](https://github.com/pmndrs/drei) (Thư viện hỗ trợ dựng hình và tối ưu hóa 3D cho React)
* **State Management:** [Zustand](https://github.com/pmndrs/zustand) (Quản lý trạng thái game siêu nhẹ và phản hồi tức thì)
* **Build Tool:** Vite (Cực kỳ nhanh chóng khi biên dịch và HMR)

---

## 🎮 Các Tính năng nổi bật & Chế độ chơi

### 🚀 Chế độ chơi đa dạng
1. **Chế độ Chiến dịch (Campaign Mode):**
   * Gồm **8 cấp độ** được thiết kế thủ công tinh xảo với độ khó tăng dần.
   * Mỗi màn chơi có một chủ đề đồ họa, ánh sáng, phong cảnh đặc trưng khác nhau.
   * Người chơi phải khéo léo dẫn bóng vượt qua chướng ngại vật di động và cán đích tại cổng **Portal** để hoàn thành màn chơi (ăn mừng với hiệu ứng pháo hoa rực rỡ).
2. **Chế độ Vô tận (Endless Mode):**
   * Đường chạy được sinh ngẫu nhiên liên tục theo thuật toán (deterministic seeded random).
   * Tốc độ di chuyển của bóng tăng dần theo thời gian, thử thách khả năng phản xạ và độ chính xác của người chơi.

### 🏪 Cửa hàng trang bị (Customizer Shop)
Tích lũy tiền vàng (Coins) khi nhặt các viên ngọc để mua sắm trong cửa hàng 3D xoay tròn trực quan:
* **21 Skin bóng độc đáo:** Gồm 9 màu sắc, 6 chất liệu đặc biệt, và 6 hoa văn texture (vân gỗ, carbon fiber, dung nham,...).
* **6 Cổng Portal:** Lõi và vành portal với hiệu ứng quay ngược chiều nhau và thay đổi tỷ lệ (scaling animation).
* **7 Hiệu ứng Thời tiết:** Cho phép thay đổi thời tiết của màn chơi.

### 🏆 Hệ thống Thành tựu (Achievements)
* Tích hợp 9 thành tựu thử thách người chơi (Ví dụ: Đạt điểm kỷ lục, thu thập số lượng xu nhất định, hoặc hoàn thành các màn chơi khó).
* Tự động mở khóa các skin bóng độc quyền khi đạt được thành tựu tương ứng.

### 🎨 8 Chủ đề Đồ án Độc đáo
* **Sky Islands:** Hòn đảo bay lơ lửng giữa mây trời xanh ngắt.
* **Bioluminescent Forest:** Khu rừng đêm huyền bí với nấm và cây cỏ tự phát sáng.
* **Crystal Cavern:** Hang động thạch anh lung linh dưới ánh đèn hồng tím.
* **Ancient Machine World:** Thế giới cơ khí cổ xưa đầy bánh răng và ống dẫn rỉ sét.
* **Ocean Paradise:** Đường chạy dọc bờ biển xanh cát vàng với rặng dừa nhiệt đới.
* **Neon Metropolis:** Thành phố tương lai ngập tràn bảng hiệu Neon sặc sỡ.
* **Countryside Village:** Ngôi làng nông thôn yên bình dưới ánh hoàng hôn vàng rực có cối xay gió.
* **Football Stadium:** Sân vận động ngập tràn ánh đèn floodlight và pháo hoa rực rỡ.

---

## 📐 Các Kỹ thuật Đồ họa Máy tính đã áp dụng
* **Phép chiếu Camera trực giao (Orthographic Projection):** Sử dụng `OrthographicCamera` tạo góc nhìn Isometric 3D cổ điển nhưng có chiều sâu chân thực.
* **Biến đổi Affine & Quaternion:**
  * Tịnh tiến (Translation) cho chuyển động của bóng, gạch rơi tự do theo trục Y, ngọc bay lơ lửng điều hòa (`Math.sin`).
  * Quay (Rotation) bóng lăn mượt mà bằng **Quaternion** tránh hiện tượng lỗi khóa trục (Gimbal Lock).
  * Co giãn (Scaling) cho cổng Portal năng lượng, ngọc thu nhỏ khi biến mất và các dòng chữ 3D hiển thị điểm thưởng.
* **Hệ thống Chiếu sáng & Đổ bóng động:**
  * Kết hợp ánh sáng môi trường (`AmbientLight`), nguồn sáng định hướng (`DirectionalLight`) và các nguồn sáng điểm tỏa ra từ portal và ngọc (`PointLight`).
  * Real-time Shadow Mapping: Bản đồ bóng đổ động di chuyển bám đuổi theo bóng nhằm tiết kiệm tài nguyên GPU.
* **Vật liệu chuẩn PBR (Physically Based Rendering):** Mô phỏng chính xác kim loại thép bóng (`Roughness`/`Metalness`), Băng khúc xạ ánh sáng (`MeshPhysicalMaterial` với độ truyền sáng Transmission và IOR = 1.31) và dung nham tự phát sáng (`Emissive`).
* **Hệ thống Hạt thời tiết động (Weather Particles):** Hệ thống hạt tự động cuộn (wrap) quanh bóng nhằm mô phỏng Tuyết rơi, Đom đóm, Lá thu bay,... siêu mượt mà không gây quá tải WebGL.
* **Tối ưu hóa WebGL Pipeline:**
  * Tự động giải phóng bộ nhớ (Garbage Collection) các viên gạch đã sụp đổ rớt sâu ($Y < -40$).
  * Loại bỏ vật thể nằm ngoài tầm nhìn (Frustum culling).
  * Chỉ render chướng ngại vật/cảnh quan khi bóng đến gần (< 28 đơn vị) để duy trì **60 FPS** ổn định.

---

## 💻 Yêu cầu Hệ thống
Trước khi cài đặt, hãy đảm bảo máy tính của bạn đã cài đặt:
* **Node.js** (Khuyến nghị phiên bản **18.0.0** trở lên)
* Trình quản lý gói **NPM** (đi kèm khi cài đặt Node.js) hoặc **Yarn**

---

## 🛠️ Hướng dẫn Cài đặt & Chạy chương trình

Làm theo các bước sau để cài đặt và chạy game trên máy tính của bạn:

### Bước 1: Mở Terminal và chuyển vào thư mục dự án
> [!NOTE]
> Dự án game này nằm trong thư mục `new`. Bạn cần di chuyển vào thư mục này để thực hiện cài đặt.

```bash
cd new
```

### Bước 2: Cài đặt các thư viện phụ thuộc (Dependencies)
Chạy lệnh sau để cài đặt toàn bộ thư viện đồ họa 3D, React, và các công cụ phát triển:
```bash
npm install
```

### Bước 3: Khởi chạy Máy chủ Phát triển (Development Server)
Để chạy game ở chế độ phát triển (hỗ trợ tự động tải lại khi chỉnh sửa mã nguồn - HMR):
```bash
npm run dev
```
Sau khi chạy lệnh thành công, terminal sẽ hiển thị địa chỉ local, thông thường là:
👉 **[http://localhost:5173](http://localhost:5173)**

*Mở đường dẫn này bằng trình duyệt web của bạn (Chrome, Edge, Firefox, Safari) để chơi thử game.*

---

## 📦 Đóng gói & Triển khai phiên bản Production

Nếu bạn muốn đóng gói mã nguồn thành sản phẩm hoàn chỉnh có hiệu năng tối ưu nhất:

1. **Biên dịch và đóng gói:**
   ```bash
   npm run build
   ```
   Lệnh này sẽ biên dịch TypeScript và tối ưu hóa mã nguồn, tạo ra thư mục chạy chính thức mang tên `dist/`.

2. **Xem trước (Preview) bản đóng gói cục bộ:**
   ```bash
   npm run preview
   ```
   Lệnh này sẽ khởi chạy một máy chủ cục bộ để bạn chạy thử ứng dụng từ thư mục `dist/` vừa build xong (thông thường chạy trên cổng `http://localhost:4173`).

---

## 🎮 Hướng dẫn Điều khiển & Cơ chế Chơi

### 🕹️ Phím Điều khiển (Controls)
Để đổi hướng di chuyển của bóng (rẽ góc 90 độ), bạn có thể dùng một trong các cách sau:
* **Chuột / Chạm:** Nhấp chuột bất kỳ đâu trên màn hình (đối với PC) hoặc Chạm nhẹ vào màn hình (đối với điện thoại/máy tính bảng).
* **Bàn phím:** Nhấn một trong các phím:
  * Phím Khoảng trắng `Space`
  * Phím `Enter`
  * Phím Mũi tên lên `ArrowUp`

### 💎 Vật phẩm Thu thập
Trong lúc lăn bóng, hãy thu thập các viên ngọc lơ lửng để nhận điểm thưởng và tiền vàng:
* **Crystal (Ngọc xanh dương):** $+1$ điểm, $+1$ xu.
* **Rare Crystal (Ngọc hồng):** $+3$ điểm, $+5$ xu.
* **Golden Ball (Ngọc vàng):** $+5$ điểm, $+15$ xu.

---

## 📂 Cấu trúc Thư mục Dự án

```text
new/
├── public/                 # Các tài nguyên tĩnh (favicon, âm thanh game)
├── src/
│   ├── assets/             # Hình ảnh logo, icon
│   ├── components/         # Các thành phần giao diện 3D và HUD
│   │   ├── Ball.tsx        # Quả bóng 3D, vật lý lăn bóng và đổi hướng
│   │   ├── Tile.tsx        # Khối gạch 3D và hiệu ứng sụp đổ
│   │   ├── Lighting.tsx    # Nguồn sáng và bóng đổ
│   │   ├── GoalPortal.tsx  # Cổng Portal cán đích
│   │   ├── Store.tsx       # Giao diện Cửa hàng skin và thời tiết
│   │   └── ...             # Các component HUD, camera, thời tiết, môi trường...
│   ├── game/               # Dữ liệu cấp độ và trạng thái logic game
│   │   ├── levelData.ts    # Thuật toán tự dựng màn chơi theo chủ đề
│   │   ├── storage.ts      # Quản lý lưu trữ LocalStorage (achievement, coins)
│   │   └── ...
│   ├── hooks/
│   │   └── useGameState.ts # Quản lý trạng thái logic chính qua Zustand
│   ├── modes/              # Hai chế độ chơi chính
│   │   ├── CampaignMode.tsx
│   │   └── EndlessMode.tsx
│   ├── App.tsx             # Giao diện chính và tích hợp Canvas 3D
│   ├── index.css           # CSS định dạng chung
│   └── main.tsx            # Điểm khởi chạy React
├── package.json            # Quản lý thư viện và các câu lệnh chạy
├── vite.config.ts          # Cấu hình dự án bằng Vite
└── tsconfig.json           # Cấu hình TypeScript
```

---
Chúc bạn chơi game vui vẻ và có những trải nghiệm đồ họa tuyệt vời với **ZigZag Omega**! 🎮🔥
