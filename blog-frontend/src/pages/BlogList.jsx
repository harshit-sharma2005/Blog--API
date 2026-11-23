import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Search, SlidersHorizontal, X, Calendar, Filter, Check,
  Sparkles, RefreshCw
} from 'lucide-react';
import { postsApi } from '../api/posts';
import { categoriesApi } from '../api/categories';
import PostCard from '../components/posts/PostCard';
import { PostCardSkeleton } from '../components/ui/Skeleton';
import Button from '../components/ui/Button';
import { useDebounce } from '../hooks/useDebounce';

/**
 * Reader View / Feed View with Category Filter Bar and Image 1 Sidebar layout.
 */
export default function BlogList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(0);
  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [selectedSubCategory, setSelectedSubCategory] = useState('');
  const [dateRange, setDateRange] = useState('all');
  const [sortBy, setSortBy] = useState('latest');
  const [showMobileFilter, setShowMobileFilter] = useState(false);

  const debouncedSearch = useDebounce(searchTerm, 250);

  // Fetch posts from API
  const { data, isLoading } = useQuery({
    queryKey: ['posts', 'list', page, selectedCategory],
    queryFn: () => {
      if (selectedCategory) return postsApi.getByCategory(selectedCategory, page, 18);
      return postsApi.getAll(page, 18);
    },
    placeholderData: (prev) => prev,
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll(0, 30),
  });

  const rawPosts = useMemo(() => data?.content || [], [data?.content]);
  const categories = useMemo(() => categoriesData?.content || [], [categoriesData?.content]);
  const totalPages = data?.totalPages || 1;

  // Category chips — use live API data, fallback to curated defaults if no data yet
  const quickCategories = useMemo(() => {
    const base = [{ id: '', label: 'All Articles' }];
    if (categories.length > 0) {
      return [...base, ...categories.slice(0, 7).map((c) => ({ id: String(c.id), label: c.name }))];
    }
    // Static fallbacks shown while API loads
    return [
      ...base,
      { id: 'tech', label: 'Tech & AI' },
      { id: 'real-estate', label: 'Real Estate' },
      { id: 'architecture', label: 'Architecture' },
      { id: 'design', label: 'Design' },
      { id: 'lifestyle', label: 'Lifestyle' },
    ];
  }, [categories]);

  // Client-side filtering & sorting
  const filteredAndSortedPosts = useMemo(() => {
    let result = [...rawPosts];

    // Search query filter
    if (debouncedSearch.trim()) {
      const q = debouncedSearch.toLowerCase();
      result = result.filter(
        (p) =>
          p.title?.toLowerCase().includes(q) ||
          p.body?.toLowerCase().includes(q)
      );
    }

    // Subcategory or tag filter
    if (selectedSubCategory) {
      const sub = selectedSubCategory.toLowerCase();
      result = result.filter((p) =>
        p.tags?.some((t) => (t.name || t).toLowerCase().includes(sub))
      );
    }

    // Sort order
    if (sortBy === 'oldest') {
      result.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    } else if (sortBy === 'title') {
      result.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      // Latest
      result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    return result;
  }, [rawPosts, debouncedSearch, selectedSubCategory, sortBy]);

  const handleApplyFilter = () => {
    if (selectedCategory) {
      setSearchParams({ category: selectedCategory });
    } else {
      setSearchParams({});
    }
    setPage(0);
    setShowMobileFilter(false);
  };

  const resetAllFilters = () => {
    setSelectedCategory('');
    setSelectedSubCategory('');
    setSearchTerm('');
    setDateRange('all');
    setSortBy('latest');
    setSearchParams({});
    setPage(0);
  };

  return (
    <>
      <Helmet>
        <title>Articles & Feed — Inkwell</title>
        <meta name="description" content="Discover modern articles on architecture, tech, real estate, and lifestyle." />
      </Helmet>

      <div className="min-h-screen hero-glow">
        <div className="max-w-7xl mx-auto px-6 py-8 lg:py-12">
        {/* Top Header & Filter Chips */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1
                className="text-3xl md:text-4xl font-bold tracking-tight mb-2"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Featured Stories & Articles
              </h1>
              <p className="text-sm md:text-base text-[var(--color-text-secondary)]">
                Curated insights on modern living, technology, and design.
              </p>
            </div>

            {/* Mobile Filter Toggle */}
            <div className="flex items-center gap-2 lg:hidden">
              <Button
                variant="secondary"
                size="sm"
                icon={SlidersHorizontal}
                onClick={() => setShowMobileFilter(!showMobileFilter)}
              >
                Filters & Settings
              </Button>
            </div>
          </div>

          {/* Horizontal Category Filter Bar matching user request */}
          <div className="flex items-center gap-2 overflow-x-auto pb-3 scrollbar-none border-b border-[var(--color-border)]">
            <span className="text-xs font-semibold text-[var(--color-text-tertiary)] uppercase tracking-wider whitespace-nowrap mr-2 flex items-center gap-1">
              <Sparkles size={13} className="text-[var(--color-accent)]" /> Topics:
            </span>
            {quickCategories.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    if (cat.id) setSearchParams({ category: cat.id });
                    else setSearchParams({});
                    setPage(0);
                  }}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-[var(--color-accent)] text-white shadow-sm font-semibold scale-105'
                      : 'bg-[var(--color-bg-alt)] text-[var(--color-text-secondary)] hover:bg-[var(--color-border)] hover:text-[var(--color-text)]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 2-Column Layout matching Image 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Filter Sidebar matching Image 1 */}
          <aside
            className={`lg:col-span-3 rounded-2xl p-6 border transition-all duration-300 ease-in-out ${
              showMobileFilter ? 'block' : 'hidden lg:block'
            }`}
            style={{
              backgroundColor: 'var(--color-surface)',
              borderColor: 'var(--color-border)',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[var(--color-border)]">
              <h2 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2" style={{ color: 'var(--color-text)' }}>
                <Filter size={16} className="text-[var(--color-accent)]" />
                Filter Options
              </h2>
              {(selectedCategory || selectedSubCategory || searchTerm) && (
                <button
                  onClick={resetAllFilters}
                  className="text-xs text-[var(--color-accent)] hover:underline flex items-center gap-1 font-medium"
                >
                  <RefreshCw size={11} /> Reset
                </button>
              )}
            </div>

            {/* Date Range Section */}
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)] mb-2 flex items-center gap-1.5">
                  <Calendar size={13} /> Date Range Filter
                </label>
                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border outline-none transition-colors"
                  style={{
                    backgroundColor: 'var(--color-bg-elevated)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text)',
                  }}
                >
                  <option value="all">Anytime (All Dates)</option>
                  <option value="week">Past Week</option>
                  <option value="month">Past Month</option>
                  <option value="year">2026 / Recent Year</option>
                </select>
              </div>

              {/* Category Select */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)] mb-2">
                  Category
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border outline-none transition-colors"
                  style={{
                    backgroundColor: 'var(--color-bg-elevated)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text)',
                  }}
                >
                  <option value="">Select Category...</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                  {/* Fallback static options shown only if API returns nothing */}
                  {categories.length === 0 && (
                    <>
                      <option value="real-estate">Real Estate</option>
                      <option value="architecture">Architecture</option>
                      <option value="design">Interior Design</option>
                      <option value="lifestyle">Lifestyle</option>
                    </>
                  )}
                </select>
              </div>

              {/* Subcategory Select */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)] mb-2">
                  Subcategory / Tag
                </label>
                <select
                  value={selectedSubCategory}
                  onChange={(e) => setSelectedSubCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border outline-none transition-colors"
                  style={{
                    backgroundColor: 'var(--color-bg-elevated)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text)',
                  }}
                >
                  <option value="">Select Subcategory...</option>
                  <option value="technology">Smart Tech</option>
                  <option value="investment">Investments</option>
                  <option value="home">Family Home</option>
                  <option value="market">Market Trends</option>
                  <option value="architecture">Modern Design</option>
                </select>
              </div>

              {/* Prominent Yellow/Amber Apply Button matching Image 1 */}
              <button
                type="button"
                onClick={handleApplyFilter}
                className="w-full mt-2 py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider shadow-md transition-all duration-200 hover:brightness-105 active:scale-98 flex items-center justify-center gap-2"
                style={{
                  backgroundColor: '#F59E0B',
                  color: '#111827',
                }}
              >
                <Check size={14} strokeWidth={2.5} />
                Apply Filters
              </button>
            </div>
          </aside>

          {/* Right Column: Search, Sort & Post Grid matching Image 1 */}
          <main className="lg:col-span-9 flex flex-col gap-6">
            {/* Top Toolbar: Search + Sort controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl border"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
              }}
            >
              {/* Search input */}
              <div className="relative w-full sm:w-72">
                <input
                  type="text"
                  placeholder="Search articles..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 text-xs rounded-xl border outline-none transition-colors"
                  style={{
                    backgroundColor: 'var(--color-bg-elevated)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text)',
                  }}
                />
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-tertiary)]" />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--color-text-tertiary)] hover:text-[var(--color-text)]"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              {/* Sort Dropdown */}
              <div className="flex items-center gap-2 self-end sm:self-auto">
                <span className="text-xs text-[var(--color-text-tertiary)] font-medium">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-1.5 text-xs rounded-xl border outline-none cursor-pointer"
                  style={{
                    backgroundColor: 'var(--color-bg-elevated)',
                    borderColor: 'var(--color-border)',
                    color: 'var(--color-text)',
                  }}
                >
                  <option value="latest">Latest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="title">Alphabetical (A-Z)</option>
                </select>
              </div>
            </div>

            {/* Post Card Grid matching Image 1 */}
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <PostCardSkeleton key={i} />
                ))}
              </div>
            ) : filteredAndSortedPosts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredAndSortedPosts.map((post, index) => (
                  <PostCard key={post.id} post={post} index={index} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 rounded-2xl border bg-[var(--color-surface)] border-[var(--color-border)]">
                <div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center bg-[var(--color-accent-subtle)] text-[var(--color-accent)]">
                  <Search size={24} />
                </div>
                <h3 className="text-lg font-bold mb-1" style={{ fontFamily: 'var(--font-display)' }}>
                  No matching articles found
                </h3>
                <p className="text-xs text-[var(--color-text-secondary)] mb-4 max-w-sm mx-auto">
                  Try tweaking your category selection or clearing the search query.
                </p>
                <Button size="sm" variant="secondary" onClick={resetAllFilters}>
                  Clear all filters
                </Button>
              </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-6">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                >
                  Previous
                </Button>
                <span className="text-xs font-semibold px-3 py-1 rounded-lg bg-[var(--color-bg-alt)]">
                  Page {page + 1} of {totalPages}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={data?.last}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </main>
        </div>
      </div>
      </div>
    </>
  );
}
