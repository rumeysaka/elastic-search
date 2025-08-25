import { fromSearchParams } from "../lib/filters-adapter";

export default function SearchForm({
  searchParams,
}: {
  searchParams: Record<string, any>;
}) {
  const current = fromSearchParams(searchParams);
  return (
    <form
      action="/"
      style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}
    >
      <input name="q" defaultValue={current.q ?? ""} placeholder="Search…" />
      <select name="db" defaultValue={(current.databases?.[0] ?? "") as any}>
        <option value="">All DBs</option>
        <option value="st">st</option>
        <option value="sp">sp</option>
        <option value="stock">stock</option>
      </select>
      <select name="sort" defaultValue={current.sort ?? "newest"}>
        <option value="newest">Newest</option>
        <option value="oldest">Oldest</option>
      </select>
      <button type="submit">Search</button>
    </form>
  );
}
