import type { CpuSocket, MotherboardPart } from "@/lib/types";
import { buildStoreOffers } from "@/lib/storeLinks";

function mb(
  id: string,
  brand: string,
  name: string,
  price: number,
  socket: CpuSocket,
  ff: "ATX" | "mATX" | "miniITX",
  ram: "DDR4" | "DDR5",
): MotherboardPart {
  return { id, type: "motherboard", brand, name, price, socket, formFactor: ff, ramType: ram, offers: buildStoreOffers(price, name) };
}

export const allMotherboards: MotherboardPart[] = [
  // ── AM4 / DDR4 ──────────────────────────────────────────
  mb("mb-b450m-ds3h",          "Gigabyte",  "Gigabyte B450M DS3H WiFi (mATX)",              85,  "AM4", "mATX",    "DDR4"),
  mb("mb-b550m-ds3h",          "Gigabyte",  "Gigabyte B550M DS3H AC (mATX, WiFi)",          105,  "AM4", "mATX",    "DDR4"),
  mb("mb-b550m-pro-vdh",       "MSI",       "MSI B550M PRO-VDH WiFi (mATX)",               110,  "AM4", "mATX",    "DDR4"),
  mb("mb-b550-tomahawk",       "MSI",       "MSI MAG B550 TOMAHAWK (ATX)",                  165,  "AM4", "ATX",     "DDR4"),
  mb("mb-b550-gaming-edge",    "MSI",       "MSI MPG B550 Gaming Edge WiFi (ATX)",          185,  "AM4", "ATX",     "DDR4"),
  mb("mb-b550-aorus-pro",      "Gigabyte",  "Gigabyte B550 AORUS Pro V2 (ATX)",             175,  "AM4", "ATX",     "DDR4"),
  mb("mb-b550i-aorus",         "Gigabyte",  "Gigabyte B550I AORUS Pro AX (mini-ITX, WiFi)", 195,  "AM4", "miniITX", "DDR4"),
  mb("mb-x570-tuf",            "ASUS",      "ASUS TUF Gaming X570-Plus WiFi (ATX)",         195,  "AM4", "ATX",     "DDR4"),
  mb("mb-x570-aorus-elite",    "Gigabyte",  "Gigabyte X570 AORUS Elite WiFi (ATX)",         205,  "AM4", "ATX",     "DDR4"),
  mb("mb-b550-strix-f",        "ASUS",      "ASUS ROG Strix B550-F Gaming WiFi II (ATX)",   205,  "AM4", "ATX",     "DDR4"),

  // ── AM5 / DDR5 ──────────────────────────────────────────
  mb("mb-b650m-ds3h",          "Gigabyte",  "Gigabyte B650M DS3H (mATX)",                   140,  "AM5", "mATX",    "DDR5"),
  mb("mb-b650m-mortar",        "MSI",       "MSI MAG B650M Mortar WiFi (mATX)",             175,  "AM5", "mATX",    "DDR5"),
  mb("mb-b650-gaming-plus",    "MSI",       "MSI MAG B650 Gaming Plus WiFi (ATX)",          185,  "AM5", "ATX",     "DDR5"),
  mb("mb-b650-tomahawk",       "MSI",       "MSI MAG B650 TOMAHAWK WiFi (ATX)",             210,  "AM5", "ATX",     "DDR5"),
  mb("mb-b650-aorus-elite",    "Gigabyte",  "Gigabyte B650 AORUS Elite AX (ATX, WiFi)",     200,  "AM5", "ATX",     "DDR5"),
  mb("mb-b650i-aorus",         "Gigabyte",  "Gigabyte B650I AORUS Ultra (mini-ITX, WiFi)",  240,  "AM5", "miniITX", "DDR5"),
  mb("mb-x670e-tuf",           "ASUS",      "ASUS TUF Gaming X670E-Plus WiFi (ATX)",        280,  "AM5", "ATX",     "DDR5"),
  mb("mb-x670e-strix-e",       "ASUS",      "ASUS ROG Strix X670E-E Gaming WiFi (ATX)",     380,  "AM5", "ATX",     "DDR5"),
  mb("mb-x670e-hero",          "ASUS",      "ASUS ROG Crosshair X670E Hero (ATX, WiFi)",    490,  "AM5", "ATX",     "DDR5"),
  mb("mb-x870e-tuf",           "ASUS",      "ASUS TUF Gaming X870E-Plus WiFi (ATX)",        300,  "AM5", "ATX",     "DDR5"),
  mb("mb-x870e-taichi",        "ASRock",    "ASRock X870E Taichi (ATX, WiFi 7)",            440,  "AM5", "ATX",     "DDR5"),
  mb("mb-b650-strix-a",        "ASUS",      "ASUS ROG Strix B650-A Gaming WiFi (ATX)",      230,  "AM5", "ATX",     "DDR5"),

  // ── LGA1200 / DDR4 ─────────────────────────────────────
  mb("mb-b460m-pro-vdh",       "MSI",       "MSI MAG B460M PRO-VDH WiFi (mATX)",            90,  "LGA1200", "mATX",    "DDR4"),
  mb("mb-b560m-aorus-pro",     "Gigabyte",  "Gigabyte B560M AORUS Pro (mATX)",              115,  "LGA1200", "mATX",    "DDR4"),
  mb("mb-z490-tuf",            "ASUS",      "ASUS TUF Gaming Z490-Plus WiFi (ATX)",         195,  "LGA1200", "ATX",     "DDR4"),
  mb("mb-z590-tuf",            "ASUS",      "ASUS TUF Gaming Z590-Plus WiFi (ATX)",         205,  "LGA1200", "ATX",     "DDR4"),

  // ── LGA1700 / DDR4 ─────────────────────────────────────
  mb("mb-b660m-ds3h-d4",       "Gigabyte",  "Gigabyte B660M DS3H DDR4 (mATX)",              105,  "LGA1700", "mATX",    "DDR4"),
  mb("mb-b660-tomahawk-d4",    "MSI",       "MSI MAG B660 TOMAHAWK DDR4 WiFi (ATX)",        180,  "LGA1700", "ATX",     "DDR4"),
  mb("mb-b760m-ds3h-d4",       "Gigabyte",  "Gigabyte B760M DS3H DDR4 (mATX)",              115,  "LGA1700", "mATX",    "DDR4"),
  mb("mb-b760-gaming-plus-d4", "MSI",       "MSI MAG B760 Gaming Plus DDR4 WiFi (ATX)",     170,  "LGA1700", "ATX",     "DDR4"),
  mb("mb-z690-tuf-d4",         "ASUS",      "ASUS TUF Gaming Z690-Plus DDR4 WiFi (ATX)",    220,  "LGA1700", "ATX",     "DDR4"),

  // ── LGA1700 / DDR5 ─────────────────────────────────────
  mb("mb-b660m-mortar-d5",     "MSI",       "MSI MAG B660M Mortar DDR5 WiFi (mATX)",        165,  "LGA1700", "mATX",    "DDR5"),
  mb("mb-b760m-mortar-d5",     "MSI",       "MSI MAG B760M Mortar DDR5 WiFi (mATX)",        185,  "LGA1700", "mATX",    "DDR5"),
  mb("mb-b760-tomahawk-d5",    "MSI",       "MSI MAG B760 TOMAHAWK DDR5 WiFi (ATX)",        165,  "LGA1700", "ATX",     "DDR5"),
  mb("mb-z690-strix-a-d5",     "ASUS",      "ASUS ROG Strix Z690-A Gaming DDR5 WiFi (ATX)", 280,  "LGA1700", "ATX",     "DDR5"),
  mb("mb-z790-tuf-d5",         "ASUS",      "ASUS TUF Gaming Z790-Plus DDR5 WiFi (ATX)",    260,  "LGA1700", "ATX",     "DDR5"),
  mb("mb-z790-tomahawk-d5",    "MSI",       "MSI MAG Z790 TOMAHAWK DDR5 WiFi (ATX)",        280,  "LGA1700", "ATX",     "DDR5"),
  mb("mb-z790-strix-e-d5",     "ASUS",      "ASUS ROG Strix Z790-E Gaming DDR5 WiFi (ATX)", 400,  "LGA1700", "ATX",     "DDR5"),
  mb("mb-z790-aorus-elite-d5", "Gigabyte",  "Gigabyte Z790 AORUS Elite AX DDR5 (ATX)",      250,  "LGA1700", "ATX",     "DDR5"),
  mb("mb-z790i-aorus-d5",      "Gigabyte",  "Gigabyte Z790I AORUS Ultra DDR5 (mini-ITX)",   310,  "LGA1700", "miniITX", "DDR5"),
  mb("mb-z790-hero-d5",        "ASUS",      "ASUS ROG Maximus Z790 Hero DDR5 (ATX, WiFi)",  550,  "LGA1700", "ATX",     "DDR5"),

  // ── LGA1151 / DDR4 (budget legacy) ─────────────────────
  mb("mb-b365m-ds3h",          "Gigabyte",  "Gigabyte B365M DS3H (mATX)",                    70,  "LGA1151", "mATX",    "DDR4"),
  mb("mb-b360-tuf",            "ASUS",      "ASUS TUF B360-Plus Gaming (ATX)",                95,  "LGA1151", "ATX",     "DDR4"),
  mb("mb-z390-tuf",            "ASUS",      "ASUS TUF Z390-Plus Gaming WiFi (ATX)",          150,  "LGA1151", "ATX",     "DDR4"),
];
