# Đề Cương Slide Thuyết Trình Báo Cáo Dự Án Đồ Họa Máy Tính: ZIGZAG OMEGA

Tài liệu này phác thảo nội dung các slide thuyết trình báo cáo bài tập lớn môn **Kỹ thuật Đồ họa Máy tính** cho dự án game 3D **ZigZag Omega**.

---

## Slide 1: Trang tiêu đề (Title Slide)
* **Tiêu đề:** Phát triển và nâng cấp Game 3D "ZigZag Omega" ứng dụng Đồ họa Máy tính
* **Môn học:** Kỹ thuật Đồ họa Máy tính / Đồ họa Máy tính Đại học
* **Thành viên thực hiện:** [Họ và tên sinh viên]
* **Công nghệ sử dụng:** WebGL, Three.js, React Three Fiber (R3F), TypeScript.

---

## Slide 2: Đặt vấn đề và Mục tiêu dự án
* **Đặt vấn đề:** Game ZigZag nguyên bản là một game di động đơn giản trên nền tảng 2.5D. Cần nâng cấp và tái thiết kế game để mô phỏng và minh họa sinh động các khái niệm đồ họa cốt lõi được học trong chương trình đại học.
* **Mục tiêu:**
  * Xây dựng lại trò chơi hoàn toàn trên môi trường 3D thực với chiều sâu và phối cảnh thực tế.
  * Tích hợp hệ thống màn chơi chiến dịch (Level Mode) và sinh vô tận (Endless Mode).
  * Tối ưu hóa hiệu năng render WebGL trực tiếp trên trình duyệt.

---

## Slide 3: Kiến trúc hệ thống & Luồng chương trình
* **Mô hình kiến trúc:** 
  * **State Store (Zustand):** Quản lý phản xạ dữ liệu điểm số, đồng xu, màn chơi và thuộc tính skin.
  * **WebGL Canvas (React Three Fiber):** Tọa độ hóa không gian, điều phối camera phối cảnh, ánh sáng và đổ bóng.
  * **Game Modes (Level/Endless Mode):** Xử lý vòng lặp cập nhật chuyển động (useFrame), phát hiện va chạm và hiệu ứng vật lý rơi tự do.

---

## Slide 4: Các chức năng chính của chương trình
* **Vẽ các khối hình học 3D (3D Primitives Rendering):** Sử dụng các lớp hình học cơ bản như `BoxGeometry` (nền đường đi), `SphereGeometry` (quả bóng), `CylinderGeometry` (đồng xu), và `TorusGeometry` (cổng đích).
* **Nạp mô hình 3D (Model Loading):** Thiết lập cấu trúc dữ liệu sẵn sàng nạp các tệp mô hình GLTF/GLB ngoại vi thông qua bộ tải `GLTFLoader`, đồng thời dựng sẵn các skin ghép khối 3D nâng cao (ví dụ: mô hình phi thuyền UFO ghép từ sphere và torus).
* **Điều khiển Camera (Camera Control):** Hệ thống camera động góc nhìn thứ ba, tự động bám theo quả bóng (camera follow) sử dụng phép nội suy Lerp mượt mà; tích hợp hiệu ứng rung màn hình (camera shake) khi thua và camera xoay quỹ đạo vòng quanh cổng đích khi chiến thắng (victory orbit).
* **Biến đổi đối tượng (Affine Transformations):** Áp dụng trực tiếp các ma trận tịnh tiến (Translation - bóng lăn, gạch rơi), ma trận quay (Rotation - bóng xoay theo hướng chuyển động, gem tự quay) và ma trận tỷ lệ (Scaling - cổng dịch chuyển co giãn, hiệu ứng nhặt gem).
* **Chiếu sáng (Lighting):** Tích hợp đa dạng nguồn sáng: `AmbientLight` (ánh sáng môi trường), `DirectionalLight` (ánh sáng mặt trời định hướng tạo bóng đổ), và `PointLight` (nguồn sáng điểm phát ra từ các gem thu thập và cổng portal).
* **Texture & Chất liệu (Texture Mapping):** Phủ các bản đồ chất liệu (Phong/Standard/Physical Materials) lên đối tượng. Sử dụng chất liệu nâng cao `MeshPhysicalMaterial` để mô phỏng sự khúc xạ ánh sáng trên skin quả bóng Băng (Ice Skin) và Thạch Anh (Crystal Cave). Tích hợp tạo texture lập trình (Procedural Texture) cho đá hoa cương (Marble) và dung nham (Lava).
* **Hoạt ảnh (Animation):** Hệ thống gạch tự rơi sau khi bóng lăn qua (time-based delay), ngọc bay lơ lửng, cổng portal phát sáng nhấp nháy, các dòng chữ điểm thưởng nổi lên (+1, +5 Coins) và mờ dần trong không gian (3D Billboard Text).

---

## Slide 5: Các kỹ thuật đồ họa máy tính sử dụng
* **Phép chiếu phối cảnh (Perspective Projection):** 
  * Sử dụng `PerspectiveCamera` thiết lập góc nhìn Frustum thực tế. 
  * Áp dụng phép chia phối cảnh (Perspective Division) để các vật thể ở xa trông nhỏ hơn, tạo chiều sâu thị giác.
* **Biến đổi ma trận Affine (Affine Matrices):** Cập nhật tọa độ và ma trận quay của quả bóng theo thời gian thực dựa trên Quaternions (số ảo bốn chiều) để tránh lỗi khóa trục (Gimbal Lock) khi chuyển góc 90 độ liên tục.
* **Bản đồ bóng đổ thời gian thực (Real-time Shadow Mapping):** 
  * Sử dụng giải thuật tạo Texture chiều sâu từ góc nhìn của nguồn sáng directional.
  * Lọc răng cưa bóng đổ và khử hiện tượng nhiễu bóng (Shadow Acne) bằng giải thuật Shadow Bias.
* **Bản đồ chất liệu phản xạ vật lý (Physically Based Rendering - PBR):** Điều chỉnh độ nhám mặt phản xạ (Roughness) và độ kim loại hóa (Metalness) của chất liệu chuẩn `MeshStandardMaterial` nhằm mô phỏng độ chân thực khi tương tác ánh sáng.
* **Khử đối tượng khuất & Tối ưu luồng Render (WebGL Pipeline Optimization):**
  * Tự động thu hồi tài nguyên (Garbage Collection) đối với những viên gạch đã rơi khuất tầm nhìn camera ở phía sau.
  * Tái sử dụng đối tượng hình học dùng chung (shared geometry/material) để tránh tình trạng cấp phát lại bộ nhớ GPU trong vòng lặp vô tận.

---

## Slide 6: Demo và Kết luận
* **Màn trình diễn trực quan (Gameplay Video/Live Demo):**
  * Trải nghiệm 10 màn chơi chiến dịch với giao diện phong cách khác nhau (Đồng cỏ, Sa mạc, Tuyết, Dung nham, Thành phố Neon...).
  * Trải nghiệm Endless Mode với tốc độ tăng dần và gạch hẹp dần theo điểm số.
  * Trải nghiệm Shop nâng cấp skin với hiệu ứng đồ họa 3D đẹp mắt.
* **Kết luận:** Dự án đã hiện thực hóa thành công các kiến thức lý thuyết đồ họa máy tính trừu tượng thành một sản phẩm trò chơi 3D hoàn chỉnh, trực quan, chạy mượt mà trên mọi thiết bị.
