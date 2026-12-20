import { onRequestGet as statusGet, onRequestPost as statusPost } from "./functions/api/status.js";
import { onRequestPost as generateNewsPost } from "./functions/api/generate-news.js";
import { onRequestPost as searchImagePost } from "./functions/api/search-image.js";
import { onRequestPost as generateImagePost } from "./functions/api/generate-image.js";
import { onRequestPost as siteHealthPost } from "./functions/api/site-health.js";
import { onRequestPost as siteAnalyticsPost } from "./functions/api/site-analytics.js";
import { onRequestPost as siteAssistantPost } from "./functions/api/site-assistant.js";
import { onRequestPost as publicAssistantPost, onRequestOptions as publicAssistantOptions } from "./functions/api/public-assistant.js";
const apiRoutes={"/api/status":{GET:statusGet,POST:statusPost},"/api/generate-news":{POST:generateNewsPost},"/api/search-image":{POST:searchImagePost},"/api/generate-image":{POST:generateImagePost},"/api/site-health":{POST:siteHealthPost},"/api/site-analytics":{POST:siteAnalyticsPost},"/api/site-assistant":{POST:siteAssistantPost},"/api/public-assistant":{POST:publicAssistantPost,OPTIONS:publicAssistantOptions}};
const PRIVATE_ADMIN_PATH="/creator-ssv-8f4c2d91a7e63b50c9d2f18a6b73e405";
function secure(response,pathname){const headers=new Headers(response.headers);headers.set("X-Content-Type-Options","nosniff");headers.set("X-Frame-Options","DENY");headers.set("Referrer-Policy","strict-origin-when-cross-origin");headers.set("Permissions-Policy","camera=(), microphone=(), geolocation=()");if(pathname==="/admin.html")headers.set("X-Robots-Tag","noindex, nofollow");return new Response(response.body,{status:response.status,statusText:response.statusText,headers});}
async function addPublicAssistant(response,pathname){
  const type=response.headers.get("Content-Type")||"";
  if(!type.includes("text/html")||pathname==="/admin.html")return response;
  let html=await response.text();
  if(!html.includes("space-assistant.css")&&html.includes("</head>"))html=html.replace("</head>",'<link rel="stylesheet" href="/space-assistant.css"></head>');
  if(!html.includes("space-assistant.js")&&html.includes("</body>"))html=html.replace("</body>",'<script defer src="/space-assistant.js"></script></body>');
  const headers=new Headers(response.headers);headers.delete("Content-Length");
  return new Response(html,{status:response.status,statusText:response.statusText,headers});
}
export default{async fetch(request,env,ctx){const url=new URL(request.url);if(url.pathname==="/admin.html")return secure(await env.ASSETS.fetch(request),url.pathname);if(url.pathname===PRIVATE_ADMIN_PATH){const privateUrl=new URL(request.url);privateUrl.pathname="/admin.html";const privateRequest=new Request(privateUrl.toString(),request);return secure(await env.ASSETS.fetch(privateRequest),"/admin.html");}if(url.pathname.startsWith("/api/")){const route=apiRoutes[url.pathname];if(!route)return secure(new Response("Not Found",{status:404}),url.pathname);const handler=route[request.method];if(!handler)return secure(new Response("Method Not Allowed",{status:405,headers:{Allow:Object.keys(route).join(", ")}}),url.pathname);try{return secure(await handler({request,env,waitUntil:p=>ctx.waitUntil(p)}),url.pathname);}catch{return secure(Response.json({error:"Internal server error"},{status:500}),url.pathname);}}return secure(await addPublicAssistant(await env.ASSETS.fetch(request),url.pathname),url.pathname);}};
