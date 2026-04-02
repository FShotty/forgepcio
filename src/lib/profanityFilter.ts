const BANNED = new Set([
  "fuck","shit","ass","bitch","damn","dick","cock","pussy","cunt",
  "bastard","slut","whore","fag","faggot","nigger","nigga","retard",
  "stfu","gtfo","wtf","lmao","milf","dildo","penis","vagina",
  "porn","hentai","cum","jizz","wank","twat","bollocks","arse",
  "motherfucker","motherfucking","bullshit","horseshit","dumbass",
  "asshole","dipshit","shithead","jackass","douchebag","piss",
]);

const PATTERN = new RegExp(
  `\\b(${[...BANNED].join("|")})\\b`,
  "i",
);

export function containsProfanity(text: string): boolean {
  return PATTERN.test(text);
}

export function filterProfanity(text: string): string {
  return text.replace(
    new RegExp(`\\b(${[...BANNED].join("|")})\\b`, "gi"),
    (match) => match[0] + "*".repeat(match.length - 1),
  );
}
