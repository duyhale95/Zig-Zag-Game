# Đề Cương Slide Thuyết Trình Báo Cáo Dự Án Đồ Họa Máy Tính: ZIGZAG OMEGA

Tài liệu này phác thảo cấu trúc và nội dung chi tiết của 7 slide thuyết trình báo cáo bài tập lớn môn **Kỹ thuật Đồ họa Máy tính** cho dự án game 3D **ZigZag Omega**, được cập nhật chính xác theo cấu trúc mã nguồn thực tế của dự án.

---

## BẢNG TỔNG QUAN CÁC SLIDE

| Slide | Nội dung trình bày | Chi tiết áp dụng thực tế trong dự án ZigZag Omega |
| :--- | :--- | :--- |
| **Slide 1** | Trang tiêu đề + Thông tin nhóm | Tên đề tài (ZigZag Omega - Remastered Edition), môn học, thông tin sinh viên, giảng viên hướng dẫn và các công nghệ cốt lõi sử dụng. |
| **Slide 2** | Mục tiêu đồ án | Nâng cấp game ZigZag truyền thống từ 2.5D lên không gian 3D thực thụ; áp dụng và trực quan hóa lý thuyết đồ họa máy tính; tối ưu hóa hiệu năng render 60 FPS trên trình duyệt. |
| **Slide 3** | Ý tưởng & Gameplay | Điều khiển bóng lăn trên đường zigzag lơ lửng, rẽ góc 90 độ, gạch sụp đổ (rơi tự do) phía sau, thu thập vật phẩm, hoàn thành màn chơi qua cổng Portal hoặc chạy vô tận. |
| **Slide 4** | Các chức năng chính | Dựng hình thủ tục (Procedural Geometry), sinh vân bề mặt tự động (Procedural Canvas Textures), camera bám đuổi & hiệu ứng rung, biến đổi Affine & Quaternion, chiếu sáng đa dạng, vật liệu chuẩn PBR, hiệu ứng thời tiết (Weather Particles). |
| **Slide 5** | Các kỹ thuật đồ họa | Phép chiếu trực giao (Orthographic Projection), xoay ma trận & Quaternion tránh khóa trục, shadow mapping thời gian thực bám đuổi theo bóng, tối ưu hóa WebGL Pipeline (Garbage Collection, khoảng cách render động). |
| **Slide 6** | Demo chương trình | Giao diện Remastered, cửa hàng Customizer Shop (Skin bóng, Cổng Portal, Thời tiết), hệ thống thành tựu (Achievements), 8 màn chơi chiến dịch theo chủ đề và chế độ Endless. |
| **Slide 7** | Kết quả, hạn chế & Hướng phát triển | Đánh giá sản phẩm hoàn thiện, các hạn chế về vật lý tự xây dựng AABB, hướng mở rộng tích hợp engine vật lý chuyên sâu, WebSockets chơi mạng và hậu xử lý hình ảnh (Post-processing). |

---

## NỘI DUNG CHI TIẾT TỪNG SLIDE

### SLIDE 1: TRANG TIÊU ĐỀ (TITLE SLIDE)
* **Tên đề tài:** Nghiên cứu và Phát triển Game 3D "ZigZag Omega" ứng dụng kỹ thuật Đồ họa Máy tính
* **Môn học:** Kỹ thuật Đồ họa Máy tính
* **Thông tin thực hiện:**
  * **Sinh viên thực hiện:** [Họ và tên sinh viên] - MSSV: [Mã số sinh viên]
  * **Lớp:** [Tên lớp]
  * **Giảng viên hướng dẫn:** [Họ và tên Giảng viên]
* **Công nghệ cốt lõi sử dụng:** WebGL, Three.js, React Three Fiber (R3F) (thư viện đồ họa 3D cho React), TypeScript, Zustand (Quản lý trạng thái game siêu nhẹ).

---

