import { FiltersNormalized } from "../types/es";


export function fromSearchParams(searchParams: Record<string, string | string[] | undefined>): FiltersNormalized {
  const get = (k: string) => searchParams[k];
  const toArray = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? v.split(',') : undefined);

  return {
    q: (get('q') as string) || undefined,
    databases: toArray(get('db')),
    startDate: (get('start') as string) || undefined,
    endDate: (get('end') as string) || undefined,
    sort: ((get('sort') as string) || 'newest') as 'newest' | 'oldest'
  };
}

export function toQueryString(filters: FiltersNormalized) {
  const p = new URLSearchParams();
  if (filters.q) p.set('q', filters.q);
  if (filters.databases?.length) p.set('db', filters.databases.join(','));
  if (filters.startDate) p.set('start', filters.startDate);
  if (filters.endDate) p.set('end', filters.endDate);
  if (filters.sort && filters.sort !== 'newest') p.set('sort', filters.sort);
  return p.toString();
}