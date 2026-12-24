# Research Analyst Compliance Portal

A responsive, Figma-faithful full-stack web application built for Research Analysts, featuring smooth modern animations, a splash screen, pricing tiers, FAQ accordion, consultation booking modal, and a zero-dependency Node.js + SQLite backend.

## Features
- **Responsive Figma UI** (`1440px`, `1280px`, `768px`, `375px` and fluid between breakpoints)
- **Splash Screen & Micro-Interactions**: Branded splash screen curtain exit, scroll progress bar, glass sticky header, scroll-triggered reveals, spotlight card hovers, button ripple/shimmer effects, and full `prefers-reduced-motion` support
- **Mobile/Tablet Drawer**: Accessible slide-out navigation with icons, overlay, `Escape` key handling, and staggered link entrance
- **Pricing & FAQ Sections**: Three responsive tiers (`Starter`, `Professional`, `Enterprise Firm`) with pre-filled modal triggers and an animated FAQ accordion
- **Contact / Consultation API**: Built-in Node.js `http` + `node:sqlite` backend with client & server validation, IP rate limiting, parameterized SQL queries, security headers, and Bearer-protected admin retrieval

## Tech Stack
- **Frontend**: HTML5, CSS3, Vanilla JavaScript, Google Fonts (`Roboto`)
- **Backend**: Node.js 24+ (`node:http`, `node:sqlite`) — zero external npm dependencies
- **Database**: SQLite (`data/inquiries.db`, auto-created on startup)

## Run Locally
Requires **Node.js 22.5+ / 24+** (with built-in `node:sqlite`).

```powershell
$env:PORT = "3000"
$env:ADMIN_TOKEN = "your-strong-secret"
node server.js
```

Open **http://127.0.0.1:3000/** in your browser.

### API Endpoints
- `GET /api/health` — Server and SQLite status
- `POST /api/inquiries` — Validate and store a consultation/contact request
- `GET /api/inquiries` — List saved inquiries (requires `Authorization: Bearer <ADMIN_TOKEN>`)
