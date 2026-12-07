# Security documentation

> **Last updated:** 3 Dec 2026

## Current state (development)

| Area | Now | Risk |
|---|---|---|
| Admin sign-in | Demo only, checked in the browser (`admin@keianluxandor.com` / `keian-admin`) | **Anyone can enter if this goes live** |
| Customer sign-in | Demo only, password not checked | Same |
| Database password | `keian-dev-password` in `database/docker-compose.yml` | Fine on your PC only |
| Secrets in Git | `.env` and `.env.*` are ignored by Git (except `.env.example`) | ✅ |

`npm run build` prints **NOT READY TO LAUNCH** while demo settings are still on.

## Rules for the backend

- [ ] Passwords stored only as hashes (BCrypt) — never plain text.
- [ ] Sign-in returns a token that expires; signing out invalidates it.
- [ ] Limit failed sign-in attempts (stop password guessing).
- [ ] Every `/api/admin/...` request checks the token **and** the admin's permission on the server. Hiding a page in the admin panel is not protection.
- [ ] A customer can only see their own orders and addresses.
- [ ] Check every input (length, numbers, email format); use JPA/parameters, never build SQL by joining text.
- [ ] Errors never show stack traces to users.
- [ ] Card details are handled only by the payment provider's page — never stored or sent through our site.
- [ ] Photo/video upload accepts only images and videos, with a size limit.

## Admin roles

| Role | Can manage |
|---|---|
| Owner | Everything |
| Manager | Catalog, orders, customers, payments, marketing, reports |
| Staff | Catalog, orders, customers |

(Defined in `frontend/customer-website/src/components/admin/constants.ts`; the backend must enforce the same rules.)

## Secrets

| Secret | Local | Azure |
|---|---|---|
| Database password | `docker-compose.yml` | Key Vault |
| Token signing key | `.env` (not in Git) | Key Vault |
| Payment provider keys | `.env` (not in Git) | Key Vault |

Never put a real password or key in a file that goes to Git.

## Before launch

- [ ] HTTPS only
- [ ] Database not reachable from the internet
- [ ] Demo admin users removed; real admins use strong passwords
- [ ] Consider moving the admin panel to its own address (e.g. `admin.keianluxandor.com`) or limiting it to the office network
- [ ] Everything in `frontend/customer-website/LAUNCH-CHECKLIST.md` ticked
