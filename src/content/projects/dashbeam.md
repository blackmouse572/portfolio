---
title: DashBeam
order: 4
featured: false
summary: >-
  An open-source app for sending files straight between your devices and to
  friends, by pairing or with a link or QR code, no cloud upload. I redesigned
  Send, Receive and Settings for desktop and mobile, from design system to code,
  in three upstream PRs.
tags:
  - Open source
  - Design system
  - Design to code
start: 2026
ongoing: false
role: Redesign of Send, Receive and Settings, from design system to code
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
  screen: /images/projects/dashbeam/send-desktop.webp
  screenAlt: The redesigned DashBeam desktop Send screen with the file list, device picker and live transfers.
  focus: right
  zoom: '120'
  phone: /images/projects/dashbeam/mobile-send.webp
  phoneAlt: The redesigned DashBeam mobile Send screen.
  phoneSide: left
---

## Context

DashBeam is a free, open-source file transfer app. It sends files and folders peer to peer, straight from one device to another, with no cloud upload, no account and end-to-end encryption. It runs on Windows, macOS, Linux and Android, plus a CLI and a web app, and has over 10,000 stars on [GitHub](https://github.com/tonyantony300/dashbeam). People find it when they want to send large files without the cloud, or a private way to share files across their own devices.

I'm a contributor, not the maintainer. I took on the UI/UX redesign of its three main screens: Send, Receive and Settings.

## Problem

DashBeam does a lot: nearby discovery, pairing, trusted devices, share links, codes and QR, messages, resumable transfers to several receivers. The redesign had to fit all of that into three screens that read at a glance, work the same on a desktop and a phone, and keep "who is this going to, and did it arrive" obvious at every step.

## What I built

I started with a design system on a [Doop canvas](https://doop.design/c/Y7rvzKe9dC): light and dark tokens, Geist type with six text roles, Gravity UI icons and a set of components, from Button and Badge to ListRow and IncomingCard. The rule I kept coming back to: black on white, and colour only means state, always next to a word.

![The redesigned Send screen: drop tray, files to send, live transfers and the device picker](/images/projects/dashbeam/send-desktop.webp "Send, desktop. Add files, pick devices, watch today’s transfers in one place (sample data).")

For Send I explored several layouts (device first, one composer, link first) before settling on one combined layout. Files go in a tray, devices are picked on the right, and one button names its target, like "Send to 2 devices". Transfers run inline, so you see each device’s progress, speed and whether it goes over the local network or a relay.

![Send with a batch going to two devices, one on the local network and one relayed](/images/projects/dashbeam/send-to-two.webp "One batch, two devices, each with its own progress and route (sample data).")

Receive became an inbox. Requests show who is sending what, with Decline, Trust & accept and Accept, and text messages arrive as their own cards.

![The Receive inbox with a file request, a message and the received feed](/images/projects/dashbeam/receive-desktop.webp "Receive: requests, messages and today’s received files (sample data).")

Settings moved to a double sidebar, grouped into Devices, App and Connection, with Paired devices showing who is trusted, who asks first and who is offline.

![Settings showing paired devices with Trusted, Ask first and Offline badges](/images/projects/dashbeam/settings-paired-devices.webp "Settings with a section nav and one centred page per section (sample data).")

## How it works

The app is Tauri with a React front end, styled with Tailwind and shadcn/ui. I mapped the design tokens onto shadcn’s variables, so the existing components and the new design system pieces under `components/ds` share one set of values. A `DESIGN.md` in the repo is the code-side copy of the canvas, so the next contributor can build from the same rules.

On screens 640px and wider the app uses a 60px rail. On phones it switches to a bottom tab bar, the device picker becomes a row of chips inside the Send card, and Accept becomes a split button.

![Mobile Send with device groups, and mobile Receive with the Accept menu open](/images/projects/dashbeam/mobile-send-receive.webp "Mobile Send and Receive, designed alongside desktop (sample data).")

Dark mode is the same tokens with a second theme, never a separate set of colours.

![The Receive inbox in dark mode](/images/projects/dashbeam/receive-dark.webp "The same screen in the dark theme.")

## Outcome

I opened the redesign as three stacked pull requests on the upstream repo: [tokens, app shell and Send](https://github.com/tonyantony300/dashbeam/pull/394), [Receive](https://github.com/tonyantony300/dashbeam/pull/395) and [Settings](https://github.com/tonyantony300/dashbeam/pull/396). They are open and waiting for the maintainer’s review.

## What I’d do next

Wire the parts the backend doesn’t support yet, such as sending to several devices at once and the global auto-accept switch, then design the roadmap screens already on the canvas: parallel sending and a connection speed test.
