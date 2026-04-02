/**
 * Fetch Amazon listing text via r.jina.ai and pick a large main image URL.
 * Run: node scripts/fetch-amazon-images.mjs
 */
const asinByPartId = {
  "cpu-ryzen-5500": "B09VCJ171S",
  "cpu-ryzen-5600": "B09VCHR1VH",
  "cpu-ryzen-5700x": "B0BXT2715G",
  "cpu-ryzen-5600g": "B092L9GF5N",
  "cpu-i3-12100f": "B09NPHJZ8C",
  "cpu-i5-12400f": "B09NPJRDGD",
  "cpu-i5-12600kf": "B09BNY9W8M",

  "gpu-rx-6600": "B099Y4SYTK",
  "gpu-rx-7600": "B0DR25XD68",
  "gpu-rx-7800-xt": "B0CFP9LTMG",
  "gpu-rtx-4060": "B0C7W8GZMJ",
  "gpu-rtx-4060-ti": "B0C5BQ1HM6",
  "gpu-rtx-4070": "B0BZTF7LFK",
  "gpu-arc-a580": "B0CHN5KQS8",

  "mb-gigabyte-a520m-elite": "B08F76J3ZF",
  "mb-msi-b550m-vc-wifi": "B0BDCZRBD6",
  "mb-msi-b550-tomahawk": "B089CWDHFZ",
  "mb-asrock-b660m-rs": "B09NZLRBNP",
  "mb-msi-b760m-wifi-ddr4": "B0BPB484K5",

  "ram-ddr4-16": "B0143UM4QC",
  "ram-ddr4-32": "B0171GQR0O",

  "storage-wd-sn770-500": "B09QVPCJN2",
  "storage-crucial-p3-1tb": "B0BYWB6237",
  "storage-samsung-990-2tb": "B0BHJJ9Y77",

  "psu-evga-550-bq": "B084RGH8W4",
  "psu-corsair-rm650e": "B0DPR6YG4V",
  "psu-corsair-rm750e": "B0BVL2CTX4",
  "psu-seasonic-focus-gx850": "B0DJHK82Z7",

  "case-montech-air100": "B093S1H4G2",
  "case-fractal-pop-mini": "B08T1XD4V2",
  "case-nzxt-h5-flow": "B0B6Y15C5L",
};

function scoreUrl(u) {
  if (!u.includes("m.media-amazon.com/images/I/")) return -1;
  const id = u.match(/\/images\/I\/([^._?]+)/)?.[1] ?? "";
  let score = id.length;
  if (/_AC_SL\d+_/.test(u)) score += 500;
  if (/_AC_SX\d+_/.test(u)) score += 350;
  if (id.startsWith("81") || id.startsWith("71")) score += 200;
  if (/_US\d+_/.test(u) || /_SS\d+_/.test(u) || /_SR\d+/.test(u)) score -= 120;
  return score;
}

function bestImageFromText(text) {
  const re = /m\.media-amazon\.com\/images\/I\/[A-Za-z0-9._,-]+/g;
  const raw = text.match(re) ?? [];
  const found = raw.map((p) => (p.startsWith("http") ? p : `https://${p}`));
  const uniq = [...new Set(found)].filter((u) => !u.includes("/images/G/"));
  uniq.sort((a, b) => scoreUrl(b) - scoreUrl(a));
  return uniq[0] ?? null;
}

function toSl1500(url) {
  if (!url) return url;
  const m = url.match(/^(https?:\/\/m\.media-amazon\.com\/images\/I\/[^._?]+)/);
  if (!m) return url;
  return `${m[1]}._AC_SL1500_.jpg`;
}

async function fetchJina(asin) {
  const url = `https://r.jina.ai/http://www.amazon.com/dp/${asin}`;
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(url);
    if (res.status === 429) {
      await new Promise((r) => setTimeout(r, 3000 * (attempt + 1)));
      continue;
    }
    if (!res.ok) throw new Error(`jina ${res.status} for ${asin}`);
    return res.text();
  }
  throw new Error(`jina 429 after retries for ${asin}`);
}

async function main() {
  const out = {};
  for (const [partId, asin] of Object.entries(asinByPartId)) {
    try {
      const text = await fetchJina(asin);
      const raw = bestImageFromText(text);
      const img = raw ? toSl1500(raw.replace(/^http:/, "https:")) : null;
      out[partId] = img;
      console.error(partId, asin, img ?? "MISSING");
    } catch (e) {
      console.error(partId, asin, e.message);
      out[partId] = null;
    }
    await new Promise((r) => setTimeout(r, 2800));
  }
  console.log(JSON.stringify(out, null, 2));
}

main();
