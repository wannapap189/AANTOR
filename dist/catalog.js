export function filterBooks(books, brands, filters = {}) {
  const query = (filters.q || '').trim().toLocaleLowerCase('th');
  const brandById = new Map(brands.map(brand => [brand.id, brand]));
  const filtered = books.filter(book => {
    const brand = brandById.get(book.brand);
    const terms = [book.title, book.description, brand?.name, brand?.tag, ...(book.topics || [])].join(' ').toLocaleLowerCase('th');
    return (!filters.category || book.category === filters.category)
      && (!filters.brand || book.brand === filters.brand)
      && (!filters.access || book.access === filters.access)
      && (!filters.format || book.format === filters.format)
      && (!query || terms.includes(query));
  });
  if (filters.sort === 'title') return filtered.sort((a,b) => a.title.localeCompare(b.title, 'th'));
  if (filters.sort === 'free') return filtered.sort((a,b) => Number(b.access === 'free') - Number(a.access === 'free'));
  return filtered;
}

export function normalizeLibrary(value, books) {
  const ids = new Set(books.map(book => book.id));
  const uniqueValid = entries => Array.isArray(entries) ? [...new Set(entries.filter(id => typeof id === 'string' && ids.has(id)))] : [];
  return { saved: uniqueValid(value?.saved), opened: uniqueValid(value?.opened) };
}
