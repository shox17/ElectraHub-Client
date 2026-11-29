# ElectraHub · Web client

Storefront, community and admin dashboard for **[ElectraHub](https://electrahub.store)**, a marketplace for buying
and selling electronics across South Korea, in English, Korean and Russian.

**Live:** [electrahub.store](https://electrahub.store) · **API:** [shox17/ElectraHub](https://github.com/shox17/ElectraHub)

---

## Features

- **Storefront:** home page, product catalogue with filters and product pages, shops and shop pages.
- **Shopping:** cart and checkout.
- **Community:** articles with comments, likes and follows.
- **Account:** sign-up and login, "My page" with orders and activity.
- **Real-time:** live chat and notifications over WebSocket.
- **Admin dashboard** (`/_admin`): users, products, orders, community and customer-support management.
- **Three languages:** English, Korean and Russian via `next-i18next`.
- **Responsive:** separate desktop and mobile layouts.

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | Next.js (pages router), React, TypeScript |
| Data | Apollo Client (GraphQL), WebSocket, token refresh |
| UI | MUI, SCSS, Swiper, Chart.js, Three.js (React Three Fiber) |
| i18n | next-i18next (`en`, `kr`, `ru`) |
| Delivery | Docker, docker compose, deploy scripts (`docker-deploy.sh` / `.ps1` / `.cmd`) |

## Getting started

```bash
yarn install
cp .env.example .env.local   # set the API URLs
yarn dev                     # http://localhost:3000
```

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public site URL (Open Graph, absolute links) |
| `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_API_GRAPHQL_URL` | REST and GraphQL endpoints of the API |
| `REACT_APP_API_WS` | WebSocket endpoint for chat and notifications |

Docker setup and deployment are described in [DOCKER.md](DOCKER.md).

## Author

**Shokhrukh (John) Ochilov**, software engineer · [shokh.dev](https://shokh.dev) · [LinkedIn](https://www.linkedin.com/in/shokhrukh-ochilov/)
