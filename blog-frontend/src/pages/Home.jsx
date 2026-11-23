import { useState, useRef, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { Helmet } from 'react-helmet-async';
import { Sparkles, Edit3, ArrowDown, Clock } from 'lucide-react';
import { postsApi } from '../api/posts';
import { categoriesApi } from '../api/categories';
import PostCard from '../components/posts/PostCard';
import { PostCardSkeleton } from '../components/ui/Skeleton';
import { getPostCover, getAuthorName, getReadingTime, truncate, stripMarkdown } from '../utils/helpers';

const DEFAULT_FEATURED_POST = {
  id: 1,
  title: 'Crafting Smooth Fluid Micro-Interactions in Modern Frontend Web Apps',
  body: 'How subtle scroll-driven animations and spring physics elevate the user experience from functional to delighting in modern editorial applications.',
  category: { name: 'Design & Motion' },
  user: { firstName: 'John', lastName: 'Doe', username: 'johndoe' },
  coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
  createdAt: '2026-10-12T12:00:00.000Z',
};

export default function Home() {
  const containerRef = useRef(null);
  const heroCardRef = useRef(null);
  const articlesGridRef = useRef(null);

  const [activeCategory, setActiveCategory] = useState('All');

  // Fetch posts from backend API
  const { data: postsData, isLoading: postsLoading } = useQuery({
    queryKey: ['posts', 'home', activeCategory],
    queryFn: () =>
      activeCategory === 'All' || !activeCategory
        ? postsApi.getAll(0, 9)
        : postsApi.getByCategory(activeCategory, 0, 9),
  });

  // Fetch categories from backend API
  const { data: categoriesData } = useQuery({
    queryKey: ['categories', 'home'],
    queryFn: () => categoriesApi.getAll(0, 15),
  });

  const posts = useMemo(() => postsData?.content || [], [postsData?.content]);
  const categories = useMemo(() => categoriesData?.content || [], [categoriesData?.content]);

  // Curated category pills list
  const categoryPills = useMemo(() => [
    { id: 'All', label: 'All Stories' },
    ...categories.map((c) => ({ id: String(c.id), label: c.name })),
  ], [categories]);

  // If no dynamic categories are returned, provide standard categories
  const displayCategories = useMemo(() => (
    categoryPills.length > 1
      ? categoryPills
      : [
          { id: 'All', label: 'All Stories' },
          { id: 'Engineering', label: 'Engineering' },
          { id: 'Design', label: 'Design' },
          { id: 'Culture', label: 'Culture' },
        ]
  ), [categoryPills]);

  // Featured post (either the first post or editorial default)
  const featuredPost = posts[0] || DEFAULT_FEATURED_POST;

  // GSAP Entrance Timeline & Floating card animation
  useGSAP(
    () => {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReducedMotion) return;

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      // Animate hero elements
      tl.from('.hero-badge', { scale: 0.8, opacity: 0, duration: 0.5 })
        .from('.hero-title', { y: 30, opacity: 0, duration: 0.8 }, '-=0.3')
        .from('.hero-desc', { y: 20, opacity: 0, duration: 0.6 }, '-=0.5')
        .from('.hero-cta', { y: 20, opacity: 0, duration: 0.5 }, '-=0.4')
        .from('.hero-card', { x: 40, opacity: 0, duration: 0.9 }, '-=0.7');

      // Continuous Floating Effect for Hero Card
      if (heroCardRef.current) {
        gsap.to(heroCardRef.current, {
          y: -8,
          duration: 3,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });
      }
    },
    { scope: containerRef }
  );

  // Animate article cards when posts update or category changes
  useEffect(() => {
    if (posts.length > 0 && articlesGridRef.current) {
      const cards = articlesGridRef.current.querySelectorAll('.article-card');
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 20, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 0.45, stagger: 0.08, ease: 'power2.out' }
        );
      }
    }
  }, [posts, activeCategory]);

  const handleCategoryClick = (catId) => {
    setActiveCategory(catId);
  };

  return (
    <>
      <Helmet>
        <title>Inkwell — Modern Editorial Platform</title>
        <meta
          name="description"
          content="A minimalist, high-craft platform for writers and thinkers. Explore insightful stories, publish long-form perspectives, and connect with a community driven by curiosity."
        />
      </Helmet>

      <main ref={containerRef} className="max-w-7xl mx-auto px-6 py-8 min-h-screen hero-glow">
        <div id="view-feed" className="space-y-12">
          {/* Hero Section */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center py-8">
            <div className="lg:col-span-7 space-y-6">
              <div className="hero-badge inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-card border-amber-500/30 text-amber-400 text-xs font-semibold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>A Modern Editorial Platform</span>
              </div>

              <h1 className="hero-title text-4xl sm:text-6xl font-serif font-bold leading-tight text-white">
                Where Ideas Find Their{' '}
                <span className="italic text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-600">
                  Voice
                </span>
              </h1>

              <p className="hero-desc text-lg text-gray-400 max-w-xl leading-relaxed">
                A minimalist, high-craft platform for writers and thinkers. Explore insightful stories,
                publish long-form perspectives, and connect with a community driven by curiosity.
              </p>

              <div className="hero-cta flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/create"
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-6 py-3.5 rounded-xl shadow-lg shadow-amber-500/25 transition transform hover:-translate-y-1 flex items-center gap-2 text-sm"
                >
                  <Edit3 className="w-5 h-5" />
                  Start Writing
                </Link>
                <a
                  href="#articles-grid"
                  className="glass-card hover:bg-gray-800/60 text-white font-medium px-6 py-3.5 rounded-xl transition flex items-center gap-2 text-sm"
                >
                  Explore Articles
                  <ArrowDown className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Featured Post Hero Card */}
            <div ref={heroCardRef} className="lg:col-span-5 hero-card">
              <Link to={`/post/${featuredPost.id}`}>
                <div className="glass-card rounded-2xl p-6 relative overflow-hidden group cursor-pointer">
                  <div className="absolute top-4 right-4 bg-amber-500/10 text-amber-400 text-xs font-bold px-3 py-1 rounded-full border border-amber-500/20 backdrop-blur-md">
                    Featured
                  </div>
                  <img
                    src={getPostCover(featuredPost)}
                    alt={featuredPost.title}
                    className="w-full h-56 object-cover rounded-xl mb-5 group-hover:scale-105 transition duration-500"
                    onError={(e) => {
                      e.currentTarget.src =
                        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80';
                    }}
                  />
                  <div className="space-y-3">
                    <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider block">
                      {featuredPost.category?.name || 'Design & Motion'}
                    </span>
                    <h3 className="text-xl font-serif font-bold text-white group-hover:text-amber-400 transition line-clamp-2">
                      {featuredPost.title}
                    </h3>
                    <p className="text-sm text-gray-400 line-clamp-2 leading-relaxed">
                      {truncate(stripMarkdown(featuredPost.body), 130)}
                    </p>
                    <div className="flex items-center justify-between pt-4 border-t border-gray-800 text-xs text-gray-400">
                      <span className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center text-slate-950 font-bold text-[10px]">
                          {getAuthorName(featuredPost).slice(0, 2).toUpperCase()}
                        </div>
                        {getAuthorName(featuredPost)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={12} /> {getReadingTime(featuredPost.body)} min read
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          </section>

          {/* Category Filter Pills */}
          <div className="flex items-center justify-between border-b border-gray-800/80 pb-4 gap-4 overflow-x-auto scrollbar-none">
            <div className="flex items-center gap-2">
              {displayCategories.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => handleCategoryClick(cat.id)}
                    className={`category-pill px-4 py-2 rounded-xl text-sm transition font-medium cursor-pointer ${
                      isActive
                        ? 'active bg-amber-500 text-slate-950 font-semibold shadow-md shadow-amber-500/20'
                        : 'glass-card text-gray-400 hover:text-amber-400'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Articles Grid */}
          <section id="articles-grid" ref={articlesGridRef} className="scroll-mt-24">
            {postsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[...Array(6)].map((_, i) => (
                  <PostCardSkeleton key={i} />
                ))}
              </div>
            ) : posts.length === 0 ? (
              <div className="glass-card rounded-2xl p-12 text-center max-w-lg mx-auto space-y-4">
                <Sparkles className="w-10 h-10 text-amber-400 mx-auto opacity-70" />
                <h3 className="text-xl font-serif font-bold text-white">No stories found</h3>
                <p className="text-sm text-gray-400">
                  Be the first author to publish a perspective in this topic!
                </p>
                <Link
                  to="/create"
                  className="inline-flex items-center gap-2 bg-amber-500 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-sm"
                >
                  <Edit3 size={15} /> Write New Story
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {posts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}
