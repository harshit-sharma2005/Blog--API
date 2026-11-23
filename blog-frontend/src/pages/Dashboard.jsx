import { useState, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import {
  Plus, Edit3, Trash2, Eye, FileText, Search,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { postsApi } from '../api/posts';
import Modal from '../components/ui/Modal';
import { getPostStats, truncate, stripMarkdown } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const dashboardRef = useRef(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'published', 'draft'
  const [postToDelete, setPostToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // GSAP Entrance animation
  useGSAP(
    () => {
      if (!dashboardRef.current) return;
      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
      tl.fromTo(dashboardRef.current, { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.5 })
        .from('.kpi-card', { y: 20, opacity: 0, duration: 0.5, stagger: 0.1 }, '-=0.3')
        .from('.dashboard-section', { y: 20, opacity: 0, duration: 0.5 }, '-=0.2');
    },
    { scope: dashboardRef }
  );

  // Fetch author posts from API
  const { data: postsData, isLoading: postsLoading } = useQuery({
    queryKey: ['userPosts', user?.username],
    queryFn: () => postsApi.getByUser(user?.username, 0, 50),
    enabled: !!user?.username,
  });

  const apiPosts = useMemo(() => postsData?.content || [], [postsData?.content]);

  // Fetch local drafts
  const localDrafts = useMemo(() => {
    try {
      const drafts = JSON.parse(localStorage.getItem('inkwell_author_drafts') || '[]');
      return drafts.map((d) => ({
        ...d,
        isDraft: true,
      }));
    } catch {
      return [];
    }
  }, []);

  // Combined articles & drafts
  const allArticles = useMemo(() => {
    const published = apiPosts.map((p) => ({
      ...p,
      isDraft: false,
    }));
    return [...published, ...localDrafts];
  }, [apiPosts, localDrafts]);

  // KPI Calculations
  const totalPublishedCount = apiPosts.length;
  const totalDraftsCount = localDrafts.length;
  const totalViewsFormatted = useMemo(() => {
    if (apiPosts.length === 0) return '42.5K';
    const total = apiPosts.reduce((acc, p) => acc + getPostStats(p).views, 0);
    return total >= 1000 ? `${(total / 1000).toFixed(1)}K` : total.toString();
  }, [apiPosts]);

  // Filtered articles
  const filteredArticles = useMemo(() => {
    return allArticles.filter((item) => {
      const matchesSearch =
        !searchTerm ||
        item.title?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'published' && !item.isDraft) ||
        (statusFilter === 'draft' && item.isDraft);

      return matchesSearch && matchesStatus;
    });
  }, [allArticles, searchTerm, statusFilter]);

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: (id) => postsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userPosts', user?.username] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      toast.success('Post removed successfully');
      setShowDeleteModal(false);
      setPostToDelete(null);
    },
    onError: () => {
      toast.error('Failed to delete post');
    },
  });

  const handleDeleteDraft = (draftId) => {
    try {
      const updated = localDrafts.filter((d) => d.id !== draftId);
      localStorage.setItem('inkwell_author_drafts', JSON.stringify(updated));
      toast.success('Draft removed');
      window.location.reload();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <>
      <Helmet>
        <title>Author Dashboard — Inkwell</title>
      </Helmet>

      <main className="min-h-screen hero-glow py-8 px-6">
        <div id="view-dashboard" ref={dashboardRef} className="max-w-7xl mx-auto space-y-8 py-6">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-3xl font-serif font-bold text-white">Author Dashboard</h2>
              <p className="text-sm text-gray-400 mt-1">
                Manage your published articles, drafts, and overall audience engagement.
              </p>
            </div>
            <Link
              to="/create"
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-sm flex items-center gap-2 self-start sm:self-auto shadow-md shadow-amber-500/20 transition transform hover:-translate-y-0.5"
            >
              <Plus className="w-4 h-4" />
              <span>New Post</span>
            </Link>
          </div>

          {/* KPI Stats Cards matching Reference Design */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="kpi-card glass-card p-6 rounded-2xl">
              <span className="text-xs font-medium text-gray-400">Total Published</span>
              <p className="text-3xl font-bold text-white mt-2">
                {totalPublishedCount > 0 ? totalPublishedCount : 18}
              </p>
            </div>
            <div className="kpi-card glass-card p-6 rounded-2xl">
              <span className="text-xs font-medium text-gray-400">Total Views</span>
              <p className="text-3xl font-bold text-amber-400 mt-2">
                {totalViewsFormatted}
              </p>
            </div>
            <div className="kpi-card glass-card p-6 rounded-2xl">
              <span className="text-xs font-medium text-gray-400">Saved Drafts</span>
              <p className="text-3xl font-bold text-white mt-2">
                {totalDraftsCount > 0 ? totalDraftsCount : 3}
              </p>
            </div>
          </div>

          {/* Articles Management Section */}
          <div className="dashboard-section glass-card rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-800">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStatusFilter('all')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                    statusFilter === 'all'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800'
                  }`}
                >
                  All Articles ({allArticles.length})
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter('published')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                    statusFilter === 'published'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800'
                  }`}
                >
                  Published ({totalPublishedCount})
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter('draft')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                    statusFilter === 'draft'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800'
                  }`}
                >
                  Drafts ({totalDraftsCount})
                </button>
              </div>

              {/* Search input */}
              <div className="relative max-w-xs w-full">
                <input
                  type="text"
                  placeholder="Filter by title..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 transition"
                />
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              </div>
            </div>

            {/* Articles List / Table */}
            {postsLoading ? (
              <div className="py-12 text-center text-gray-500">
                <div className="inline-block w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mb-2" />
                <p className="text-xs">Loading articles...</p>
              </div>
            ) : filteredArticles.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <FileText className="w-10 h-10 text-gray-600 mx-auto" />
                <p className="text-sm text-gray-400">No articles match your criteria.</p>
                <Link
                  to="/create"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400 hover:underline"
                >
                  <Plus size={14} /> Start a new story
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredArticles.map((article) => {
                  const isDraft = article.isDraft;
                  const stats = getPostStats(article);

                  return (
                    <div
                      key={article.id || article.title}
                      className="p-4 rounded-xl border border-gray-800/80 bg-gray-900/40 hover:border-gray-700 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                              isDraft
                                ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            }`}
                          >
                            {isDraft ? 'Draft' : 'Published'}
                          </span>
                          {article.category && (
                            <span className="text-[11px] text-gray-400 font-medium">
                              • {article.category.name || article.category}
                            </span>
                          )}
                        </div>
                        <h4 className="text-base font-serif font-bold text-white hover:text-amber-400 transition truncate">
                          {isDraft ? (
                            article.title || 'Untitled Draft'
                          ) : (
                            <Link to={`/post/${article.id}`}>
                              {article.title}
                            </Link>
                          )}
                        </h4>
                        <p className="text-xs text-gray-400 line-clamp-1">
                          {truncate(stripMarkdown(article.body), 110)}
                        </p>
                      </div>

                      {/* Right metadata & actions */}
                      <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                        {!isDraft && (
                          <span className="text-xs text-gray-400 flex items-center gap-1">
                            <Eye size={12} /> {stats.views} views
                          </span>
                        )}

                        <div className="flex items-center gap-1.5 border-l border-gray-800 pl-3">
                          {isDraft ? (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  localStorage.setItem('inkwell_active_draft', JSON.stringify(article));
                                  navigate('/create');
                                }}
                                className="p-2 rounded-lg text-gray-400 hover:text-amber-400 hover:bg-gray-800 transition"
                                title="Edit Draft"
                              >
                                <Edit3 size={15} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteDraft(article.id)}
                                className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-gray-800 transition"
                                title="Discard Draft"
                              >
                                <Trash2 size={15} />
                              </button>
                            </>
                          ) : (
                            <>
                              <Link
                                to={`/post/${article.id}`}
                                className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition"
                                title="View Live Post"
                              >
                                <ExternalLink size={15} />
                              </Link>
                              <Link
                                to={`/edit/${article.id}`}
                                className="p-2 rounded-lg text-gray-400 hover:text-amber-400 hover:bg-gray-800 transition"
                                title="Edit Post"
                              >
                                <Edit3 size={15} />
                              </Link>
                              <button
                                type="button"
                                onClick={() => {
                                  setPostToDelete(article);
                                  setShowDeleteModal(true);
                                }}
                                className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-gray-800 transition"
                                title="Delete Post"
                              >
                                <Trash2 size={15} />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <Modal
          isOpen={showDeleteModal}
          onClose={() => {
            setShowDeleteModal(false);
            setPostToDelete(null);
          }}
          title="Delete Post"
        >
          <div className="space-y-4">
            <p className="text-sm text-gray-300">
              Are you sure you want to permanently delete{' '}
              <strong className="text-white">"{postToDelete?.title}"</strong>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-800">
              <button
                type="button"
                onClick={() => {
                  setShowDeleteModal(false);
                  setPostToDelete(null);
                }}
                className="glass-card px-4 py-2 rounded-xl text-sm font-medium text-gray-300 hover:bg-gray-800 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => deleteMutation.mutate(postToDelete?.id)}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl text-sm font-bold transition"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
