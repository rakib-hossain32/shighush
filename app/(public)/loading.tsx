import { PageLoading } from "@/components/page-loading";

/**
 * Loading state for public pages during server-side rendering or data
 * fetching — the shared detail skeleton at the editorial column width.
 */
export default function PublicLoading() {
  return <PageLoading className="max-w-5xl" variant="detail" />;
}
