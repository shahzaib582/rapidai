export interface SocialLinks {
  twitter?: string;
  linkedin?: string;
  facebook?: string;
  instagram?: string;
  youtube?: string;
  github?: string;
  [key: string]: string | undefined;
}

export interface ContactInfo {
  emails: string[];
  phones: string[];
  addresses: string[];
}

export interface MetaInfo {
  title: string | null;
  description: string | null;
  keywords: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImage: string | null;
  canonical: string | null;
  robots: string | null;
  language: string | null;
  favicon: string | null;
}

export interface PageContent {
  url: string;
  headings: {
    h1: string[];
    h2: string[];
    h3: string[];
  };
  paragraphs: string[];
  links: Array<{ text: string; href: string }>;
  images: Array<{ src: string; alt: string }>;

  // ALWAYS required (fixes TS2741)
  lists: string[][];

  buttons: string[];
  navItems: string[];
}

export interface TeamMember {
  name: string;
  role: string;
  description: string;
  image?: string;
}

export interface ScrapeResult {
  scrapedAt: string;
  baseUrl: string;

  meta: MetaInfo;
  contact: ContactInfo;
  socialLinks: SocialLinks;

  homePage: PageContent;

  aboutPage: PageContent | null;
  aboutPageUrl: string | null;

  contactPage: PageContent | null;
  contactPageUrl: string | null;

  servicesPage: PageContent | null;
  servicesPageUrl: string | null;

  blogPage: PageContent | null;
  blogPageUrl: string | null;

  teamMembers: TeamMember[];
}

export interface ScrapeRequest {
  url: string;
}

export interface ScrapeError {
  error: string;
  url?: string;
  details?: string;
} 