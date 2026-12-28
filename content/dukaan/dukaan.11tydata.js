import fs from "node:fs";
// Settings shared by every shop (dukaan) file. Editors never touch this.
export default {
  layout: "layouts/dukaan.njk",
  eleventyComputed: {
    permalink: (data) => `/dukaan/${data.slug || data.page.fileSlug}/`,
    title: (data) => `${data.name}${data.category ? " — " + data.category : ""}, हरनाटांड़ | फोन नंबर, समय, पता`,
    meta_description: (data) => `${data.description || (data.name + ", " + (data.address || "हरनाटांड़"))} — फोन, WhatsApp, समय और पता। Harnatand Online.`,
    ogimage: (data) => data.photo,
    statusCard: (data) => {
      const slug = data.slug || data.page.fileSlug;
      return fs.existsSync(`uploads/status/${slug}.jpg`) ? `/uploads/status/${slug}.jpg` : null;
    },
    crumbs: (data) => [
      { name: "दुकानें", url: "/dukaan/" },
      { name: data.name },
    ],
  },
};
