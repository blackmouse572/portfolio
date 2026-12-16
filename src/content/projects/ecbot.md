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

## Context

In Vietnam a lot of retail happens in chat. A customer finds a dress on Facebook, orders it on Zalo and asks where it is on Telegram. Most chatbots see three strangers, and staff scroll three apps to piece the story together. Shop owners who search for a "chatbot Zalo" or a "chatbot AI bán hàng" usually find scripted bots that answer FAQs and stop there.

![A walkthrough of the Ecbot operator app, from setup to the marketing funnel](/images/projects/ecbot/ecbot-walkthrough.mp4 "Demo: a 30-second walkthrough of the operator app. Screens are from Ecbot’s docs and show a demo workspace.")

## Problem

A sales agent has to do three things a scripted bot can’t. It has to know who the customer is across channels, finish the sale with real stock and real orders, and know when to step aside for a person. It also can’t drop a message when a server restarts at 9 pm on a busy night.

## What I built

Ecbot is an open-source AI sales agent. I founded it and I’m its principal author. A shop describes itself in one sentence, and the agent builder drafts a persona, tone, goals and rules to edit.

![The agent builder’s first screen, asking the shop to describe its business](/images/projects/ecbot/builder-start.webp "Setup starts with one sentence about the business.")

![The builder asking which kind of business this is, with the answer filled in](/images/projects/ecbot/builder-question.webp "The builder fills in what it can and asks about the rest.")

It answers on Facebook Messenger, Zalo OA, WhatsApp, Telegram, a website widget and a REST API channel, all from one agent.

![The platform picker listing Facebook, Zalo, Telegram, WhatsApp, Website and API](/images/projects/ecbot/channel-platforms.webp "One agent, many channels. Instagram and Threads wait on Meta review; Shopee and TikTok Shop are on the roadmap.")

Each person gets one customer profile, with their Messenger, Zalo or Telegram identities attached. When two profiles share a phone number or email, Ecbot suggests a merge and an operator confirms it.

![The inbox with a Zalo conversation in Vietnamese and the customer’s remembered facts beside it](/images/projects/ecbot/customer-facts.webp "One inbox. The agent and staff see the same history, tags and notes (demo data).")

## How it works

The stack is a NestJS API, a React operator app and a Python agent runtime on FastAPI and LangChain. Knowledge lives in Postgres with pgvector, next to everything else.

**Skills.** Shops write playbooks as steps, such as "handle a late order: ask for the order code, check it, apologise, hand off". The agent sees only each skill’s name until a conversation needs it, which keeps the prompt short.

![A skill’s steps: ask for the order code, tell the status, hand off if it’s late](/images/projects/ecbot/skill-steps.webp "Skills are steps the agent loads on demand.")

**Tools.** The agent calls the shop’s own REST endpoints, any MCP server or a marketplace toolkit to check stock, create orders and book delivery. Every call is logged. Ecbot also runs its own MCP server, so Claude Code or Cursor can manage a workspace.

![Choosing a tool type: HTTP tool, custom MCP or marketplace](/images/projects/ecbot/tool-types.webp "Three kinds of tools: HTTP, MCP and marketplace.")

**Handoff.** The agent hands over when a customer asks for a person, when its confidence drops, when a guardrail blocks a reply, or when it tags someone with an urgent label like "Angry".

![Customer tags, with Complaint and Angry set to trigger a handoff](/images/projects/ecbot/customer-tags.webp "Tags can trigger a handoff to staff.")

**No dropped messages.** Each incoming message goes to a durable queue before Ecbot acknowledges the webhook, so a reply survives a restart.

![The dashboard listing customers waiting for staff and questions the agent couldn’t answer](/images/projects/ecbot/needs-attention.webp "The dashboard shows who is waiting and what knowledge is missing (demo data).")

After the sale, Ecbot learns repurchase cycles per product group and follows up, and the marketing view shows where customers stall.

![Product groups with repurchase cycles learned from past orders](/images/projects/ecbot/product-groups.webp "Repurchase cycles per product group (demo data).")

![A funnel from new customers to repeat buyers, split by channel](/images/projects/ecbot/marketing-funnel.webp "Where customers stall, by channel (demo data).")

## Outcome

Ecbot is open source under AGPL-3.0 and runs as Ecbot Cloud at [ecbot.dev](https://ecbot.dev), with a free plan. Self-hosted Ecbot has every Cloud feature. It’s the project where most of my AI agent development (phát triển AI agent) happens, built with a small team of contributors.

## What I’d do next

Ship the Shopee and TikTok Shop adapters, which are specced and open for contributors, and take Instagram and Threads live once Meta’s review passes.
