/**
 * Shared map-page style tokens. One definition, reused by every map
 * component — per Abdullah Al Anas's standing rule: shadcn components,
 * Tailwind only, one consistent style, no repeated style definitions.
 * These compose the site identity (paper/ink, border-2, hard shadow);
 * control styling itself lives in components/ui primitives.
 */

/** Outer panel: the single hard-shadow surface used across the map page. */
export const mapPanelClass =
  "border-2 border-foreground bg-card shadow-hard";

/** Small uppercase eyebrow label above headings / metric names. */
export const mapEyebrowClass =
  "font-mono text-[11px] font-bold uppercase tracking-wider text-muted-foreground";

/** Section heading inside panels. */
export const mapHeadingClass =
  "font-heading text-base font-black tracking-tight text-foreground";

/** Metric cell inside the dossier (bordered ledger cell). */
export const mapMetricCellClass =
  "border border-border bg-background px-2 py-2.5 text-center";

/** Map canvas height — shared by the map and its loading skeleton so
    lazy-loading never shifts layout. */
export const mapCanvasClass = "h-[26rem] sm:h-[32rem] lg:h-[38rem]";
