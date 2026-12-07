# Azure architecture

> **Last updated:** 3 Dec 2026 · **Status: proposal — nothing created in Azure yet.** Confirm services and prices on the Azure pricing pages before creating them.

## Proposed setup

```
                    Customers / Staff
                           │
                 ┌─────────▼──────────┐
                 │ Azure Front Door   │  custom domain, HTTPS, fast delivery worldwide (optional at start)
                 └───┬────────────┬───┘
                     │            │
        ┌────────────▼───┐   ┌────▼──────────────────┐
        │ Website        │   │ Photos & videos        │
        │ Azure App      │   │ Azure Blob Storage     │
        │ Service (Node) │   └────────────────────────┘
        └───────┬────────┘
                │ /api/...
        ┌───────▼────────┐
        │ Backend        │   Azure App Service (Java) or Azure Container Apps
        └───────┬────────┘
                │
        ┌───────▼─────────────────────────┐     ┌──────────────────┐
        │ Azure Database for PostgreSQL   │     │ Azure Key Vault   │ passwords, keys
        │ (Flexible Server)               │     └──────────────────┘
        └─────────────────────────────────┘
```

## Services

| Need | Azure service | Notes |
|---|---|---|
| Website + admin (Next.js) | App Service (Linux, Node) | Runs `npm run build` + `npm start` |
| Backend (Spring Boot) | App Service (Linux, Java 21) or Container Apps | Container Apps if we deploy with Docker |
| Database | Azure Database for PostgreSQL – Flexible Server | Automatic backups; not open to the internet |
| Product photos & videos | Blob Storage (+ Front Door/CDN) | 10+ photos and 1 video per product |
| Secrets | Key Vault | Database password, payment keys, token secret |
| Monitoring | Application Insights | Errors and speed |
| Domain + HTTPS | App Service custom domain or Front Door | `keianluxandor.com` |

## Environments

| Name | Use |
|---|---|
| Local | Your PC (Docker database, STS backend, `npm run dev`) |
| Staging | Test online before going live (optional) |
| Production | The live store |

## To decide

- [ ] Azure region (closest to most customers; US customers → a US region)
- [ ] Photo storage: Azure Blob Storage or Cloudinary
- [ ] Deploy with Docker images or directly from code
- [ ] Monthly budget

## Change log

| Date | Change |
|---|---|
| 3 Dec 2026 | First proposal |
