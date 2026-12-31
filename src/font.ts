export const fontCharacters = "–·→←ßü✓✕↻○◐↑↓›©";

export function uncovered(text: string): string[] {
  const missing = new Set<string>();
  for (const character of text) {
    const code = character.codePointAt(0) ?? 0;
    if (code === 0x0a || (code >= 0x20 && code <= 0x7e) || fontCharacters.includes(character)) continue;
    missing.add(character);
  }
  return [...missing];
}
