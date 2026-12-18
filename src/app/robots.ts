import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

/**
 * AI search and assistant crawlers, named so it is explicit that they may read the site
 * (some hosts and plugins block them by default). Kagoj wants to be quoted with the right form sizes.
 */
const AI_CRAWLERS = [
  "OAI-SearchBot", // ChatGPT search
  "ChatGPT-User", // ChatGPT fetching a page for a user
  "GPTBot", // OpenAI
  "Claude-SearchBot", // Claude search
  "Claude-User", // Claude fetching a page for a user
  "ClaudeBot", // Anthropic
  "PerplexityBot", // Perplexity search
  "Perplexity-User", // Perplexity fetching a page for a user
  "Google-Extended", // Gemini
  "Applebot-Extended", // Apple Intelligence
  "Bingbot", // Bing and Copilot
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: AI_CRAWLERS, allow: "/" },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
