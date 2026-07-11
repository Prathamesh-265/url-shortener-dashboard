import { prisma } from "../config/db";
import { generateUniqueShortCode } from "./shortcode.service";
import { ConflictError, NotFoundError } from "../utils/AppError";

interface CreateLinkInput {
  title: string;
  originalUrl: string;
  customAlias?: string;
  expiresAt?: Date | null;
}

interface UpdateLinkInput {
  title?: string;
  originalUrl?: string;
  expiresAt?: Date | null;
  isActive?: boolean;
}

interface ListParams {
  search?: string;
  page: number;
  limit: number;
  status: "all" | "active" | "disabled" | "expired";
}

function isExpired(expiresAt: Date | null): boolean {
  return !!expiresAt && expiresAt.getTime() < Date.now();
}

export async function createLink(input: CreateLinkInput) {
  let shortCode: string;
  let isCustomAlias = false;

  if (input.customAlias) {
    const existing = await prisma.link.findUnique({
      where: { shortCode: input.customAlias },
    });
    if (existing) {
      throw new ConflictError(`Alias "${input.customAlias}" is already taken`);
    }
    shortCode = input.customAlias;
    isCustomAlias = true;
  } else {
    shortCode = await generateUniqueShortCode();
  }

  const link = await prisma.link.create({
    data: {
      title: input.title,
      originalUrl: input.originalUrl,
      shortCode,
      isCustomAlias,
      expiresAt: input.expiresAt ?? null,
    },
  });

  return link;
}

export async function listLinks(params: ListParams) {
  const { search, page, limit, status } = params;

  const where: Record<string, unknown> = { deletedAt: null };

  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { originalUrl: { contains: search, mode: "insensitive" } },
    ];
  }

  if (status === "active") {
    where.isActive = true;
    where.AND = [{ OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] }];
  } else if (status === "disabled") {
    where.isActive = false;
  } else if (status === "expired") {
    where.expiresAt = { lt: new Date() };
  }

  const [items, total] = await Promise.all([
    prisma.link.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.link.count({ where }),
  ]);

  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getLinkById(id: string) {
  const link = await prisma.link.findFirst({ where: { id, deletedAt: null } });
  if (!link) throw new NotFoundError("Link");
  return link;
}

export async function updateLink(id: string, input: UpdateLinkInput) {
  await getLinkById(id);
  return prisma.link.update({
    where: { id },
    data: {
      ...(input.title !== undefined && { title: input.title }),
      ...(input.originalUrl !== undefined && { originalUrl: input.originalUrl }),
      ...(input.expiresAt !== undefined && { expiresAt: input.expiresAt }),
      ...(input.isActive !== undefined && { isActive: input.isActive }),
    },
  });
}

export async function softDeleteLink(id: string) {
  await getLinkById(id);
  return prisma.link.update({ where: { id }, data: { deletedAt: new Date() } });
}

export async function getDashboardStats() {
  const [total, active, expired] = await Promise.all([
    prisma.link.count({ where: { deletedAt: null } }),
    prisma.link.count({
      where: {
        deletedAt: null,
        isActive: true,
        OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      },
    }),
    prisma.link.count({ where: { deletedAt: null, expiresAt: { lt: new Date() } } }),
  ]);

  const totalClicksResult = await prisma.link.aggregate({
    where: { deletedAt: null },
    _sum: { clickCount: true },
  });

  return {
    totalLinks: total,
    totalClicks: totalClicksResult._sum.clickCount ?? 0,
    activeLinks: active,
    expiredLinks: expired,
  };
}

export { isExpired };
