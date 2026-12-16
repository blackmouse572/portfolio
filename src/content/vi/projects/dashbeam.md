---
title: DashBeam
order: 4
featured: false
summary: >-
  Ứng dụng mã nguồn mở gửi file thẳng giữa các thiết bị của bạn và tới bạn bè,
  bằng ghép nối, đường link hoặc mã QR, không qua cloud. Tôi thiết kế lại Send,
  Receive và Settings cho desktop lẫn mobile, từ design system đến code, trong
  ba PR gửi lên repo gốc.
tags:
  - Mã nguồn mở
  - Design system
  - Design to code
start: 2026
ongoing: false
role: Thiết kế lại Send, Receive và Settings, từ design system đến code
stack:
  - Tauri
  - React
  - Tailwind
  - shadcn/ui
repo: https://github.com/tonyantony300/dashbeam
live: https://dashbeam.net
outcomes: []
cover:
  pattern: mesh
  layout: screen-phone
  windowTitle: DashBeam · Send
  windowMeta: desktop
  screenAlt: Màn hình Send mới của DashBeam trên desktop, với danh sách file, bộ chọn thiết bị và các lượt gửi đang chạy.
  focus: right
  zoom: '120'
  phoneAlt: Màn hình Send mới của DashBeam trên mobile.
  phoneSide: left
---

## Bối cảnh

DashBeam là ứng dụng truyền file miễn phí, mã nguồn mở. Nó gửi file và thư mục ngang hàng, thẳng từ thiết bị này sang thiết bị khác, không tải lên cloud, không cần tài khoản và mã hoá đầu cuối. Ứng dụng chạy trên Windows, macOS, Linux và Android, kèm CLI và bản web, và có hơn 10.000 sao trên [GitHub](https://github.com/tonyantony300/dashbeam). Người ta tìm đến nó khi muốn gửi file lớn mà không qua cloud, hoặc cần một cách riêng tư để chia sẻ file giữa các thiết bị của mình.

Tôi là người đóng góp, không phải người duy trì dự án. Tôi nhận phần thiết kế lại UI/UX cho ba màn hình chính: Send, Receive và Settings.

## Vấn đề

DashBeam làm được rất nhiều thứ: tìm thiết bị gần, ghép nối, thiết bị tin cậy, link chia sẻ, mã và QR, tin nhắn, gửi tiếp khi bị ngắt tới nhiều người nhận. Bản thiết kế mới phải gói tất cả vào ba màn hình nhìn là hiểu, dùng giống nhau trên desktop và điện thoại, và luôn trả lời rõ câu "đang gửi cho ai, và đã tới chưa" ở mọi bước.

## Tôi đã xây gì

Tôi bắt đầu bằng một design system trên [canvas Doop](https://doop.design/c/Y7rvzKe9dC): token sáng và tối, font Geist với sáu vai trò chữ, icon Gravity UI và một bộ component, từ Button, Badge đến ListRow và IncomingCard. Nguyên tắc tôi luôn quay về: chữ đen trên nền trắng, màu chỉ dùng để báo trạng thái, và luôn đi kèm một chữ.

![Màn hình Send mới: khay thả file, danh sách file cần gửi, các lượt gửi đang chạy và bộ chọn thiết bị](/images/projects/dashbeam/send-desktop.webp "Send trên desktop. Thêm file, chọn thiết bị, theo dõi các lượt gửi hôm nay ở cùng một chỗ (dữ liệu mẫu).")

Với Send, tôi thử vài bố cục (ưu tiên thiết bị, một ô soạn duy nhất, ưu tiên link) trước khi chốt một bố cục kết hợp. File nằm trong một khay, thiết bị chọn ở bên phải, và nút gửi ghi rõ đích đến, như "Send to 2 devices". Các lượt gửi hiện ngay tại chỗ, nên bạn thấy tiến độ, tốc độ của từng thiết bị và việc nó đi qua mạng nội bộ hay qua relay.

![Send với một lượt gửi tới hai thiết bị, một qua mạng nội bộ và một qua relay](/images/projects/dashbeam/send-to-two.webp "Một lượt gửi, hai thiết bị, mỗi thiết bị có tiến độ và đường đi riêng (dữ liệu mẫu).")

Receive trở thành một hộp thư đến. Mỗi yêu cầu cho biết ai đang gửi gì, với các nút Decline, Trust & accept và Accept, còn tin nhắn văn bản hiện thành thẻ riêng.

![Hộp thư Receive với một yêu cầu nhận file, một tin nhắn và danh sách đã nhận](/images/projects/dashbeam/receive-desktop.webp "Receive: yêu cầu, tin nhắn và các file đã nhận hôm nay (dữ liệu mẫu).")

Settings chuyển sang sidebar hai tầng, chia thành Devices, App và Connection, trong đó Paired devices cho biết ai được tin cậy, ai cần hỏi trước và ai đang offline.

![Settings với danh sách thiết bị đã ghép nối, gắn nhãn Trusted, Ask first và Offline](/images/projects/dashbeam/settings-paired-devices.webp "Settings với điều hướng theo mục và mỗi mục là một trang căn giữa (dữ liệu mẫu).")

## Cách hoạt động

Ứng dụng dùng Tauri với front end React, style bằng Tailwind và shadcn/ui. Tôi map các design token vào biến của shadcn, để component có sẵn và các phần mới của design system trong `components/ds` dùng chung một bộ giá trị. File `DESIGN.md` trong repo là bản phía code của canvas, để người đóng góp sau xây theo đúng các nguyên tắc đó.

Trên màn hình rộng từ 640px, ứng dụng dùng một thanh rail 60px. Trên điện thoại, nó chuyển sang thanh tab dưới đáy, bộ chọn thiết bị thành một hàng chip trong thẻ Send, và Accept thành nút tách đôi.

![Send trên mobile với các nhóm thiết bị, và Receive trên mobile với menu Accept đang mở](/images/projects/dashbeam/mobile-send-receive.webp "Send và Receive trên mobile, thiết kế song song với desktop (dữ liệu mẫu).")

Chế độ tối dùng cùng bộ token với một theme thứ hai, không bao giờ là một bộ màu riêng.

![Hộp thư Receive ở chế độ tối](/images/projects/dashbeam/receive-dark.webp "Cùng màn hình đó với theme tối.")

## Kết quả

Tôi gửi bản thiết kế lại thành ba pull request xếp chồng lên repo gốc: [token, khung ứng dụng và Send](https://github.com/tonyantony300/dashbeam/pull/394), [Receive](https://github.com/tonyantony300/dashbeam/pull/395) và [Settings](https://github.com/tonyantony300/dashbeam/pull/396). Các PR đang mở và chờ người duy trì review.

## Bước tiếp theo

Nối các phần backend chưa hỗ trợ, như gửi tới nhiều thiết bị cùng lúc và công tắc tự động nhận, rồi thiết kế các màn hình trong lộ trình đã có trên canvas: gửi song song và kiểm tra tốc độ kết nối.
