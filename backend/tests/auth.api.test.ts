import request from "supertest";

jest.mock("../src/config/db", () => ({
  prisma: {
    user: { findUnique: jest.fn() },
  },
}));

import { createApp } from "../src/app";
import { prisma } from "../src/config/db";
import bcrypt from "bcryptjs";

const app = createApp();

describe("POST /api/auth/login", () => {
  it("returns 400 for invalid payload", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: "not-an-email" });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it("returns 401 for unknown user", async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "nobody@example.com", password: "wrongpass" });
    expect(res.status).toBe(401);
  });

  it("returns a token for valid credentials", async () => {
    const passwordHash = await bcrypt.hash("correct-password", 4);
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: "u1",
      email: "admin@example.com",
      passwordHash,
      name: "Admin",
    });

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "admin@example.com", password: "correct-password" });

    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeDefined();
  });
});
