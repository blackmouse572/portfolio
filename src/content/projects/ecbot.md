---
title: Ecbot
order: 1
featured: true
summary: >-
  The open-source AI sales agent for shops that sell in chat. One customer
  profile across Messenger, Zalo, WhatsApp and Telegram; the agent checks stock,
  creates orders and hands off to staff. I founded it and am its principal
  author, with eight other contributors.
tags:
  - Open source
  - NestJS
  - Python AI
  - MCP server
start: 2025
ongoing: true
role: Founder and principal author
stack:
  - NestJS
  - Python
  - MCP
repo: https://github.com/blackmouse572/ecbot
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
    channel: Zalo OA · new customer
    badge: Hot lead
    customer: Váy này còn size M không shop?
    reply: Dạ còn 3 chiếc ạ. Em giữ một chiếc và tạo đơn cho chị luôn nhé?
    footLeft: AI agent replied
    footRight: 'skill: take_order'
    toolCalls:
      - icon: cube
        text: 'check_stock(size: M)'
        meta: 3 left
        state: done
      - icon: cart
        text: create_order
        meta: '#1042'
        state: done
      - icon: box
        text: book_delivery
        meta: now
        state: active
      - icon: person
        text: hand off if upset
        meta: rule
        state: queued
---

## What it does

Ecbot is an AI sales agent for shops that sell in chat. It keeps one customer profile across Messenger, Zalo, WhatsApp and Telegram, so a customer who starts on one channel and comes back on another is still the same person.

The agent answers product questions, checks stock, creates orders and hands the conversation to staff when it should.

## My role

I founded Ecbot and I’m its principal author, working with eight other contributors. It’s open source on [GitHub](https://github.com/blackmouse572/ecbot).
