/**
 * Damage dice-string helpers.
 *
 * Action damage is stored as a compact dice expression such as "2d6+3",
 * "1d4-1", or "7d6". The app displays these expressions rather than rolling
 * them, so effects that add or remove dice are interpolated into the string.
 */

/** Matches the leading dice term (e.g. "2d6") and the remainder (e.g. "+3"). */
const DICE_PATTERN = /^(\d+d\d+)(.*)$/;

/**
 * Interpolates an extra die into a damage expression, right after the leading
 * dice term (e.g. Enlarge's +1d4): "2d6+3" + "1d4" => "2d6+1d4+3".
 * Leaves an empty or unparseable expression unchanged.
 */
export function addDamageDie(damage: string, die: string): string {
  const match = damage.match(DICE_PATTERN);
  if (!match) return damage;
  const [, dice, rest] = match;
  return `${dice}+${die}${rest}`;
}

/**
 * Interpolates a subtracted die into a damage expression, right after the
 * leading dice term (e.g. Reduce's -1d4): "2d6+3" + "1d4" => "2d6-1d4+3".
 * Leaves an empty or unparseable expression unchanged.
 */
export function subtractDamageDie(damage: string, die: string): string {
  const match = damage.match(DICE_PATTERN);
  if (!match) return damage;
  const [, dice, rest] = match;
  return `${dice}-${die}${rest}`;
}

/**
 * Whether a damage expression contains a subtraction (and could therefore
 * resolve below 1), which the UI uses to show a "(minimum 1)" note. Covers both
 * a Reduce-style "-1d4" and a pre-existing negative modifier like "1d4-1".
 */
export function hasDamageSubtraction(damage: string): boolean {
  return damage.includes('-');
}
