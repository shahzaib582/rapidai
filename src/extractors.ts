import { Page } from "playwright";
import { MetaInfo, PageContent, ContactInfo, SocialLinks, TeamMember } from "./types";

// ─── META ─────────────────────────────────────────────
export async function scrapeMeta(page: Page): Promise<MetaInfo> {
  return page.evaluate(() => {
    const getMeta = (name: string) =>
      document.querySelector(`meta[name="${name}"], meta[property="${name}"]`)
        ?.getAttribute("content") ?? null;

    return {
      title: document.title || null,
      description: getMeta("description"),
      keywords: getMeta("keywords"),
      ogTitle: getMeta("og:title"),
      ogDescription: getMeta("og:description"),
      ogImage: getMeta("og:image"),
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? null,
      robots: getMeta("robots"),
      language: document.documentElement.lang || null,
      favicon:
        (document.querySelector('link[rel="icon"], link[rel="shortcut icon"]') as HTMLLinkElement)
          ?.href ?? null,
    };
  });
}

// ─── PAGE CONTENT ─────────────────────────────────────
export async function scrapePageContent(page: Page, url: string): Promise<PageContent> {
  return page.evaluate((pageUrl) => {
    const text = (el: Element | null) => el?.textContent?.trim() ?? "";

    return {
      url: pageUrl,
      headings: {
        h1: [...document.querySelectorAll("h1")].map(text),
        h2: [...document.querySelectorAll("h2")].map(text),
        h3: [...document.querySelectorAll("h3")].map(text),
      },
      paragraphs: [...document.querySelectorAll("p")]
        .map(text)
        .filter(t => t.length > 20)
        .slice(0, 50),

      links: [...document.querySelectorAll("a[href]")]
        .map(a => ({
          text: a.textContent?.trim() ?? "",
          href: a.getAttribute("href") ?? "",
        }))
        .slice(0, 100),

      images: [...document.querySelectorAll("img")]
        .map(img => ({
          src: img.getAttribute("src") ?? "",
          alt: img.getAttribute("alt") ?? "",
        }))
        .slice(0, 30),

      lists: [...document.querySelectorAll("ul, ol")]
        .map(ul => [...ul.querySelectorAll("li")].map(text))
        .slice(0, 20),

      buttons: [...document.querySelectorAll("button,a")]
        .map(text)
        .filter(Boolean)
        .slice(0, 20),

      navItems: [...document.querySelectorAll("nav a")]
        .map(text)
        .slice(0, 30),
    };
  }, url);
}

// ─── CONTACT ───────────────────────────────────────────
export async function scrapeContact(page: Page): Promise<ContactInfo> {
  const bodyText = await page.evaluate(() => document.body.innerText);

  const emailRegex = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g;
  const phoneRegex = /(?:\+?\d{1,3}[\s\-.]?)?\(?\d{2,4}\)?[\s\-.]?\d{3,4}[\s\-.]?\d{3,4}/g;

  return {
    emails: [...new Set(bodyText.match(emailRegex) || [])],
    phones: [...new Set(bodyText.match(phoneRegex) || [])],
    addresses: [],
  };
}

// ─── SOCIAL ───────────────────────────────────────────
export async function scrapeSocialLinks(page: Page): Promise<SocialLinks> {
  return page.evaluate(() => {
    const platforms: Record<string, string> = {
      twitter: "twitter.com",
      linkedin: "linkedin.com",
      facebook: "facebook.com",
      instagram: "instagram.com",
      youtube: "youtube.com",
      github: "github.com",
    };

    const links = Array.from(
      document.querySelectorAll("a[href]")
    ) as HTMLAnchorElement[];

    const result: Record<string, string> = {};

    for (const [key, domain] of Object.entries(platforms)) {
      const found = links.find((a) =>
        a.href.includes(domain)
      );

      if (found) {
        result[key] = found.href;
      }
    }

    return result;
  });
}

// ─── TEAM ─────────────────────────────────────────────
export async function scrapeTeamMembers(page: Page): Promise<TeamMember[]> {
  return page.evaluate(() => {
    const cards = document.querySelectorAll("[class*='team'], [class*='member']");

    return [...cards].map(card => ({
      name: card.querySelector("h1,h2,h3,strong")?.textContent?.trim() ?? "",
      role: card.querySelector("p,span")?.textContent?.trim() ?? "",
      description: "",
      image: card.querySelector("img")?.getAttribute("src") ?? undefined,
    }));
  });
}

// ─── TECH ──────────────────────────────────────────────
export async function detectTechnologies(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const html = document.documentElement.outerHTML.toLowerCase();

    const techs: [string, string[]][] = [
      ["React", ["react"]],
      ["Next.js", ["next"]],
      ["WordPress", ["wp-content"]],
      ["Shopify", ["shopify"]],
      ["Vue", ["vue"]],
      ["Angular", ["angular"]],
      ["Stripe", ["stripe"]],
    ];

    return techs
      .filter(([_, keys]) => keys.some(k => html.includes(k)))
      .map(([name]) => name);
  });
}

// ─── COMPANY INFO ──────────────────────────────────────
export async function extractCompanyInfo(page: Page) {
  return page.evaluate(() => {
    return {
      name: document.querySelector("title")?.textContent ?? null,
      tagline: null,
      description: document.querySelector("meta[name='description']")?.getAttribute("content") ?? null,
      founded: null,
      location: null,
    };
  });
}