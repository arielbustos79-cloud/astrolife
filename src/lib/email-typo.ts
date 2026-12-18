const COMMON_DOMAINS = [
  "gmail.com", "hotmail.com", "hotmail.es", "outlook.com", "outlook.es",
  "live.com", "yahoo.com", "yahoo.es", "icloud.com", "protonmail.com",
];

// Variantes regionales aceptadas tal cual: no se sugiere corregirlas.
const REGIONAL_VALID = new Set(
  ["gmail", "hotmail", "outlook", "live", "yahoo"].flatMap((p) =>
    ["cl", "es"].map((t) => `${p}.${t}`),
  ),
);

function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

/** Returns the corrected email string if the domain looks like a typo, or null. */
export function suggestEmail(email: string): string | null {
  const atIdx = email.lastIndexOf("@");
  if (atIdx < 1) return null;
  const local = email.slice(0, atIdx);
  const domain = email.slice(atIdx + 1).toLowerCase();

  if (COMMON_DOMAINS.includes(domain) || REGIONAL_VALID.has(domain)) return null;

  let best: string | null = null;
  let bestDist = Infinity;
  for (const known of COMMON_DOMAINS) {
    const dist = levenshtein(domain, known);
    if (dist <= 2 && dist < bestDist) {
      bestDist = dist;
      best = known;
    }
  }

  return best ? `${local}@${best}` : null;
}
