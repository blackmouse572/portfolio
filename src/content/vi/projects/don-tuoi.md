---
title: Đơn Tươi
order: 3
featured: false
summary: >-
  Agent đặt hàng tươi sống cho chuỗi 85 cửa hàng tiện lợi ở TP.HCM và Bình
  Dương. Nó đề xuất đơn ngày mai cho từng cửa hàng, từng mặt hàng dựa trên
  doanh số, thời tiết, ngày lĩnh lương và khuyến mãi; cửa hàng trưởng duyệt
  trên điện thoại trước giờ chốt. Thí điểm mô phỏng 20 cửa hàng: hao hụt hàng
  tươi giảm từ 9,8% xuống 6,4%, hết hàng buổi tối giảm một nửa.
tags:
  - AI agent
  - Bán lẻ
  - Dự báo
start: 2026
ongoing: false
role: Kỹ sư làm cùng đội khách hàng, kiêm thiết kế sản phẩm
client: Một chuỗi tiện lợi 85 cửa hàng ở TP.HCM và Bình Dương
stack:
  - LLM agents
  - POS and ERP data pipelines
  - Python
  - AffectUI
  - Doop
outcomes:
  - value: 9,8% → 6,4%
    label: hao hụt hàng tươi
    kind: modelled
  - value: Giảm một nửa
    label: hết hàng lúc 19:00
    kind: modelled
outcomesNote: Thí điểm mô phỏng 20 cửa hàng, so với 20 cửa hàng đối chứng.
cover:
  pattern: dither
  layout: screen-phone
  windowTitle: Đơn Tươi · pilot
  windowMeta: modelled
  screenAlt: Dashboard thí điểm Đơn Tươi, so sánh hao hụt hàng tươi và tình trạng hết hàng giữa cửa hàng thí điểm và đối chứng.
  focus: left
  zoom: '130'
  phoneAlt: Màn hình điện thoại của cửa hàng trưởng để duyệt đơn ngày mai.
  phoneSide: right
---

## Khách hàng

Một chuỗi tiện lợi 85 cửa hàng ở TP.HCM và Bình Dương, nơi hàng tươi sống chiếm khoảng 28% doanh thu.

## Mình đã làm gì

Một agent đề xuất đơn hàng tươi sống cho ngày mai, theo từng cửa hàng và từng mặt hàng, dựa trên doanh số, thời tiết, ngày lĩnh lương và khuyến mãi. Cửa hàng trưởng duyệt trên điện thoại trước giờ chốt đơn.

Đi kèm còn có trợ lý giảm giá lúc 18:00, dashboard thí điểm và các luồng xử lý có guardrail, với một bước để người duyệt.

## Vai trò của mình

Kỹ sư làm cùng đội khách hàng, kiêm thiết kế sản phẩm.
