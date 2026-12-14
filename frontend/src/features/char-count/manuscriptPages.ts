// 200-character manuscript sheets, counted on the large number (with spaces, graphemes) and rounded up
// (product/features/manuscript-pages/intent.md).
export const MANUSCRIPT_PAGE_SIZE = 200

export function manuscriptPages(total: number): number {
  return Math.ceil(total / MANUSCRIPT_PAGE_SIZE)
}
