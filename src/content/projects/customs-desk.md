---
title: Customs Desk
order: 2
featured: false
summary: >-
  An AI document desk for a freight forwarder at a Vietnamese container port
  (120 shipments a day). It reads invoices, packing lists, B/Ls and C/Os,
  cross-checks them, suggests HS codes and drafts the declaration for a licensed
  declarant to approve. I took it from shadowing staff to pilot UI.
tags:
  - Forward-deployed
  - Logistics
  - Customs
start: 2026
ongoing: false
role: Forward-deployed engineer and product designer
client: A mid-sized freight forwarder at a major Vietnamese container port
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
  screen: https://doop.design/a/KiXftSlXQT.png
  screenAlt: >-
    The Customs Desk review screen: the agent’s notes on a shipment next to the
    packing list it is checking.
  focus: right
  zoom: '120'
  phoneSide: left
---

## The client

A mid-sized freight forwarder at a major Vietnamese container port: around 40 document staff handling about 120 import and export shipments a day.

## What I built

An agent that reads invoices, packing lists, bills of lading and certificates of origin, checks them against each other, suggests HS codes and drafts the customs declaration. A licensed declarant approves every filing before it is submitted.

![The Customs Desk shipment queue](https://doop.design/a/6vlBWuw0tJ.png "The shipment queue: the decisions waiting on the declarant, the agent’s live runs, and every open shipment with its next deadline.")

The agent does the reading and cross-checking, and people make the calls. When the packing list and the bill of lading disagree, it asks which figure to declare, and it never files on its own.

![The Customs Desk filing screen](https://doop.design/a/LwioqUMUrE.png "The filing gate: the agent drafts all 46 fields of the declaration, then the declarant confirms the HS code and submits. Filing can’t be undone, so it waits for a person.")

## My role

Forward-deployed engineer and product designer, from shadowing the document staff through to the pilot UI and its design system.
