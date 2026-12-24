const LOCAL_HOST = /^(?:(?:.+\.)?localhost|127(?:\.\d+){3}|0\.0\.0\.0|\[::1?\])$/;

/**
 * The site's origin, from the build's environment. Canonical links, the sitemap and social previews
 * are built from it, so a production build (one with analytics, or an https address) must not
 * have a local one.
 */
export function siteUrl({ SITE_URL, PLAUSIBLE_DOMAIN }) {
  const address = (SITE_URL || "http://localhost:8080").replace(/\/+$/, "");
  if (!/^https?:\/\//i.test(address) || !URL.canParse(address)) {
    throw new Error(`SITE_URL must be a full http or https address, not "${address}"`);
  }
  const { protocol, hostname } = new URL(address);
  if (LOCAL_HOST.test(hostname) && (PLAUSIBLE_DOMAIN || protocol === "https:")) {
    throw new Error(`SITE_URL is "${address}", a local address, in a production build: set it to the site's public address`);
  }
  return address;
}
