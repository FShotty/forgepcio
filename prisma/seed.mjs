import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});
const prisma = new PrismaClient({ adapter });

const parts = [
  {
    id: "cpu-ryzen-5500",
    type: "cpu",
    name: "Ryzen 5 5500",
    brand: "AMD",
    price: 89,
    specsJson: JSON.stringify({
      socket: "AM4",
      integratedGraphics: false,
      tdpWatts: 65,
    }),
  },
  {
    id: "gpu-rx-6600",
    type: "gpu",
    name: "Radeon RX 6600 8GB",
    brand: "AMD",
    price: 189,
    specsJson: JSON.stringify({
      vramGb: 8,
      lengthMm: 282,
      recommendedPsuWatts: 450,
    }),
  },
  {
    id: "mb-am4-b550m",
    type: "motherboard",
    name: "B550M WiFi",
    brand: "MSI",
    price: 99,
    specsJson: JSON.stringify({
      socket: "AM4",
      formFactor: "mATX",
      ramType: "DDR4",
    }),
  },
];

async function main() {
  await Promise.all(
    parts.map((part) =>
      prisma.part.upsert({
        where: { id: part.id },
        create: part,
        update: part,
      }),
    ),
  );

  const threadId = "seed-community-thread-1";
  await prisma.communityPost.upsert({
    where: { id: threadId },
    create: {
      id: threadId,
      parentId: null,
      threadRootId: threadId,
      title: "Budget 1080p gaming — share your ideas",
      body: "Post your build ideas or ask questions. Replies are threaded below.",
      authorName: "Forge PCs",
    },
    update: {
      title: "Budget 1080p gaming — share your ideas",
      body: "Post your build ideas or ask questions. Replies are threaded below.",
    },
  });

  const existingReply = await prisma.communityPost.findFirst({
    where: { parentId: threadId, authorName: "Mod" },
  });
  if (!existingReply) {
    await prisma.communityPost.create({
      data: {
        parentId: threadId,
        threadRootId: threadId,
        body: "I would prioritize GPU for 1080p high refresh, then CPU and fast NVMe for load times.",
        authorName: "Mod",
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
