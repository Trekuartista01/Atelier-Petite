/** Lowercase + strip diacritics so "floke" matches "flokë" and "vecanta" matches "veçanta". */
export function normalizeSearch(input: string): string {
  return input
    .toLocaleLowerCase("sq")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();
}