### SLIDE 2: MỤC TIÊU ĐỒ ÁN
* **Đặt vấn đề:** Game ZigZag nguyên bản là một game di động đơn giản trên nền tảng 2D/2.5D tĩnh. Cần tái thiết kế để minh họa trực quan các khái niệm đồ họa 3D trừu tượng được giảng dạy trong chương trình học (phép chiếu, ma trận biến đổi, ánh sáng, vật liệu).
* **Mục tiêu chính:**
  * **Mô phỏng 3D thực tế:** Xây dựng lại trò chơi hoàn toàn trên môi trường 3D với chiều sâu không gian, đổ bóng động và các hiệu ứng môi trường sống động.
  * **Áp dụng thực tiễn:** Hiện thực hóa các phép chiếu, phép biến đổi Affine, đổ bóng động, ánh sáng đa dạng và vật liệu PBR vào một sản phẩm hoàn thiện.
  * **Trải nghiệm tối ưu:** Phát triển game chạy trực tiếp trên web với tốc độ 60 FPS mượt mà, hỗ trợ cả PC và thiết bị di động, không cần cài đặt, tích hợp hệ thống lưu trữ nội bộ (LocalStorage).

---

### SLIDE 3: Ý TƯỞNG & GAMEPLAY
* **Khái niệm trò chơi (Gameplay Concept):** 
  * Điều khiển quả bóng di chuyển trên một con đường zigzag 3D lơ lửng giữa không gian vô tận.
  * Đường đi bao gồm các khối gạch liên kết vuông góc 90 độ. Sau khi quả bóng lăn qua, các khối gạch sẽ sụp đổ (rơi tự do do tác động của trọng lực) tạo áp lực thời gian.
* **Tương tác người dùng (User Interaction):**
  * Nhấp chuột, chạm màn hình hoặc nhấn phím `Space` / `Enter` / `ArrowUp` để đổi hướng di chuyển của bóng (xoay 90 độ trái/phải).
  * Thu thập các viên ngọc quý với 3 cấp độ hiếm: Crystals (+1 điểm, +1 xu), Rare Crystals (+3 điểm, +5 xu) và Golden Balls (+5 điểm, +15 xu) để tích lũy xu mua sắm.
* **Chế độ chơi đa dạng:**
  * **Campaign Mode (Chiến dịch):** 8 cấp độ được thiết kế thủ công tinh xảo với độ khó tăng dần, đích đến là cổng Portal để hoàn thành màn chơi.
  * **Endless Mode (Vô tận):** Đường đi được sinh ngẫu nhiên liên tục, tốc độ bóng tăng dần theo thời gian, thử thách phản xạ giới hạn của người chơi.

---

### SLIDE 4: CÁC CHỨC NĂNG CHÍNH CỦA CHƯƠNG TRÌNH
* **Dựng hình và sinh vật thể thủ tục (Procedural Asset Generation):** 
  * Thay vì nạp mô hình 3D từ bên ngoài qua mạng (dễ lỗi tải trang và tốn băng thông), dự án sử dụng hoàn toàn mã nguồn lập trình để dựng các vật thể từ các khối hình học cơ bản (`BoxGeometry` làm nền gạch, `SphereGeometry` làm quả bóng, `CylinderGeometry` làm đồng xu và bệ đỡ portal, `TorusGeometry` làm vành xoay portal, `ConeGeometry` & `DodecahedronGeometry` để dựng cây cối, nhà cửa, mây lơ lửng, cối xay gió và cột đèn sân vận động).
* **Sinh Texture thủ tục (Procedural Canvas Textures):**
  * Tự vẽ các hoa văn bề mặt thông qua thẻ Canvas HTML5 và tải trực tiếp lên GPU bằng `THREE.CanvasTexture`. Tạo ra 8 loại vân bề mặt độc đáo: Sợi carbon (Carbon Fiber), vân đá cẩm thạch (Marble), dòng chảy dung nham tự phát sáng (Lava cracks), bảng mạch điện tử (Circuit board), vân gỗ tự nhiên (Wood), vân đá granite (Stone) cho các skin của bóng.
* **Điều khiển Camera:** Hệ thống camera trực giao (`OrthographicCamera`) tạo góc nhìn nghiêng Isometric cổ điển nhưng có chiều sâu 3D thực thụ. Camera tự động tính toán bám đuổi theo bóng (camera follow) kết hợp hiệu ứng rung lắc (camera shake) kịch tính khi trò chơi kết thúc.
* **Biến đổi đối tượng (Affine Transformations):**
  * *Tịnh tiến (Translation):* Bóng di chuyển liên tục, gạch rơi tự do theo trục Y, các viên ngọc bay lơ lửng điều hòa theo hàm `Math.sin(time)`.
  * *Quay (Rotation):* Bóng xoay tròn chân thực (Rolling Physics), ngọc tự xoay quanh trục Y, vành cổng Portal quay ngược chiều nhau (Contra-rotating rings).
  * *Tỉ lệ (Scaling):* Lõi cổng Portal co giãn nhẹ tạo hiệu ứng năng lượng (`1.0 + Math.sin(time) * 0.08`), các dòng chữ nổi 3D bay lên và thu nhỏ rồi mờ dần khi nhặt xu (+1 Crystal, +5 Coins).
