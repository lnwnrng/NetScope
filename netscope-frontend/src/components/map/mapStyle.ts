// Free, key-free colorful vector basemap (navigation-software look).
// Docs: https://openfreemap.org  — "liberty" is the full-colour street style.
export const BASEMAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty'

// The map's own data-viz accent (arcs / nodes / pulse / legend). Kept separate
// from the shell's `accent` token so the colorful map keeps its blue identity
// even when the rest of the UI is re-themed.
export const MAP_ACCENT = '#2563EB'

export type Projection = 'mercator' | 'globe'
