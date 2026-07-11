import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { sendSuccess } from "../utils/apiResponse";
import { env } from "../config/env";
import * as linksService from "../services/links.service";

export const createLinkHandler = asyncHandler(async (req: Request, res: Response) => {
  const { title, originalUrl, customAlias, expiresAt } = req.body;
  const link = await linksService.createLink({
    title,
    originalUrl,
    customAlias: customAlias || undefined,
    expiresAt: expiresAt ?? null,
  });
  sendSuccess(res, { ...link, shortUrl: `${env.baseUrl}/r/${link.shortCode}` }, 201);
});

export const listLinksHandler = asyncHandler(async (req: Request, res: Response) => {
  const { search, page, limit, status } = req.query as unknown as {
    search?: string;
    page: number;
    limit: number;
    status: "all" | "active" | "disabled" | "expired";
  };

  const { items, meta } = await linksService.listLinks({ search, page, limit, status });
  const withShortUrl = items.map((link: (typeof items)[number]) => ({
    ...link,
    shortUrl: `${env.baseUrl}/r/${link.shortCode}`,
  }));
  sendSuccess(res, withShortUrl, 200, meta);
});

export const getLinkHandler = asyncHandler(async (req: Request, res: Response) => {
  const link = await linksService.getLinkById(req.params.id);
  sendSuccess(res, { ...link, shortUrl: `${env.baseUrl}/r/${link.shortCode}` });
});

export const updateLinkHandler = asyncHandler(async (req: Request, res: Response) => {
  const link = await linksService.updateLink(req.params.id, req.body);
  sendSuccess(res, { ...link, shortUrl: `${env.baseUrl}/r/${link.shortCode}` });
});

export const deleteLinkHandler = asyncHandler(async (req: Request, res: Response) => {
  await linksService.softDeleteLink(req.params.id);
  sendSuccess(res, { message: "Link deleted" });
});