* **Chiếu sáng (Lighting) & Bóng đổ:** Kết hợp `AmbientLight` (ánh sáng môi trường dịu nhẹ), `DirectionalLight` (ánh sáng định hướng tạo bóng đổ sắc nét), và các nguồn sáng điểm `PointLight` phát ra từ lõi cổng Portal và các viên ngọc lân cận tạo hiệu ứng phát sáng cục bộ lung linh.
* **Chất liệu phản xạ vật lý PBR (Physically Based Rendering):** Sử dụng `MeshStandardMaterial` và `MeshPhysicalMaterial` để điều chỉnh độ nhám (Roughness) và độ kim loại (Metalness) mô phỏng chính xác các vật liệu như Thép đánh bóng (Polished Metal), Băng khúc xạ ánh sáng (Refractive Ice), và Dung nham tự phát sáng (Emissive Lava).
* **Hiệu ứng thời tiết động (Weather Particles):** Hệ thống hạt lập trình chuyển động mô phỏng 10 hiệu ứng thời tiết tùy chỉnh: Tuyết rơi (Snow), Bão cát (Sandstorm), Đom đóm rừng (Fireflies), Mưa neon (Neon Drizzle), Lá thu bay (Autumn Leaves), Sương mù biển (Sea Mist)... hạt tự động cuộn (wrap) quanh quả bóng để tiết kiệm tài nguyên GPU.

---

### SLIDE 5: GIỚI THIỆU CÁC KỸ THUẬT ĐỒ HỌA SỬ DỤNG
* **Phép chiếu trực giao (Orthographic Projection):** Sử dụng `OrthographicCamera` duy trì tỉ lệ kích thước không đổi của vật thể bất chấp khoảng cách, tạo ra góc nhìn Isometric chuẩn mực, giúp người chơi dễ dàng căn chỉnh hướng rẽ vuông góc 90 độ chính xác hơn.
* **Quay đối tượng bằng Quaternion:** Sử dụng Quaternion (số ảo 4 chiều) để tính toán góc quay của quả bóng lăn trên bề mặt 3D dựa trên vector chuyển động. Tránh hoàn toàn hiện tượng lỗi khóa trục (Gimbal Lock) khi sử dụng hệ tọa độ Euler truyền thống.
* **Bản đồ bóng đổ thời gian thực (Real-time Shadow Mapping):** Nguồn sáng DirectionalLight tự động dịch chuyển tịnh tiến bám theo quả bóng. Kỹ thuật này giúp thu hẹp vùng tính toán bóng đổ (shadow camera box), cho phép tạo bóng đổ thời gian thực vô cùng sắc nét chỉ với độ phân giải map shadow 512x512, tối ưu hóa băng thông GPU.
* **Khử đối tượng khuất & Tối ưu luồng Render (WebGL Pipeline Optimization):**
  * *Tái sử dụng tài nguyên:* Tái sử dụng hình khối (Geometry) và chất liệu (Material) dùng chung giữa các đối tượng để giảm thiểu số lượng Draw Call lên GPU.
  * *Thu hồi bộ nhớ (Garbage Collection):* Tự động lọc và hủy bỏ những viên gạch, vật phẩm nằm ngoài tầm nhìn (Frustum culling hoặc khoảng cách > 45 đơn vị) và những viên gạch đã sụp đổ rớt sâu xuống dưới ngưỡng Y-axis (Y < -40).
  * *Render theo khoảng cách động (Distance-based filtering):* Gạch, chướng ngại vật và cây cối xung quanh chỉ được render khi khoảng cách đến bóng nhỏ hơn 28 đơn vị, giúp game chạy ổn định 60 FPS kể cả trên các dòng điện thoại cấu hình trung bình.

---

