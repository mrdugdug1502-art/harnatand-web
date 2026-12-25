// www.harnatand.com -> harnatand.com (301). Everything else: static site.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "www.harnatand.com") {
      url.hostname = "harnatand.com";
      return Response.redirect(url.toString(), 301);
    }
    return env.ASSETS.fetch(request);
  },
};
