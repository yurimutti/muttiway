const MAX_TITLE_LENGTH = 120;

export function isAboveLimit(title: string): boolean {
  return title.length > MAX_TITLE_LENGTH;
}
