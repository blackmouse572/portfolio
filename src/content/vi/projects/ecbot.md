---
title: Ecbot
order: 1
featured: true
summary: >-
  AI agent bán hàng mã nguồn mở cho các shop bán qua chat. Một hồ sơ khách hàng
  duy nhất trên Messenger, Zalo, WhatsApp và Telegram; agent tự kiểm tồn kho,
  tạo đơn và chuyển cho nhân viên khi cần. Tôi sáng lập và là tác giả chính,
  cùng tám người đóng góp khác.
tags:
  - Mã nguồn mở
  - NestJS
  - Python AI
  - MCP server
start: 2025
ongoing: true
role: Người sáng lập và tác giả chính
stack:
  - NestJS
  - React
  - Python
  - LangChain
  - PostgreSQL + pgvector
  - MCP
repo: https://github.com/blackmouse572/ecbot
live: https://ecbot.dev
contributors: 9
outcomes: []
cover:
  pattern: mesh
  layout: agent-chat
  windowTitle: agent — tool calls
  windowMeta: logged
  focus: center
  zoom: '100'
  phoneSide: left
  chat:
    channel: Zalo OA · khách mới
    badge: Khách nóng
    customer: Váy này còn size M không shop?
    reply: Dạ còn 3 chiếc ạ. Em giữ một chiếc và tạo đơn cho chị luôn nhé?
    footLeft: AI agent đã trả lời
    footRight: 'skill: take_order'
    toolCalls:
      - icon: cube
        text: 'check_stock(size: M)'
        meta: còn 3
        state: done
      - icon: cart
        text: create_order
        meta: '#1042'
        state: done
      - icon: box
        text: book_delivery
        meta: đang chạy
        state: active
      - icon: person
        text: chuyển người nếu khách bực
        meta: quy tắc
        state: queued
---

## Bối cảnh

Ở Việt Nam, rất nhiều việc mua bán diễn ra trong khung chat. Khách thấy chiếc váy trên Facebook, chốt đơn qua Zalo rồi hỏi đơn tới đâu trên Telegram. Phần lớn chatbot coi đó là ba người lạ, còn nhân viên phải lướt qua ba ứng dụng để ghép lại câu chuyện. Chủ shop tìm "chatbot Zalo" hay "chatbot AI bán hàng" thường chỉ gặp những bot theo kịch bản, trả lời vài câu hỏi thường gặp rồi thôi.

![Video giới thiệu ứng dụng vận hành Ecbot, từ lúc cài đặt đến phễu marketing](/images/projects/ecbot/ecbot-walkthrough.mp4 "Demo: 30 giây đi qua ứng dụng vận hành. Màn hình lấy từ tài liệu của Ecbot, dùng workspace demo.")

## Vấn đề

Một agent bán hàng phải làm được ba việc mà bot theo kịch bản không làm được. Nó phải biết khách là ai dù họ nhắn từ kênh nào, chốt được đơn với tồn kho thật và đơn hàng thật, và biết lúc nào nên nhường cho người. Nó cũng không được làm rơi tin nhắn khi server khởi động lại lúc 9 giờ tối của một đêm đông khách.

## Tôi đã xây gì

Ecbot là AI agent bán hàng mã nguồn mở. Tôi sáng lập và là tác giả chính. Shop chỉ cần mô tả mình trong một câu, trình tạo agent sẽ soạn sẵn tính cách, giọng điệu, mục tiêu và quy tắc để shop chỉnh lại.

![Màn hình đầu tiên của trình tạo agent, mời shop mô tả việc kinh doanh](/images/projects/ecbot/builder-start.webp "Cài đặt bắt đầu bằng một câu mô tả việc kinh doanh.")

![Trình tạo hỏi đây là loại hình kinh doanh nào, với câu trả lời đã điền sẵn](/images/projects/ecbot/builder-question.webp "Trình tạo tự điền những gì nó biết và hỏi phần còn lại.")

Agent trả lời trên Facebook Messenger, Zalo OA, WhatsApp, Telegram, widget trên website và một kênh REST API, tất cả từ cùng một agent.

![Danh sách nền tảng: Facebook, Zalo, Telegram, WhatsApp, Website và API](/images/projects/ecbot/channel-platforms.webp "Một agent, nhiều kênh. Instagram và Threads đang chờ Meta duyệt; Shopee và TikTok Shop nằm trong lộ trình.")

