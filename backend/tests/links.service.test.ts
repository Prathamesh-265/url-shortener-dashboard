jest.mock("../src/config/db", () => ({
  prisma: {
    link: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      aggregate: jest.fn(),
    },
  },
}));

import { prisma } from "../src/config/db";
import * as linksService from "../src/services/links.service";
import { ConflictError, NotFoundError } from "../src/utils/AppError";

describe("links.service", () => {
  describe("createLink", () => {
    it("creates a link with an auto-generated short code when no alias given", async () => {
      (prisma.link.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.link.create as jest.Mock).mockImplementation(({ data }) =>
        Promise.resolve({ id: "1", ...data })
      );

      const link = await linksService.createLink({
        title: "My Link",
        originalUrl: "https://example.com",
      });

      expect(link.isCustomAlias).toBe(false);
      expect(link.shortCode).toBeDefined();
    });

    it("throws ConflictError when custom alias is already taken", async () => {
      (prisma.link.findUnique as jest.Mock).mockResolvedValue({ id: "existing" });

      await expect(
        linksService.createLink({
          title: "My Link",
          originalUrl: "https://example.com",
          customAlias: "taken-alias",
        })
      ).rejects.toThrow(ConflictError);
    });

    it("uses the custom alias as the short code when available", async () => {
      (prisma.link.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.link.create as jest.Mock).mockImplementation(({ data }) =>
        Promise.resolve({ id: "1", ...data })
      );

      const link = await linksService.createLink({
        title: "My Link",
        originalUrl: "https://example.com",
        customAlias: "my-alias",
      });

      expect(link.shortCode).toBe("my-alias");
      expect(link.isCustomAlias).toBe(true);
    });
  });

  describe("getLinkById", () => {
    it("throws NotFoundError when the link does not exist or is soft-deleted", async () => {
      (prisma.link.findFirst as jest.Mock).mockResolvedValue(null);
      await expect(linksService.getLinkById("missing-id")).rejects.toThrow(NotFoundError);
    });

    it("returns the link when found", async () => {
      const mockLink = { id: "1", title: "Test", deletedAt: null };
      (prisma.link.findFirst as jest.Mock).mockResolvedValue(mockLink);
      const link = await linksService.getLinkById("1");
      expect(link).toEqual(mockLink);
    });
  });

  describe("softDeleteLink", () => {
    it("sets deletedAt instead of removing the row", async () => {
      (prisma.link.findFirst as jest.Mock).mockResolvedValue({ id: "1", deletedAt: null });
      (prisma.link.update as jest.Mock).mockImplementation(({ data }) =>
        Promise.resolve({ id: "1", ...data })
      );

      const result = await linksService.softDeleteLink("1");
      expect(result.deletedAt).toBeInstanceOf(Date);
    });
  });
});
