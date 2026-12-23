import { createContext, useState, useContext, type ReactNode } from 'react';

// Keep browsing state across routes, but never put searches in storage or the URL.
function useFilterState() {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('all');
  const [filters, setFilters] = useState(false);
  const [genre, setGenre] = useState('');
  const [sort, setSort] = useState('recent');
  return { query, setQuery, tab, setTab, filters, setFilters, genre, setGenre, sort, setSort };
}
const Filters = createContext<ReturnType<typeof useFilterState> | null>(null);
export function LibraryFilters({ children }: { children: ReactNode }) {
  const state = useFilterState();
  return <Filters.Provider value={state}>{children}</Filters.Provider>;
}
export function useLibraryFilters() {
  const state = useContext(Filters);
  if (!state) throw new Error('Missing library filters');
  return state;
}
