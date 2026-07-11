import { prisma } from "../config/db";
import { getLinkById } from "./links.service";

export async function getLinkAnalytics(linkId: string) {
  const link = await getLinkById(linkId);

  const clicks = await prisma.click.findMany({
    where: { linkId },
    orderBy: { timestamp: "asc" },
  });

  const dailyMap = new Map<string, number>();
  const referrerMap = new Map<string, number>();
  const browserMap = new Map<string, number>();
  const deviceMap = new Map<string, number>();
  const countryMap = new Map<string, number>();

  for (const click of clicks) {
    const day = click.timestamp.toISOString().slice(0, 10);
    dailyMap.set(day, (dailyMap.get(day) ?? 0) + 1);

    const ref = click.referrer || "Direct";
    referrerMap.set(ref, (referrerMap.get(ref) ?? 0) + 1);

    const browser = click.browser || "Unknown";
    browserMap.set(browser, (browserMap.get(browser) ?? 0) + 1);

    const device = click.device || "desktop";
    deviceMap.set(device, (deviceMap.get(device) ?? 0) + 1);

    const country = click.country || "Unknown";
    countryMap.set(country, (countryMap.get(country) ?? 0) + 1);
  }

  const toSortedArray = (map: Map<string, number>) =>
    Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

  return {
    link: {
      id: link.id,
      title: link.title,
      shortCode: link.shortCode,
      originalUrl: link.originalUrl,
    },
    totalClicks: clicks.length,
    dailyClicks: Array.from(dailyMap.entries())
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date)),
    topReferrers: toSortedArray(referrerMap).slice(0, 10),
    browserDistribution: toSortedArray(browserMap),
    deviceDistribution: toSortedArray(deviceMap),
    countryDistribution: toSortedArray(countryMap),
  };
}
