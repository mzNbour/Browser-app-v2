import { FavoriteItem } from "../types";

export const DEFAULT_FAVORITES: FavoriteItem[] = [];

export function getFaviconUrl(urlStr: string): string {
  try {
    const url = new URL(urlStr.startsWith("http") ? urlStr : `https://${urlStr}`);
    return `https://www.google.com/s2/favicons?domain=${url.hostname}&sz=32`;
  } catch (e) {
    return "";
  }
}

export function getDomainHostname(urlStr: string): string {
  try {
    const url = new URL(urlStr.startsWith("http") ? urlStr : `https://${urlStr}`);
    return url.hostname.replace(/^www\./, "");
  } catch (e) {
    return urlStr;
  }
}
