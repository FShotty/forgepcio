import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { randomUUID } from "crypto";

const adapter = new PrismaBetterSqlite3({ url: "file:./dev.db" });
const db = new PrismaClient({ adapter });

async function main() {
  // Clean existing seed data
  await db.threadVote.deleteMany();
  await db.buildRating.deleteMany();
  await db.communityPost.deleteMany();
  await db.completedBuild.deleteMany();

  // ── Completed Builds ──
  const builds = [
    {
      title: "The Stealth — All Black Mini ITX",
      description:
        "Went full stealth mode with this one. Meshroom S case, all black cabling, RTX 4070 Ti Super and a Ryzen 7 7800X3D. Temps stay under 72°C even during long Cyberpunk sessions. Took about 6 hours to build because cable management in ITX is brutal, but worth every minute.",
      authorName: "DarkByte",
      imagesJson: JSON.stringify([
        "https://images.unsplash.com/photo-1587202372775-e229f172b9d8?w=600&h=400&fit=crop",
        "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=600&h=400&fit=crop",
      ]),
    },
    {
      title: "Budget Beast — $800 Gaming Rig",
      description:
        "Proof you don't need $2000 to game at 1080p 144Hz. Ryzen 5 5600 + RX 7600 combo. Runs Fortnite at 200+ FPS, Warzone at 100+. Used the stock cooler and a $50 case from Amazon. Total came to $780 after tax. My first build ever and I'm hooked.",
      authorName: "FirstTimerAlex",
      imagesJson: JSON.stringify([
        "https://images.unsplash.com/photo-1624705002806-5d72df19c3ad?w=600&h=400&fit=crop",
      ]),
    },
    {
      title: "White & RGB Dream Build",
      description:
        "Full white aesthetic build with Corsair 5000D Airflow, 10 QL120 fans, RTX 5080 FE, i7-14700K. Everything is white including custom cables and white RAM. The reflection off the tempered glass looks insane at night. Running 1440p ultra on everything.",
      authorName: "SnowKnight",
      imagesJson: JSON.stringify([
        "https://images.unsplash.com/photo-1600348712270-3d0d3b12785a?w=600&h=400&fit=crop",
        "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=600&h=400&fit=crop",
        "https://images.unsplash.com/photo-1555680202-c86f0e12f086?w=600&h=400&fit=crop",
      ]),
    },
    {
      title: "Workstation / Gaming Hybrid — Ryzen 9 + 4090",
      description:
        "Needed something that handles Blender renders and After Effects exports during the day, then can crush games at night. Ryzen 9 7950X, RTX 4090, 64GB DDR5, 4TB NVMe. Overkill? Maybe. But render times went from 45 min to 8 min.",
      authorName: "CreatorMike",
      imagesJson: JSON.stringify([
        "https://images.unsplash.com/photo-1547394765-185e1e68f34e?w=600&h=400&fit=crop",
        "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600&h=400&fit=crop",
      ]),
    },
    {
      title: "The Living Room PC — Couch Gaming Setup",
      description:
        "Built a console-killer HTPC for the living room TV. NZXT H1 V2 case, RTX 4070, Ryzen 5 7600. Paired with a wireless controller and it's basically a PS5 Pro that runs Game Pass. Wife approved the form factor since it looks like a speaker.",
      authorName: "CouchGamer42",
      imagesJson: JSON.stringify([
        "https://images.unsplash.com/photo-1598550476439-6847785fcea6?w=600&h=400&fit=crop",
      ]),
    },
    {
      title: "Pink & Purple Vaporwave Build",
      description:
        "Went all-in on the vaporwave aesthetic. Phanteks Eclipse G360A with custom purple vinyl wrap, pink Lian Li Strimer Plus cables, and a custom UV-reactive coolant loop. i5-14600K + RTX 4070 Super. It looks like a neon sign on my desk.",
      authorName: "RetroWaveRina",
      imagesJson: JSON.stringify([
        "https://images.unsplash.com/photo-1563297007-0686b7003af7?w=600&h=400&fit=crop",
        "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&h=400&fit=crop",
      ]),
    },
    {
      title: "Silent Workstation — 0 dB Under Load",
      description:
        "Built this for audio production and video editing. Fractal Design Define 7, Noctua NH-D15, all Noctua fans, RTX 4060 Ti (fanless mod), Ryzen 7 7700X undervolted. At idle it's literally silent — 0 dB. Under full Premiere Pro export it barely whispers. Game changer for recording studio work.",
      authorName: "AudioPhil",
      imagesJson: JSON.stringify([
        "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&h=400&fit=crop",
      ]),
    },
    {
      title: "RTX 5090 Flagship Build — No Compromises",
      description:
        "The build I've been saving 2 years for. i9-14900KS, RTX 5090 FE, 128GB DDR5-6000, Samsung 990 Pro 4TB, Corsair HX1500i PSU, Hyte Y70 case. 4K 120Hz on everything. Cyberpunk with path tracing ultra at 90+ FPS. Cost about $5200 total but I'm keeping this for 5+ years.",
      authorName: "EndgameBuild",
      imagesJson: JSON.stringify([
        "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=600&h=400&fit=crop",
        "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=600&h=400&fit=crop",
        "https://images.unsplash.com/photo-1587202372775-e229f172b9d8?w=600&h=400&fit=crop",
      ]),
    },
  ];

  const createdBuilds = [];
  for (const b of builds) {
    const created = await db.completedBuild.create({ data: b });
    createdBuilds.push(created);
  }
  console.log(`Seeded ${builds.length} completed builds.`);

  // ── Fake Ratings for Completed Builds ──
  const ratingData: [number, number[]][] = [
    [0, [5, 4, 5, 5, 4, 5, 3]],   // Stealth: avg ~4.4
    [1, [4, 5, 4, 3]],             // Budget Beast: avg ~4.0
    [2, [5, 5, 5, 4, 5, 5, 4, 5]], // White RGB: avg ~4.75
    [3, [5, 5, 4, 5, 5]],          // Workstation: avg ~4.8
    [4, [4, 3, 4, 5]],             // Living Room: avg ~4.0
    [5, [5, 4, 5, 5, 4]],          // Vaporwave: avg ~4.6
    [6, [5, 5, 4]],                // Silent: avg ~4.67
    [7, [5, 5, 5, 5, 4, 5, 5, 5, 4, 5]], // RTX 5090: avg ~4.8
  ];

  for (const [idx, scores] of ratingData) {
    const buildId = createdBuilds[idx].id;
    for (let i = 0; i < scores.length; i++) {
      await db.buildRating.create({
        data: {
          buildId,
          score: scores[i],
          voterIp: `192.168.1.${10 + i}`,
        },
      });
    }
  }
  console.log("Seeded fake ratings.");

  // ── Community Threads ──
  const thread1Id = randomUUID();
  await db.communityPost.create({
    data: {
      id: thread1Id,
      threadRootId: thread1Id,
      title: "Best GPU for 1440p gaming under $500?",
      body: "I'm trying to decide between the RX 7800 XT and the RTX 4060 Ti 16GB. I play mostly Warzone and Fortnite at 1440p. The AMD card has more VRAM but I've heard DLSS is better than FSR. Anyone have experience with both? Budget is hard capped at $500.",
      authorName: "Gamer_Jake",
    },
  });
  const reply1a = await db.communityPost.create({
    data: {
      threadRootId: thread1Id,
      parentId: thread1Id,
      body: "RX 7800 XT easily. 16GB VRAM is going to matter more and more as games get bigger. I have one and Warzone runs at 120+ FPS at 1440p high. FSR 3 has gotten a lot better too.",
      authorName: "AMDFanboy_99",
    },
  });
  const reply1b = await db.communityPost.create({
    data: {
      threadRootId: thread1Id,
      parentId: thread1Id,
      body: "I went with the 4060 Ti 16GB specifically for DLSS 3 frame gen. In Cyberpunk it literally doubles my FPS. For competitive shooters like Warzone, either card is great. But if you do any ray tracing, NVIDIA wins.",
      authorName: "NvidiaEnjoyer",
    },
  });

  const thread2Id = randomUUID();
  await db.communityPost.create({
    data: {
      id: thread2Id,
      threadRootId: thread2Id,
      title: "Is DDR5 worth it in 2026 or should I stick with DDR4?",
      body: "Building a new rig and I'm torn. DDR5 prices have gotten crazy with the shortage. Is DDR4 still fine for gaming or am I leaving performance on the table? Would be pairing with either a Ryzen 7 5800X3D (DDR4) or Ryzen 7 7800X3D (DDR5).",
      authorName: "BuilderBen",
    },
  });
  const reply2a = await db.communityPost.create({
    data: {
      threadRootId: thread2Id,
      parentId: thread2Id,
      body: "For purely gaming, the 5800X3D with DDR4 is still insanely competitive. The 3D V-Cache makes up for the memory bandwidth difference. You'd save hundreds on RAM alone.",
      authorName: "TechGuru_Sam",
    },
  });
  const reply2b = await db.communityPost.create({
    data: {
      threadRootId: thread2Id,
      parentId: thread2Id,
      body: "DDR5 is the future though. If you plan to keep this build for 3+ years, go DDR5 now so you have an upgrade path. DDR4 is a dead end platform-wise.",
      authorName: "FutureProofer",
    },
  });
  await db.communityPost.create({
    data: {
      threadRootId: thread2Id,
      parentId: thread2Id,
      body: "I just built with DDR5 and honestly the prices hurt. $400 for 32GB 5600MHz. But the system feels snappy and I won't need to upgrade RAM for a long time.",
      authorName: "JustBuiltIt",
    },
  });

  const thread3Id = randomUUID();
  await db.communityPost.create({
    data: {
      id: thread3Id,
      threadRootId: thread3Id,
      title: "First build ever — any tips?",
      body: "I've been gaming on a laptop for years and finally saved up $1200 for a desktop build. I'm nervous about breaking something during assembly. What are some tips you wish you knew before your first build? Also should I buy everything at once or wait for sales?",
      authorName: "NervousNewbie",
    },
  });
  const reply3a = await db.communityPost.create({
    data: {
      threadRootId: thread3Id,
      parentId: thread3Id,
      body: "Don't forget to flip the PSU switch on the back before panicking that it won't turn on. We've ALL done it lol. Also, install your CPU cooler before putting the motherboard in the case. Trust me.",
      authorName: "VeteranBuilder",
    },
  });
  const reply3b = await db.communityPost.create({
    data: {
      threadRootId: thread3Id,
      parentId: thread3Id,
      body: "Buy everything at once so your return windows overlap. If something is DOA you want to be able to test and return within the window. Also, watch a full build guide video (LTT or JayzTwoCents) start to finish before you start.",
      authorName: "WiseOwl_PC",
    },
  });

  const thread4Id = randomUUID();
  await db.communityPost.create({
    data: {
      id: thread4Id,
      threadRootId: thread4Id,
      title: "My RTX 5090 build — sharing the experience",
      body: "Just finished my RTX 5090 build. Paired with an i9-14900K, 64GB DDR5-6000, and a 1200W PSU. This thing is an absolute monster. Getting 120+ FPS in Cyberpunk 2077 at 4K with full ray tracing. The card runs hot though — hitting 85°C under load. Had to repaste with Thermal Grizzly and now it stays at 78°C. Total cost was around $4800.",
      authorName: "HighEndHarry",
    },
  });
  const reply4a = await db.communityPost.create({
    data: {
      threadRootId: thread4Id,
      parentId: thread4Id,
      body: "Jealous! How's the noise? I heard the 5090 FE cooler sounds like a jet engine under full load.",
      authorName: "QuietPC_Fan",
    },
  });

  console.log("Seeded 4 threads with replies.");

  // ── Fake Votes on Threads & Replies ──
  const voteData: { postId: string; votes: number[] }[] = [
    { postId: thread1Id, votes: [1, 1, 1, 1, 1, -1, 1] },          // +5
    { postId: reply1a.id, votes: [1, 1, 1, 1, 1, 1, 1, 1] },       // +8
    { postId: reply1b.id, votes: [1, 1, 1, -1, 1] },               // +3
    { postId: thread2Id, votes: [1, 1, 1, 1, 1, 1, 1, 1, 1, -1] }, // +8
    { postId: reply2a.id, votes: [1, 1, 1, 1, 1, 1] },             // +6
    { postId: reply2b.id, votes: [1, 1, -1, -1, 1] },              // +1
    { postId: thread3Id, votes: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1] }, // +12
    { postId: reply3a.id, votes: [1, 1, 1, 1, 1, 1, 1, 1, 1] },    // +9
    { postId: reply3b.id, votes: [1, 1, 1, 1, 1, 1, 1] },          // +7
    { postId: thread4Id, votes: [1, 1, 1, -1, 1, 1] },             // +4
    { postId: reply4a.id, votes: [1, 1, 1] },                       // +3
  ];

  for (const { postId, votes } of voteData) {
    for (let i = 0; i < votes.length; i++) {
      await db.threadVote.create({
        data: {
          postId,
          value: votes[i],
          voterKey: `i:10.0.${Math.floor(i / 255)}.${(i % 255) + 1}`,
        },
      });
    }
  }
  console.log("Seeded fake votes.");

  console.log("Done!");
}

main()
  .catch(console.error)
  .finally(() => db.$disconnect());
