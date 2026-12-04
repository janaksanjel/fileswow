// Shared category tints for icon tiles and labels.
// Kept in one place so cards, tool shells, and hub pages stay consistent.

export const CATEGORY_TILE: Record<string, string> = {
  pdf: "bg-cat-pdf/12 text-cat-pdf",
  word: "bg-cat-word/12 text-cat-word",
  image: "bg-cat-image/12 text-cat-image",
  text: "bg-cat-text/10 text-cat-text",
  business: "bg-cat-business/12 text-cat-business",
  developer: "bg-cat-developer/12 text-cat-developer",
  templates: "bg-cat-image/12 text-cat-image",
  cross: "bg-bg-warm text-text-primary",
};

export const CATEGORY_TEXT: Record<string, string> = {
  pdf: "text-cat-pdf",
  word: "text-cat-word",
  image: "text-cat-image",
  text: "text-cat-text",
  business: "text-cat-business",
  developer: "text-cat-developer",
  templates: "text-cat-image",
  cross: "text-text-tertiary",
};

export function categoryTile(category: string): string {
  return CATEGORY_TILE[category] || CATEGORY_TILE.cross;
}

export function categoryText(category: string): string {
  return CATEGORY_TEXT[category] || CATEGORY_TEXT.cross;
}
