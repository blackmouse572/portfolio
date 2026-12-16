---
title: Customs Desk
order: 2
featured: false
summary: >-
  Trợ lý AI xử lý chứng từ cho một công ty giao nhận tại cảng container lớn
  ở Việt Nam (120 lô hàng mỗi ngày). Nó đọc hoá đơn, packing list, B/L và C/O,
  đối chiếu chéo, gợi ý mã HS và soạn sẵn tờ khai để người khai hải quan có
  chứng chỉ duyệt. Mình theo dự án từ lúc ngồi quan sát nhân viên làm việc đến
  khi ra giao diện thí điểm.
tags:
  - AI agent
  - Logistics
  - Hải quan
start: 2026
ongoing: false
role: Kỹ sư làm cùng đội khách hàng, kiêm thiết kế sản phẩm
client: Một công ty giao nhận quy mô vừa tại một cảng container lớn ở Việt Nam
stack:
  - LLM agents
  - OCR
  - Python
  - AffectUI
  - Doop
outcomes: []
cover:
  pattern: ascii
  layout: screen
  windowTitle: Customs Desk · review
  windowMeta: '2026'
  screenAlt: >-
    Màn hình rà soát của Customs Desk: ghi chú của agent về một lô hàng bên cạnh
    packing list nó đang kiểm tra.
  focus: right
  zoom: '120'
  phoneSide: left
---

## Khách hàng

Một công ty giao nhận quy mô vừa tại một cảng container lớn ở Việt Nam: khoảng 40 nhân viên chứng từ, xử lý chừng 120 lô hàng xuất nhập khẩu mỗi ngày.

## Mình đã làm gì

Một agent đọc hoá đơn, packing list, vận đơn và giấy chứng nhận xuất xứ, đối chiếu chúng với nhau, gợi ý mã HS và soạn tờ khai hải quan. Mọi tờ khai đều phải được người khai hải quan có chứng chỉ duyệt trước khi nộp.

![Hàng đợi lô hàng của Customs Desk](https://doop.design/a/6vlBWuw0tJ.png "Hàng đợi lô hàng: những quyết định đang chờ người khai, các lượt chạy của agent, và mọi lô hàng đang mở cùng hạn chót kế tiếp.")

Agent lo phần đọc và đối chiếu, còn quyết định là của người. Khi packing list và vận đơn lệch nhau, nó hỏi nên khai theo con số nào, và không bao giờ tự nộp.

![Màn hình nộp tờ khai của Customs Desk](https://doop.design/a/LwioqUMUrE.png "Cổng nộp tờ khai: agent soạn đủ 46 trường, rồi người khai xác nhận mã HS và nộp. Đã nộp thì không rút lại được, nên bước này luôn chờ người.")

## Vai trò của mình

Mình làm kỹ sư ngay trong đội khách hàng, kiêm thiết kế sản phẩm, từ lúc ngồi quan sát đội chứng từ đến giao diện thí điểm và design system của nó.
