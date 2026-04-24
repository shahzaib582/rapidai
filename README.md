# Playwright Scraper Server

An Express + TypeScript server that scrapes a website's **home page** and **about page** extracting as much structured information as possible.

## What it extracts

| Category | Fields |
|---|---|
| **Meta** | title, description, OG tags, favicon, canonical, robots, language |
| **Company Info** | name, tagline, description, founded year, location |
| **Contact** | emails, phone numbers, addresses |
| **Social Links** | Twitter, LinkedIn, Facebook, Instagram, YouTube, GitHub |
| **Home Page** | h1/h2/h3 headings, paragraphs, links, images, lists, buttons, nav items |
| **About Page** | same as home page (auto-discovered) |
| **Team Members** | name, role, description, image |
| **Technologies** | React, Next.js, Vue, WordPress, Shopify, Tailwind, GA, Stripe, etc. |

## Setup

```bash
npm install
npx playwright install chromium
```

## Run

```bash
# Development (ts-node)
npm run dev

# Production
npm run build && npm start
```

## API

### POST /scrape

```bash
curl -X POST http://localhost:3000/scrape \
  -H "Content-Type: application/json" \
  -d '{ "url": "https://example.com" }'
```

### GET /scrape

```bash
curl "http://localhost:3000/scrape?url=https://example.com"
```

### GET /health

```bash
curl http://localhost:3000/health
```

## Response shape

```json
{
  "scrapedAt": "2024-01-01T00:00:00.000Z",
  "baseUrl": "https://example.com",
  "meta": { "title": "...", "description": "...", "ogImage": "...", ... },
  "companyInfo": { "name": "...", "tagline": "...", "founded": "2015", "location": "..." },
  "contact": { "emails": ["..."], "phones": ["..."], "addresses": ["..."] },
  "socialLinks": { "twitter": "...", "linkedin": "..." },
  "technologies": ["React", "Next.js", "Google Analytics"],
  "teamMembers": [{ "name": "...", "role": "...", "description": "..." }],
  "homePage": {
    "url": "...",
    "headings": { "h1": [...], "h2": [...], "h3": [...] },
    "paragraphs": [...],
    "links": [{ "text": "...", "href": "..." }],
    "images": [{ "src": "...", "alt": "..." }],
    "lists": [[...]],
    "buttons": [...],
    "navItems": [...]
  },
  "aboutPage": { ... },
  "aboutPageUrl": "https://example.com/about"
}
```

## Project structure

```
src/
  index.ts     # Express server & routes
  scraper.ts   # Playwright scraping logic
  types.ts     # TypeScript interfaces
```