### SLIDE 6: DEMO CHƯƠNG TRÌNH
* **Giao diện & Cấu trúc tương tác:** 
  * Menu chính hiện đại với hiệu ứng phát sáng neon, hỗ trợ bật tắt âm thanh nền/hiệu ứng sống động.
  * Hỗ trợ hai giao diện Sáng/Tối (Light/Dark mode) thời thượng giúp bảo vệ mắt người chơi.
  * Cửa hàng skin 3D hiển thị xoay tròn vật phẩm trực quan. Bao gồm: 21 loại skin bóng (9 màu sắc, 6 chất liệu đặc biệt, 6 hoa văn texture); 6 loại cổng Portal chiến thắng; 7 loại thời tiết môi trường.
  * Hệ thống 9 Thành tựu (Achievements) theo dõi thử thách của người chơi, tự động mở khóa các skin bóng độc quyền.
* **8 màn chơi chiến dịch (Handcrafted Campaign levels):**
  * Các chủ đề đồ họa phong phú, mỗi màn có màu sắc, ánh sáng và phong cảnh đặc trưng:
    1. **Sky Islands:** Lăn bóng trên những hòn đảo bay lơ lửng giữa mây trời xanh ngắt.
    2. **Bioluminescent Forest:** Khu rừng đêm huyền bí với nấm và cây cỏ phát sáng xanh lục.
    3. **Crystal Cavern:** Hang động thạch anh lung linh dưới ánh đèn hồng tím.
    4. **Ancient Machine World:** Thế giới cơ khí cổ xưa đầy bánh răng và ống dẫn rỉ sét.
    5. **Ocean Paradise:** Đường chạy dọc bờ biển xanh cát vàng với rặng dừa nhiệt đới.
    6. **Neon Metropolis:** Thành phố tương lai ngập tràn bảng hiệu Neon sặc sỡ.
    7. **Countryside Village:** Ngôi làng nông thôn yên bình dưới ánh hoàng hôn vàng rực có cối xay gió.
    8. **Football Stadium:** Sân vận động ngập tràn ánh đèn floodlight, kết thúc bằng pháo hoa ăn mừng chiến thắng.
* **Chế độ Endless Mode:** Sinh đường chạy ngẫu nhiên vô hạn (deterministic seeded random), tốc độ lăn của bóng tăng tiến liên tục, thử thách phản xạ tối đa.

---

### SLIDE 7: KẾT QUẢ, HẠN CHẾ VÀ HƯỚNG PHÁT TRIỂN
* **Kết quả đạt được:**
  * Xây dựng thành công game 3D hoàn chỉnh chạy trực tiếp trên web mượt mà 60 FPS, không cần cài đặt.
  * Làm chủ và ứng dụng thành công các kỹ thuật đồ họa cốt lõi: Phép chiếu trực giao Isometric, biến đổi Affine & Quaternion, chiếu sáng đa dạng kết hợp shadow mapping tối ưu, vật liệu chuẩn PBR, lập trình hệ thống hạt (Particles) thời tiết và sinh vật thể thủ tục (Procedural Canvas/Geometry).
* **Hạn chế hiện tại:**
  * Va chạm vật lý đang dùng dạng tự thiết kế đơn giản AABB (Axis-Aligned Bounding Box), bóng đôi khi rẽ sát rìa vẫn chưa có các phản xạ vật lý phức tạp (như nảy, ma sát, độ đàn hồi thực).
  * Chưa đồng bộ dữ liệu đám mây (Cloud Save), mọi dữ liệu xu, thành tích và skin mua được hiện đang lưu cục bộ ở máy người chơi bằng LocalStorage.
* **Hướng phát triển tương lai:**
  * Tích hợp thư viện vật lý chuyên dụng (như Cannon.js hoặc Rapier.js) để tạo ra các phản xạ vật lý chân thực hơn.
  * Phát triển chế độ chơi trực tuyến nhiều người chơi (Multiplayer PvP) thời gian thực thông qua WebSockets để người chơi đua bóng cùng nhau.
  * Nâng cấp hiệu ứng hậu kỳ (Post-processing) như Bloom (phát sáng Neon), Ambient Occlusion, Motion Blur bằng EffectComposer để tăng độ nghệ thuật cho game.
  * Xây dựng công cụ tự thiết kế màn chơi (Level Editor) ngay trên giao diện web để người dùng có thể tự tạo và chia sẻ màn chơi của mình.

