import { UAParser } from "ua-parser-js";
import { prisma } from "../config/db";
import { resolveCountry } from "./geo.service";
import { NotFoundError, AppError } from "../utils/AppError";

interface RedirectContext {
  shortCode: string;
  userAgent: string | undefined;
  ip: string;
  referrer: string | undefined;
}

export async function resolveRedirect(ctx: RedirectContext): Promise<string> {
  const link = await prisma.link.findFirst({
    where: { shortCode: ctx.shortCode, deletedAt: null },
  });

  if (!link) throw new NotFoundError("Short link");
  if (!link.isActive) throw new AppError("This link has been disabled", 410);
  if (link.expiresAt && link.expiresAt.getTime() < Date.now()) {
    throw new AppError("This link has expired", 410);
  }

  // Fire-and-forget click logging so the redirect itself is not delayed by
  // the geo-IP lookup or the DB write. Errors are swallowed intentionally.
  void logClick(link.id, ctx).catch(() => undefined);

  return link.originalUrl;
}

async function logClick(linkId: string, ctx: RedirectContext) {
  const parser = new UAParser(ctx.userAgent);
  const browser = parser.getBrowser().name ?? "Unknown";
  const os = parser.getOS().name ?? "Unknown";
  const device = parser.getDevice().type ?? "desktop";
  const country = await resolveCountry(ctx.ip);

  await prisma.$transaction([
    prisma.click.create({
      data: {
        linkId,
        browser,
        os,
        device,
        country,
        referrer: ctx.referrer || "Direct",
      },
    }),
    prisma.link.update({
      where: { id: linkId },
      data: { clickCount: { increment: 1 } },
    }),
  ]);
}
