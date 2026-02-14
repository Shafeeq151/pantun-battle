const RAMADAN_KEYWORDS = [
  "puasa", "sahur", "iftar", "berbuka", "tarawih",
  "sedekah", "kurma", "bazar", "moreh", "imsak",
];

function stripPunctuation(word: string): string {
  return word.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
}

export function getTitle(score: number): string {
  if (score <= 10) return "Pantun Budak Sekolah";
  if (score <= 20) return "Perantis Pantun";
  if (score <= 30) return "Tukang Pantun";
  if (score <= 40) return "Pahlawan Pantun";
  return "Tok Guru Pantun";
}

export function scorePantun(
  lines: string[],
  mode: "ramadan" | "normal"
): { total: number; breakdown: { structure: number; rhyme: number; keywords: number }; title: string } {
  let structure = 0;
  let rhyme = 0;
  let keywords = 0;

  const trimmed = lines.map((l) => l.trim());

  // A1: exactly 4 non-empty lines
  const nonEmpty = trimmed.filter((l) => l.length > 0);
  if (nonEmpty.length === 4) {
    structure += 10;
  }

  // A2: each line 3–12 words
  const wordCounts = trimmed.map((l) => l.split(/\s+/).filter(Boolean).length);
  if (wordCounts.every((c) => c >= 3 && c <= 12)) {
    structure += 10;
  }

  // A3: total chars (excluding spaces) >= 40
  const totalChars = trimmed.join("").replace(/\s/g, "").length;
  if (totalChars >= 40) {
    structure += 5;
  }

  const getLastWord = (line: string) => {
    const words = line.split(/\s+/).filter(Boolean);
    return words.length > 0 ? stripPunctuation(words[words.length - 1]) : "";
  };

  // B1: rhyme — last word of line 2 vs line 4 (maksud rhyme)
  if (trimmed.length >= 4) {
    const w2 = getLastWord(trimmed[1]);
    const w4 = getLastWord(trimmed[3]);

    if (w2.length > 0 && w4.length > 0) {
      if (w2.length < 3 || w4.length < 3) {
        if (w2.slice(-2) === w4.slice(-2) && w2.slice(-2).length === 2) {
          rhyme = 15;
        } else if (w2.slice(-1) === w4.slice(-1)) {
          rhyme = 5;
        }
      } else {
        if (w2.slice(-3) === w4.slice(-3)) {
          rhyme = 15;
        } else if (w2.slice(-1) === w4.slice(-1)) {
          rhyme = 5;
        }
      }
    }

    // B2: AB rhyme bonus — last word of line 1 vs line 3 (pembayang rhyme)
    const w1 = getLastWord(trimmed[0]);
    const w3 = getLastWord(trimmed[2]);

    if (w1.length > 0 && w3.length > 0) {
      if (w1.length < 3 || w3.length < 3) {
        if (w1.slice(-2) === w3.slice(-2) && w1.slice(-2).length === 2) {
          rhyme += 5;
        }
      } else {
        if (w1.slice(-3) === w3.slice(-3)) {
          rhyme += 5;
        }
      }
    }
  }

  // C: Ramadan keywords
  if (mode === "ramadan") {
    const allText = trimmed.join(" ").toLowerCase();
    let count = 0;
    for (const kw of RAMADAN_KEYWORDS) {
      const regex = new RegExp(`\\b${kw}\\b`, "i");
      if (regex.test(allText)) {
        count++;
      }
    }
    keywords = Math.min(count * 2, 10);
  }

  const total = Math.min(structure + rhyme + keywords, 55);
  const title = getTitle(total);

  return {
    total,
    breakdown: { structure, rhyme, keywords },
    title,
  };
}
