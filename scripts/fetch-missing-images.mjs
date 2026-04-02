const asins = {
  "cpu-ryzen-5700x": "B09VCHQHZ6",
  "cpu-i3-12100f": "B09NPJX7PV",
  "cpu-i5-12600kf": "B09FXFJW2F",
  "ram-ddr4-16": "B0143UM4TC",
  "ram-ddr4-32": "B081374T3G",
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
  const found = raw.map((p) => (p.startsWith("http") ? p : `https://${p}`)).filter((u) => !u.includes("/images/G/"));
  found.sort((a, b) => scoreUrl(b) - scoreUrl(a));
  return found[0] ?? null;
}

function toSl1500(url) {
  if (!url) return url;
  const m = url.match(/^(https?:\/\/m\.media-amazon\.com\/images\/I\/[^._?]+)/);
  if (!m) return url;
  return `${m[1]}._AC_SL1500_.jpg`;
}

async function main() {
  for (const [partId, asin] of Object.entries(asins)) {
    const text = await fetch(`https://r.jina.ai/http://www.amazon.com/dp/${asin}`).then((r) => r.text());
    const img = toSl1500(bestImageFromText(text));
    console.log(partId, img);
    await new Promise((r) => setTimeout(r, 2800));
  }
}

main();
