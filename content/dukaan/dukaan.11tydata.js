// Settings shared by every shop (dukaan) file. Editors never touch this.
export default {
  layout: "layouts/dukaan.njk",
  eleventyComputed: {
    permalink: (data) => `/dukaan/${data.slug || data.page.fileSlug}/`,
  },
};
