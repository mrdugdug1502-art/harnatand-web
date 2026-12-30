import fs from "node:fs";
import path from "node:path";
import { imageSize } from "image-size";

const SITE_URL = "https://harnatand.com";
const HI_MONTHS = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];
const IST_OFFSET_MIN = 330;

function toDate(d) {
  if (d instanceof Date) return d;
  if (d === undefined || d === null || d === "" || d === "now") return new Date();
  return new Date(d);
}
// Shift a Date so its UTC fields read as India time.
function ist(d) {
  return new Date(toDate(d).getTime() + IST_OFFSET_MIN * 60000);
}
const pad = (n) => String(n).padStart(2, "0");

export default function (eleventyConfig) {
  // ---- static files ----
  eleventyConfig.addPassthroughCopy("assets");
  eleventyConfig.addPassthroughCopy("uploads");
  eleventyConfig.addPassthroughCopy("admin");
  eleventyConfig.addPassthroughCopy("robots.txt");
  eleventyConfig.addPassthroughCopy("_redirects");

  // ---- drafts: any page with draft: true is not built at all ----
  eleventyConfig.addPreprocessor("drafts", "*", (data) => {
    if (data.draft === true || data.draft === "true") return false;
  });

  // ---- collections ----
  eleventyConfig.addCollection("khabar", (api) =>
    api.getFilteredByGlob("./content/khabar/*.md").sort((a, b) => b.date - a.date)
  );
  eleventyConfig.addCollection("dukaan", (api) =>
    api
      .getFilteredByGlob("./content/dukaan/*.md")
      .sort((a, b) => (b.data.featured === true) - (a.data.featured === true) || String(a.data.name).localeCompare(String(b.data.name), "hi"))
  );

  // ऑनलाइन सेवा (ID/certificate info) and सरकारी फॉर्म/स्कीम — shown only as cards on /seva/ and /yojana/
  const byOrder = (a, b) => (Number(a.data.order) || 999) - (Number(b.data.order) || 999) || String(a.data.title).localeCompare(String(b.data.title), "hi");
  eleventyConfig.addCollection("seva", (api) => api.getFilteredByGlob("./content/seva/*.md").sort(byOrder));
  eleventyConfig.addCollection("yojana", (api) => api.getFilteredByGlob("./content/yojana/*.md").sort((a, b) => b.date - a.date));

  // ---- filters ----
  eleventyConfig.addFilter("isoIST", (d) => {
    const x = ist(d);
    return `${x.getUTCFullYear()}-${pad(x.getUTCMonth() + 1)}-${pad(x.getUTCDate())}T${pad(x.getUTCHours())}:${pad(x.getUTCMinutes())}:${pad(x.getUTCSeconds())}+05:30`;
  });
  eleventyConfig.addFilter("ymd", (d) => {
    const x = ist(d);
    return `${x.getUTCFullYear()}-${pad(x.getUTCMonth() + 1)}-${pad(x.getUTCDate())}`;
  });
  eleventyConfig.addFilter("hindiDate", (d) => {
    const x = ist(d);
    return `${x.getUTCDate()} ${HI_MONTHS[x.getUTCMonth()]} ${x.getUTCFullYear()}`;
  });
  eleventyConfig.addFilter("abs", (p) => {
    if (!p) return SITE_URL + "/";
    if (/^https?:\/\//.test(p)) return p;
    return SITE_URL + (p.startsWith("/") ? p : "/" + p);
  });
  eleventyConfig.addFilter("urlenc", (s) => encodeURIComponent(String(s ?? "")));
  eleventyConfig.addFilter("jsonld", (obj) =>
    JSON.stringify(obj, null, 2).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026")
  );
  // 10-digit Indian mobile → +91XXXXXXXXXX (landlines/short codes are left as digits)
  eleventyConfig.addFilter("telIN", (v) => {
    const d = String(v ?? "").replace(/\D/g, "");
    if (d.length <= 4) return d;
    return "+91" + d.slice(-10);
  });
  eleventyConfig.addFilter("waIN", (v) => {
    const d = String(v ?? "").replace(/\D/g, "");
    return "91" + d.slice(-10);
  });
  // width/height of a local image such as /uploads/x.jpg (null if missing)
  eleventyConfig.addFilter("imgSize", (p) => {
    try {
      if (!p || /^https?:/.test(p)) return null;
      const file = path.join(process.cwd(), p.replace(/^\//, ""));
      const { width, height } = imageSize(fs.readFileSync(file));
      return { width, height };
    } catch (e) {
      return null;
    }
  });
  eleventyConfig.addFilter("catKey", (name, list) => (list.find((c) => c.name === name) || { key: "other" }).key);
  eleventyConfig.addFilter("catEn", (name, list) => (list.find((c) => c.name === name) || { en: name }).en);
  // categories actually used, in the configured order
  eleventyConfig.addFilter("usedCats", (items, list) => {
    const used = new Set(items.map((i) => i.data.category));
    return list.filter((c) => used.has(c.name));
  });
  eleventyConfig.addFilter("year", (d) => String(ist(d).getUTCFullYear()));
  // 918405015293 → "84050 15293"
  eleventyConfig.addFilter("waDisplay", (v) => {
    const d = String(v ?? "").replace(/\D/g, "").slice(-10);
    return d.slice(0, 5) + " " + d.slice(5);
  });
  // newest date (date or modified) in a collection, for sitemap lastmod of list pages
  eleventyConfig.addFilter("latestDate", (items) => {
    let max = null;
    for (const i of items || []) {
      for (const d of [i.date, i.data.modified]) {
        if (!d) continue;
        const t = toDate(d);
        if (!max || t > max) max = t;
      }
    }
    return max || new Date();
  });
  // "a, b\n c" or list → array of trimmed lines (documents list)
  eleventyConfig.addFilter("lines", (v) => (Array.isArray(v) ? v : String(v ?? "").split(/\n|,/)).map((x) => String(x).trim()).filter(Boolean));
  eleventyConfig.addFilter("limit", (arr, n) => (arr || []).slice(0, n));

  return {
    dir: { input: ".", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["njk", "md"],
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk",
  };
}
