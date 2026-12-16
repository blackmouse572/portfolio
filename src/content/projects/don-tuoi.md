---
title: Đơn Tươi
order: 3
featured: false
summary: >-
  Agent-led fresh ordering for an 85-store convenience chain in Ho Chi Minh City
  and Bình Dương. It proposes tomorrow’s order per store and item from sales,
  weather, paydays and promotions; managers approve it on their phones before
  cut-off. Modelled 20-store pilot: fresh waste from 9.8% to 6.4%, evening
  stockouts halved.
tags:
  - Forward-deployed
  - Retail
  - Forecasting
start: 2026
ongoing: false
role: Forward-deployed engineer and product designer
client: A convenience chain with 85 stores across Ho Chi Minh City and Bình Dương
stack:
  - LLM agents
  - POS and ERP data pipelines
  - Python
  - AffectUI
  - Doop
outcomes:
  - value: 9.8% → 6.4%
    label: fresh waste
    kind: modelled
  - value: Halved
    label: stockouts at 19:00
    kind: modelled
outcomesNote: A modelled pilot of 20 stores against 20 control stores.
cover:
  pattern: dither
  layout: screen-phone
  windowTitle: Đơn Tươi · pilot
  windowMeta: modelled
  screen: https://doop.design/a/2QKa30y-6v.png
  screenAlt: The Đơn Tươi pilot dashboard, comparing fresh waste and stockouts in pilot and control stores.
  focus: left
  zoom: '130'
  phone: https://doop.design/a/Ue3QuhxAeS.png
  phoneAlt: The store manager’s phone screen for approving tomorrow’s order.
  phoneSide: right
---

## The client

A convenience chain with 85 stores across Ho Chi Minh City and Bình Dương, where fresh food is about 28% of revenue.

## What I built

An agent that proposes tomorrow’s fresh order for each store and each item, using sales, weather, paydays and promotions. Store managers approve it on their phones before cut-off.

Around it I built an 18:00 markdown (discount) assistant, a pilot dashboard, and workflows with guardrails and a human approval step.

## My role

Forward-deployed engineer and product designer.
