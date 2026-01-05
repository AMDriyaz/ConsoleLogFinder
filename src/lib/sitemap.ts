import { parseStringPromise } from 'xml2js';
import { z } from 'zod';

const UrlSchema = z.string().url();

export async function fetchSitemap(domain: string): Promise<string[]> {
    let rootUrl = domain;
    if (!rootUrl.startsWith('http')) {
        rootUrl = `https://${rootUrl}`;
    }

    // Normalize to root
    try {
        const parsed = new URL(rootUrl);
        rootUrl = `${parsed.protocol}//${parsed.host}`;
    } catch (e) {
        throw new Error('Invalid URL');
    }

    const urls = new Set<string>();

    // Try standard sitemap.xml
    let sitemapUrl = `${rootUrl}/sitemap.xml`;
    let sitemapContent = await fetchContent(sitemapUrl);

    if (!sitemapContent) {
        // Try robots.txt
        const robotsUrl = `${rootUrl}/robots.txt`;
        const robotsContent = await fetchContent(robotsUrl);
        if (robotsContent) {
            const match = robotsContent.match(/Sitemap:\s*(https?:\/\/[^\s]+)/i);
            if (match) {
                sitemapUrl = match[1];
                sitemapContent = await fetchContent(sitemapUrl);
            }
        }
    }

    if (sitemapContent) {
        await parseSitemap(sitemapContent, urls);
    } else {
        // If no sitemap found, at least add the root URL
        urls.add(rootUrl);
    }

    return Array.from(urls).slice(0, 500);
}

async function fetchContent(url: string): Promise<string | null> {
    try {
        const res = await fetch(url, { method: 'GET' }); // fetch follows redirects by default
        if (!res.ok) return null;
        const text = await res.text();
        // Basic check if it looks like XML or text
        if (text.trim().length === 0) return null;
        return text;
    } catch (e) {
        return null;
    }
}

async function parseSitemap(xml: string, urls: Set<string>) {
    try {
        const result = await parseStringPromise(xml);

        // Handle Sitemap Index
        if (result.sitemapindex && result.sitemapindex.sitemap) {
            for (const entry of result.sitemapindex.sitemap) {
                if (entry.loc && entry.loc[0]) {
                    const subSitemapUrl = entry.loc[0];
                    const subContent = await fetchContent(subSitemapUrl);
                    if (subContent) {
                        await parseSitemap(subContent, urls);
                    }
                }
            }
        }

        // Handle Urlset
        if (result.urlset && result.urlset.url) {
            for (const entry of result.urlset.url) {
                if (entry.loc && entry.loc[0]) {
                    const loc = entry.loc[0];
                    // Validate URL
                    const validation = UrlSchema.safeParse(loc);
                    if (validation.success) {
                        // Filter non-HTML (basic extension check)
                        if (!loc.match(/\.(jpg|jpeg|png|gif|css|js|json|xml|pdf)$/i)) {
                            urls.add(loc);
                        }
                    }
                }
            }
        }
    } catch (e) {
        console.error('Error parsing sitemap XML', e);
    }
}
