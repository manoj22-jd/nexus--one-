import re
import urllib.parse
import urllib.request


def search_web(query: str, limit: int = 5) -> list[dict]:
    """Search DuckDuckGo HTML and return real URLs."""
    url = "https://html.duckduckgo.com/html/?q=" + urllib.parse.quote(query)
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
            "(KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
            "Accept-Language": "en-US,en;q=0.9",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            html = resp.read().decode("utf-8", "replace")
    except Exception as e:
        print(f"[WEB] Search failed: {e}")
        return []

    results = []
    pattern = re.compile(
        r'<a rel="nofollow" class="result__a" href="([^"]+)"[^>]*>(.*?)</a>',
        re.DOTALL,
    )
    for match in pattern.finditer(html):
        raw_url = match.group(1)
        title = re.sub(r"<[^>]+>", "", match.group(2)).strip()

        if "uddg=" in raw_url:
            try:
                decoded = urllib.parse.unquote(raw_url.split("uddg=")[1].split("&")[0])
            except Exception:
                decoded = raw_url
        else:
            decoded = raw_url

        if decoded.startswith("http") and len(results) < limit:
            results.append({"title": title or decoded, "url": decoded})
        if len(results) >= limit:
            break

    return results