Mỗi người có một hồ sơ khách hàng duy nhất, gắn kèm các danh tính Messenger, Zalo hay Telegram của họ. Khi hai hồ sơ trùng số điện thoại hoặc email, Ecbot gợi ý gộp lại và nhân viên xác nhận.

![Hộp thư với một cuộc trò chuyện Zalo bằng tiếng Việt và các thông tin agent nhớ về khách bên cạnh](/images/projects/ecbot/customer-facts.webp "Một hộp thư chung. Agent và nhân viên cùng thấy lịch sử, thẻ và ghi chú (dữ liệu demo).")

## Cách hoạt động

Stack gồm API NestJS, ứng dụng vận hành React và runtime agent bằng Python trên FastAPI và LangChain. Kiến thức của shop nằm trong Postgres với pgvector, cạnh mọi dữ liệu khác.

**Skill.** Shop viết quy trình thành từng bước, ví dụ "xử lý đơn trễ: hỏi mã đơn, kiểm tra, xin lỗi, chuyển cho nhân viên". Agent chỉ thấy tên của mỗi skill cho tới khi cuộc trò chuyện cần đến, nhờ vậy prompt luôn ngắn.

![Các bước của một skill: hỏi mã đơn, báo trạng thái, chuyển người nếu đơn trễ](/images/projects/ecbot/skill-steps.webp "Skill là các bước agent chỉ nạp khi cần.")

**Tool.** Agent gọi chính các REST endpoint của shop, bất kỳ MCP server nào hoặc một bộ công cụ trên marketplace để kiểm tồn kho, tạo đơn và đặt giao hàng. Mọi lần gọi đều được ghi log. Ecbot cũng có MCP server riêng, nên Claude Code hay Cursor có thể quản lý workspace.

![Chọn loại tool: HTTP tool, MCP tự cấu hình hoặc marketplace](/images/projects/ecbot/tool-types.webp "Ba loại tool: HTTP, MCP và marketplace.")

**Chuyển cho người.** Agent nhường lại khi khách muốn gặp người thật, khi độ tự tin giảm, khi guardrail chặn một câu trả lời, hoặc khi nó gắn cho khách một thẻ khẩn như "Bực bội".

![Thẻ khách hàng, với Khiếu nại và Bực bội được đặt để chuyển cho nhân viên](/images/projects/ecbot/customer-tags.webp "Thẻ có thể kích hoạt việc chuyển cho nhân viên.")

**Không rơi tin nhắn.** Mỗi tin nhắn đến được đưa vào một hàng đợi bền vững trước khi Ecbot xác nhận webhook, nên câu trả lời vẫn còn dù server khởi động lại.

![Dashboard liệt kê khách đang chờ nhân viên và những câu agent chưa trả lời được](/images/projects/ecbot/needs-attention.webp "Dashboard cho thấy ai đang chờ và kiến thức nào còn thiếu (dữ liệu demo).")

Sau khi bán, Ecbot học chu kỳ mua lại theo từng nhóm sản phẩm để chăm sóc khách, và màn hình marketing cho thấy khách đang dừng lại ở đâu.

![Các nhóm sản phẩm với chu kỳ mua lại học từ đơn hàng cũ](/images/projects/ecbot/product-groups.webp "Chu kỳ mua lại theo nhóm sản phẩm (dữ liệu demo).")

![Phễu từ khách mới đến khách mua lại, chia theo kênh](/images/projects/ecbot/marketing-funnel.webp "Khách dừng lại ở đâu, theo từng kênh (dữ liệu demo).")

## Kết quả

Ecbot là mã nguồn mở theo giấy phép AGPL-3.0 và chạy dưới tên Ecbot Cloud tại [ecbot.dev](https://ecbot.dev), có gói miễn phí. Bản tự host có đầy đủ mọi tính năng của Cloud. Đây là nơi phần lớn công việc phát triển AI agent của tôi diễn ra, cùng một nhóm nhỏ người đóng góp.

## Bước tiếp theo

Hoàn thiện adapter cho Shopee và TikTok Shop, vốn đã có đặc tả và đang mở cho người đóng góp, rồi đưa Instagram và Threads vào chạy khi Meta duyệt xong.
