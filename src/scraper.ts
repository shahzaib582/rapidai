import { chromium, Page } from "playwright";
import { PageContent, SocialLinks } from "./types";

/* ─────────────────────────────
   CLEAN TEXT HELPER
───────────────────────────── */
function cleanText(text: string): string {
  return text
    .replace(/\s+/g, " ")
    .replace(/\n/g, " ")
    .trim();
}

/* ─────────────────────────────
   EXTRACT PAGE CONTENT
───────────────────────────── */
async function extractPage(page: Page, url: string): Promise<PageContent> {
  await page.goto(url, {
    waitUntil: "domcontentloaded",
    timeout: 60000,
  });

  return await page.evaluate((pageUrl: string): PageContent => {
    const clean = (t: string | null) =>
      (t || "").replace(/\s+/g, " ").trim();

    const headings = {
      h1: Array.from(document.querySelectorAll("h1")).map((e) =>
        clean(e.textContent)
      ),
      h2: Array.from(document.querySelectorAll("h2")).map((e) =>
        clean(e.textContent)
      ),
      h3: Array.from(document.querySelectorAll("h3")).map((e) =>
        clean(e.textContent)
      ),
    };

    const paragraphs = Array.from(document.querySelectorAll("p"))
      .map((p) => clean(p.textContent))
      .filter((t) => t.length > 20); // remove noise

    const links = Array.from(document.querySelectorAll("a"))
      .map((a) => ({
        text: clean(a.textContent),
        href: (a as HTMLAnchorElement).href || "",
      }))
      .filter((l) => l.href);

    return {
      url: pageUrl,
      headings,
      paragraphs,
      links,
      images: [],
      lists: [],
      buttons: [],
      navItems: [],
    };
  }, url);
}

/* ─────────────────────────────
   FIND IMPORTANT PAGES
───────────────────────────── */
function detectPages(links: { text: string; href: string }[], base: string) {
  const pages = {
    about: null as string | null,
    services: null as string | null,
    contact: null as string | null,
  };

  for (const l of links) {
    const t = l.text.toLowerCase();

    if (!pages.about && t.includes("about")) pages.about = l.href;
    if (!pages.services && t.includes("service")) pages.services = l.href;
    if (!pages.contact && t.includes("contact")) pages.contact = l.href;
  }

  return pages;
}

/* ─────────────────────────────
   SOCIAL LINKS EXTRACTOR
───────────────────────────── */
async function getSocial(page: Page): Promise<SocialLinks> {
  return await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll("a"));
    const social: SocialLinks = {};

    for (const a of links) {
      const href = (a as HTMLAnchorElement).href || "";

      if (href.includes("linkedin.com")) social.linkedin = href;
      if (href.includes("facebook.com")) social.facebook = href;
      if (href.includes("instagram.com")) social.instagram = href;
      if (href.includes("youtube.com")) social.youtube = href;
      if (href.includes("x.com") || href.includes("twitter.com"))
        social.twitter = href;
    }

    return social;
  });
}

/* ─────────────────────────────
   AI INTELLIGENCE BUILDER
───────────────────────────── */
function buildCompanyIntelligence(pages: any) {
  const allText = [
    ...pages.home.paragraphs,
    ...(pages.about?.paragraphs || []),
    ...(pages.services?.paragraphs || []),
  ];

  const combined = allText.join(" ");

  // naive extraction (you can improve later with NLP/LLM)
  const services = Array.from(
    new Set(
      allText
        .filter((t: string) =>
          t.toLowerCase().includes("service") ||
          t.toLowerCase().includes("logistics") ||
          t.toLowerCase().includes("transport") ||
          t.toLowerCase().includes("delivery")
        )
    )
  );

  return {
    overview: combined.slice(0, 2000),
    services,
    capabilities: [],
    industries: [],
    keywords: [],
  };
}

/* ─────────────────────────────
   MAIN SCRAPER
───────────────────────────── */
export async function scrapeWebsite(url: string) {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  const visited = new Set<string>();

  try {
    // HOME
    await page.goto(url, { waitUntil: "domcontentloaded" });

    const home = await extractPage(page, url);
    visited.add(url);

    const pagesDetected = detectPages(home.links, url);

    const scrapeIfExists = async (u: string | null) => {
      if (!u || visited.has(u)) return null;
      visited.add(u);
      try {
        return await extractPage(page, u);
      } catch {
        return null;
      }
    };

    const about = await scrapeIfExists(pagesDetected.about);
    const services = await scrapeIfExists(pagesDetected.services);

    const socialLinks = await getSocial(page);

    const intelligence = buildCompanyIntelligence({
      home,
      about,
      services,
    });

    return {
      scrapedAt: new Date().toISOString(),
      baseUrl: url,

      socialLinks,

      pages: {
        home,
        about,
        services,
      },

      companyIntelligence: intelligence,
    };
  } finally {
    await browser.close();
  }
}