/** ligne de chiffres AZERTY : & é " ' ( - è _ ç à ↔ 1-9,0 */
const AZERTY_DIGITS: Record<string, number> = {
  '&': 1, 'é': 2, '"': 3, "'": 4, '(': 5,
  '-': 6, 'è': 7, '_': 8, 'ç': 9, 'à': 0,
};

/** renvoie le chiffre 0-9 pressé, QWERTY et AZERTY confondus */
export function digitFromKey(key: string): number {
  if (/^[0-9]$/.test(key)) return parseInt(key, 10);
  return AZERTY_DIGITS[key] ?? 0;
}
