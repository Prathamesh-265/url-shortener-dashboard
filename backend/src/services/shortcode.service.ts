import { customAlphabet } from "nanoid";
import { prisma } from "../config/db";

// Unambiguous alphabet (no 0/O, 1/l/I confusion)
const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const generate = customAlphabet(alphabet, 7);

/**
 * Generates a unique short code, retrying on the rare collision.
 */
export async function generateUniqueShortCode(): Promise<string> {
  const MAX_ATTEMPTS = 5;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const code = generate();
    const existing = await prisma.link.findUnique({ where: { shortCode: code } });
    if (!existing) return code;
  }
  throw new Error("Failed to generate a unique short code after several attempts");
}
