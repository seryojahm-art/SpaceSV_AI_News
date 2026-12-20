const UPSTREAM = "https://spacesvai.seryojahm.workers.dev";
const PRIVATE_ADMIN_PATH = "/creator-ssv-8f4c2d91a7e63b50c9d2f18a6b73e405";

function secure(response, pathname) {
  const headers = new Headers(response.headers);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (pathname === "/admin.html") headers.set("X-Robots-Tag", "noindex, nofollow");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

async function addPublicAssistant(response, pathname) {
  const type = response.headers.get("Content-Type") || "";
  if (!type.includes("text/html") || pathname === "/admin.html") return response;

  let html = await response.text();
  if (!html.includes("space-assistant.css") && html.includes("</head>")) {
    html = html.replace("</head>", '<link rel="stylesheet" href="/space-assistant.css"></head>');
  }
  if (!html.includes("space-assistant.js") && html.includes("</body>")) {
    html = html.replace("</body>", '<script defer src="/space-assistant.js"></script></body>');
  }
  if (!html.includes("data-cf-beacon") && html.includes("</head>")) {
    html = html.replace(
      "</head>",
      '<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon=\'{"token":"b372baf432dd4ee4b743d0318cc7b610"}\'></script></head>'
    );
  }

  const headers = new Headers(response.headers);
  headers.delete("Content-Length");
  return new Response(html, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/api/")) {
      const upstreamUrl = new URL(url.pathname + url.search, UPSTREAM);
      const upstreamRequest = new Request(upstreamUrl.toString(), request);
      return secure(await fetch(upstreamRequest), url.pathname);
    }

    if (url.pathname === PRIVATE_ADMIN_PATH) {
      const adminUrl = new URL("/admin.html", request.url);
      const adminRequest = new Request(adminUrl.toString(), request);
      return secure(await env.ASSETS.fetch(adminRequest), "/admin.html");
    }

    if (url.pathname === "/admin.html") {
      return secure(await env.ASSETS.fetch(request), url.pathname);
    }

    const assetResponse = await env.ASSETS.fetch(request);
    return secure(await addPublicAssistant(assetResponse, url.pathname), url.pathname);
  }
};
