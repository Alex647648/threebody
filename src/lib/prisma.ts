import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { createClient } from "@libsql/client";

const globalForPrisma = global as unknown as { prisma: PrismaClient };

console.log("Initializing Prisma Client with LibSql adapter...");
const dbUrl = process.env.DATABASE_URL || "file:./dev.db";
console.log("DATABASE_URL:", dbUrl);

const libsql = createClient({
  url: dbUrl,
});

const adapter = new PrismaLibSql(libsql as any);

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    adapter,
    log: ["query", "error", "warn"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
console.log("Prisma Client initialized.");
