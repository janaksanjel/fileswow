// Shared category tints for icon tiles and labels.
// Kept in one place so cards, tool shells, and hub pages stay consistent.

export const CATEGORY_TILE: Record<string, string> = {
  pdf: "icon-3d icon-3d-pdf text-cat-pdf",
  word: "icon-3d icon-3d-word text-cat-word",
  image: "icon-3d icon-3d-image text-cat-image",
  text: "icon-3d icon-3d-text text-cat-text",
  business: "icon-3d icon-3d-business text-cat-business",
  developer: "icon-3d icon-3d-developer text-cat-developer",
  templates: "icon-3d icon-3d-templates text-cat-image",
  cross: "icon-3d icon-3d-cross text-text-primary",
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
