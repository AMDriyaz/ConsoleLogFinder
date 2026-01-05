import * as cheerio from 'cheerio';

export async function crawlLinks(startUrl: string, maxPages: number = 50): Promise<string[]> {
    const visited = new Set<string>();
    const queue: string[] = [startUrl];
    const foundUrls = new Set<string>();

    // Normalize start URL to get domain
    let domain = '';
    try {
        const u = new URL(startUrl);
        domain = u.hostname;
    } catch (e) {
        return [];
    }

    foundUrls.add(startUrl);

    while (queue.length > 0 && foundUrls.size < maxPages) {
        const url = queue.shift();
        if (!url || visited.has(url)) continue;

        visited.add(url);

        try {
            console.log(`Crawling ${url}`);
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

            const res = await fetch(url, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (compatible; ConsoleErrorMonitor/1.0; +http://example.com)'
                },
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!res.ok) continue;

            const contentType = res.headers.get('content-type');
            if (!contentType || !contentType.includes('text/html')) continue;

            const html = await res.text();
            const $ = cheerio.load(html);

            $('a').each((_, element) => {
                const href = $(element).attr('href');
                if (href) {
                    try {
                        const absoluteUrl = new URL(href, url).href;

                        // Only internal links
                        if (new URL(absoluteUrl).hostname === domain) {
                            // Filter out non-html extensions
                            if (!absoluteUrl.match(/\.(jpg|jpeg|png|gif|css|js|json|xml|pdf|zip|svg|ico|woff|woff2|ttf|eot)$/i)) {
                                // Remove hash and query params for deduplication (optional, keeping query might be needed)
                                // For now, let's keep query but remove hash
                                const cleanUrl = absoluteUrl.split('#')[0];

                                if (!foundUrls.has(cleanUrl)) {
                                    foundUrls.add(cleanUrl);
                                    if (foundUrls.size < maxPages) {
                                        queue.push(cleanUrl);
                                    }
                                }
                            }
                        }
                    } catch (e) {
                        // Ignore invalid URLs
                    }
                }
            });

        } catch (e) {
            console.error(`Failed to crawl ${url}`, e);
        }
    }

    return Array.from(foundUrls);
}
