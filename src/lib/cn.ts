export type ClassValue = string | number | boolean | undefined | null | ClassValue[];

/**
 * Composes conditional class names cleanly without external runtime overhead.
 */
export function cn(...inputs: ClassValue[]): string {
  const classes: string[] = [];
  for (const item of inputs) {
    if (!item) continue;
    if (Array.isArray(item)) {
      const nested = cn(...item);
      if (nested) classes.push(nested);
    } else {
      classes.push(String(item));
    }
  }
  return classes.join(' ');
}
