<p align="center">
  <img src="static/images/bluelock-emblem.png" alt="Sports Club emblem" width="96">
</p>

<h1 align="center">Sports Club Management</h1>

<p align="center">
  <strong>Matchday Editorial</strong> — a frontend for a modern sports club: public club site, member dashboard, and staff operations tools.
</p>

<p align="center">
  <img alt="Django templates" src="https://img.shields.io/badge/Django-templates-0C4B33?logo=django&logoColor=white">
  <img alt="HTML5" src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white">
  <img alt="CSS3" src="https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black">
  <img alt="Tailwind CSS via CDN" src="https://img.shields.io/badge/Tailwind_CSS-CDN-06B6D4?logo=tailwindcss&logoColor=white">
  <img alt="Bootstrap 5" src="https://img.shields.io/badge/Bootstrap-5.3.3-7952B3?logo=bootstrap&logoColor=white">
  <img alt="Light and dark themes" src="https://img.shields.io/badge/Theme-light_%2F_dark-2F6F4E">
</p>

---

## Overview

This repository contains the **frontend only** of the Sports Club Management project: Django templates and static assets for a fictional club called **Matchday FC**. It includes an editorial public homepage, an embedded sign-in/sign-up experience, membership checkout screens, a member dashboard, and a full staff operations shell for managing the club.

The UI is built with Django's template language and ships without a JavaScript build step. Styling combines a Tailwind CDN-based editorial system for the public pages with a custom CSS dashboard shell using Bootstrap Icons, and a persistent light/dark/system theme.

> **Scope:** Backend code, database, API, and migrations are intentionally not part of this repository. The templates require a Django backend to render, so this is not a standalone static site and is not deployable to GitHub Pages as-is.

## Highlights

- **Editorial public homepage** with a matchday hero, facilities strip, sports grid, membership tiers, tournaments, and a seventh-coach spotlight.
- **Embedded authentication card** on the homepage plus dedicated login and signup pages.
- **Seven Ego coaches** (`Ego Jinpachi` and six sport-specific coaches) with an interactive coach spotlight modal.
- **Membership checkout UI** for Bronze, Silver, and Gold tiers with UPI QR payment and UTR entry.
- **Member dashboard** showing active subscriptions, payment history, and receipt links.
- **Staff operations modules** for members, coaches, staff, sports, facilities, equipment, training sessions, attendance, memberships, payments, tournaments, and registrations.
- **Weekly timetable UI** for sessions and attendance with a week switcher and staff edit controls.
- **Light, dark, and system themes** persisted across visits via `localStorage` (`matchday-theme`).
- **Responsive layout** from mobile (390 px) through desktop, including a collapsible navigation rail.

## Screenshots

### Homepage

| Light | Dark |
|:---:|:---:|
| <img src="docs/screenshots/home-light.png" alt="Sports club homepage in light theme" width="100%"> | <img src="docs/screenshots/home-dark.png" alt="Sports club homepage in dark theme" width="100%"> |

### Staff dashboard

| Light | Dark |
|:---:|:---:|
| <img src="docs/screenshots/dashboard-light.png" alt="Staff dashboard in light theme" width="100%"> | <img src="docs/screenshots/dashboard-dark.png" alt="Staff dashboard in dark theme" width="100%"> |

### Mobile and scheduling

| Mobile dashboard | Training sessions |
|:---:|:---:|
| <img src="docs/screenshots/dashboard-mobile-dark.png" alt="Mobile dashboard in dark theme" width="300"> | <img src="docs/screenshots/sessions-dark.png" alt="Weekly training sessions timetable in dark theme" width="100%"> |

## Pages

| Page | Route | Access |
| --- | --- | --- |
| Club homepage with embedded auth | `/` | Public |
| Sign in | `/accounts/login/` | Public |
| Create account | `/accounts/signup/` | Public |
| Member dashboard | `/dashboard/` | Signed in |
| Membership checkout | `/checkout/<plan>/` | Signed in |
| Payment receipt | `/payment/receipt/<receipt_no>/` | Signed in |
| Coaches | `/coaches/` | Signed in |
| Staff directory | `/staff/` | Signed in |
| Sports | `/sports/` | Signed in |
| Facilities | `/facilities/` | Signed in |
| Equipment | `/equipment/` | Signed in |
| Training sessions | `/sessions/` | Signed in |
| Attendance | `/attendance/` | Signed in |
| Tournaments | `/tournaments/` | Signed in |
| Registrations | `/registrations/` | Signed in |
| Members | `/members/` | Staff only |
| Memberships | `/memberships/` | Staff only |
| Payments and approvals | `/payments/` | Staff only |
| Access denied | rendered on `403` | Signed in |
| Admin site and API | `/admin/`, `/api/` | Staff only |

## Tech Stack

| Layer | Choice |
| --- | --- |
| Templating | Django Template Language (inheritance, `{% url %}`, `{% static %}`) |
| Editorial pages | Tailwind CSS loaded from CDN with custom design tokens |
| Dashboard shell | Bootstrap 5.3.3 and Bootstrap Icons (CDN) |
| Custom styling | `static/css/style.css` |
| Behaviour | Vanilla JavaScript in `static/js/main.js` |
| Typography | Inter and Space Grotesk via Google Fonts |
| Build tooling | None required |

## Project Structure

```text
.
├── docs/
│   └── screenshots/            # README screenshots
├── static/
│   ├── css/
│   │   └── style.css           # Editorial, dashboard, timetable, and theme styles
│   ├── images/                 # Emblem, coach portraits, hero art, UPI QR
│   └── js/
│       └── main.js             # Theme persistence and shared UI behaviour
├── templates/
│   ├── registration/
│   │   ├── auth_base.html      # Shared auth layout
│   │   ├── login.html
│   │   └── signup.html
│   └── sports/
│       ├── _stitch_head.html   # Editorial page head and design tokens
│       ├── _theme_init.html    # Early theme application
│       ├── base.html           # Dashboard shell: rail, topbar, footer
│       ├── home.html           # Public homepage and embedded auth
│       ├── dashboard.html
│       ├── checkout.html
│       ├── payment_receipt.html
│       ├── members.html
│       ├── coaches.html
│       ├── staff.html
│       ├── sports.html
│       ├── facilities.html
│       ├── equipment.html
│       ├── training_sessions.html
│       ├── attendance.html
│       ├── memberships.html
│       ├── payments.html
│       ├── tournaments.html
│       ├── registrations.html
│       └── access_denied.html
├── .gitignore
└── README.md
```

## Local Preview

The templates use Django URLs and context variables, so they need the full Django project to render. To preview this frontend:

1. Place this repository's `templates/` and `static/` directories inside the Django project that provides the `sports` app.
2. Ensure the project settings point at them:

   ```python
   TEMPLATES[0]["DIRS"] = [BASE_DIR / "templates"]

   STATICFILES_DIRS = [BASE_DIR / "static"]
   ```

3. Run the Django development server:

   ```bash
   python manage.py runserver
   ```

A cloned copy of this repository alone does not include `manage.py`, the `sports` app, database, or API routes, so it cannot be started by itself.

## Notes

- Sample members, coaches, payments, and fixtures are demo data from the development database.
- The UPI QR image is part of the checkout UI; real payment approval is handled by the backend.
- Visual direction is inspired by *Blue Lock*; all club branding and sample data are fictional.

---

<p align="center"><sub>Frontend for Matchday FC · Sports Club Management</sub></p>
