// Settings shared by every news (khabar) file. Editors never touch this.
export default {
  layout: "layouts/article.njk",
  eleventyComputed: {
    permalink: (data) => `/khabar/${data.slug || data.page.fileSlug}/`,
  },
};
