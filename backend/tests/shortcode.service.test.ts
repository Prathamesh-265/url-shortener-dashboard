import { generateUniqueShortCode } from "../src/services/shortcode.service";

jest.mock("../src/config/db", () => ({
  prisma: {
    link: {
      findUnique: jest.fn(),
    },
  },
}));

import { prisma } from "../src/config/db";

describe("generateUniqueShortCode", () => {
  it("returns a 7-character code when there is no collision", async () => {
    (prisma.link.findUnique as jest.Mock).mockResolvedValue(null);
    const code = await generateUniqueShortCode();
    expect(code).toHaveLength(7);
    expect(prisma.link.findUnique).toHaveBeenCalledTimes(1);
  });

  it("retries on collision until a free code is found", async () => {
    (prisma.link.findUnique as jest.Mock)
      .mockResolvedValueOnce({ id: "existing-1" })
      .mockResolvedValueOnce({ id: "existing-2" })
      .mockResolvedValueOnce(null);

    const code = await generateUniqueShortCode();
    expect(code).toHaveLength(7);
    expect(prisma.link.findUnique).toHaveBeenCalledTimes(3);
  });

  it("throws after exhausting all retry attempts", async () => {
    (prisma.link.findUnique as jest.Mock).mockResolvedValue({ id: "always-taken" });
    await expect(generateUniqueShortCode()).rejects.toThrow(
      "Failed to generate a unique short code after several attempts"
    );
  });
});
