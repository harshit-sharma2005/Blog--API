import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Helmet } from 'react-helmet-async';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import {
  Bold, Italic, Heading1, Heading2, List, ListOrdered,
  Quote, Code, Image as ImageIcon, Link as LinkIcon,
  Eye, Save, Send, X, AlertCircle, Trash2,
  Columns
} from 'lucide-react';
import { postsApi } from '../api/posts';
import { categoriesApi } from '../api/categories';
import Modal from '../components/ui/Modal';
import { getErrorMessage } from '../utils/helpers';
import toast from 'react-hot-toast';

const postSchema = z.object({
  title: z.string().min(4, 'Title must be at least 4 characters'),
  body: z.string().min(10, 'Body must be at least 10 characters'),
  categoryId: z.coerce.number().min(1, 'Please select a category'),
});

const COVER_PRESETS = [
  { label: 'Fluid Motion', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80' },
  { label: 'Engineering Code', url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80' },
  { label: 'Modern Design', url: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80' },
  { label: 'Architecture', url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80' },
  { label: 'Dark Aesthetic', url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80' },
];

export default function PostEditor() {
  const { id } = useParams();
  const isEditing = !!id;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const editorRef = useRef(null);
  const textareaRef = useRef(null);

  const [editorMode, setEditorMode] = useState('write'); // 'write', 'split', 'preview'
  const [coverImage, setCoverImage] = useState('');
  const [showCoverPicker, setShowCoverPicker] = useState(false);
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [serverError, setServerError] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // GSAP Fade Entrance Transition
  useGSAP(() => {
    if (!editorRef.current) return;
    gsap.fromTo(
      editorRef.current,
      { opacity: 0, y: 15 },
      { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }
    );
  }, []);

  // Fetch post if editing
  const { data: post, isLoading: postLoading } = useQuery({
    queryKey: ['post', id],
    queryFn: () => postsApi.getById(id),
    enabled: isEditing,
  });

  // Fetch categories
  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll(0, 30),
  });

  const categories = categoriesData?.content || [];

  const {
    register,
    handleSubmit,
    watch,
    getValues,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(postSchema),
    defaultValues: {
      title: '',
      body: '',
      categoryId: '',
    },
  });

  const bodyValue = watch('body') || '';
  const titleValue = watch('title') || '';

  // Prepopulate form if editing
  useEffect(() => {
    if (post && isEditing) {
      reset({
        title: post.title || '',
        body: post.body || '',
        categoryId: post.category?.id || '',
      });
      if (post.tags) {
        setTags(post.tags.map((t) => t.name || t));
      }
      const imgMatch = post.body?.match(/!\[.*?\]\((https?:\/\/[^\s)]+)\)/);
      if (imgMatch && imgMatch[1]) {
        setCoverImage(imgMatch[1]);
      }
    }
  }, [post, isEditing, reset]);

  // Load saved draft on initial mount if not editing
  useEffect(() => {
    if (!isEditing) {
      try {
        const saved = localStorage.getItem('inkwell_active_draft');
        if (saved) {
          const draft = JSON.parse(saved);
          setValue('title', draft.title || '');
          setValue('body', draft.body || '');
          if (draft.categoryId) setValue('categoryId', draft.categoryId);
          if (draft.coverImage) setCoverImage(draft.coverImage);
          if (draft.tags) setTags(draft.tags);
        }
      } catch (e) {
        console.error(e);
      }
    }
  }, [isEditing, setValue]);

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data) => postsApi.create(data),
    onSuccess: (newPost) => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      localStorage.removeItem('inkwell_active_draft');
      toast.success('Story published successfully!');
      if (newPost?.id) {
        navigate(`/post/${newPost.id}`);
      } else {
        navigate('/blog');
      }
    },
    onError: (error) => setServerError(getErrorMessage(error)),
  });

  const updateMutation = useMutation({
    mutationFn: (data) => postsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['post', id] });
      toast.success('Story updated successfully!');
      navigate(`/post/${id}`);
    },
    onError: (error) => setServerError(getErrorMessage(error)),
  });

  const deleteMutation = useMutation({
    mutationFn: () => postsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      toast.success('Story deleted');
      navigate('/dashboard');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  // Rich Text Insertion Helper
  const insertFormatting = (before, after = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = bodyValue.substring(start, end) || 'text';
    const replacement = `${before}${selectedText}${after}`;

    const newBody = bodyValue.substring(0, start) + replacement + bodyValue.substring(end);
    setValue('body', newBody, { shouldValidate: true });

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, start + before.length + selectedText.length);
    }, 10);
  };

  // Tag Management
  const handleAddTag = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = tagInput.trim().replace(/^,/, '');
      if (val && !tags.includes(val)) {
        setTags([...tags, val]);
        setTagInput('');
      }
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  // Save as Draft
  const handleSaveDraft = () => {
    const values = getValues();
    const draftData = {
      title: values.title || '',
      body: values.body || '',
      categoryId: values.categoryId || '',
      tags,
      coverImage,
      savedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    localStorage.setItem('inkwell_active_draft', JSON.stringify(draftData));

    try {
      const allDrafts = JSON.parse(localStorage.getItem('inkwell_author_drafts') || '[]');
      const existingIdx = allDrafts.findIndex((d) => d.title === titleValue && titleValue.length > 0);
      if (existingIdx >= 0) {
        allDrafts[existingIdx] = { ...draftData, id: allDrafts[existingIdx].id };
      } else if (titleValue) {
        allDrafts.unshift({ ...draftData, id: `draft_${Date.now()}` });
      }
      localStorage.setItem('inkwell_author_drafts', JSON.stringify(allDrafts));
    } catch (e) {
      console.error(e);
    }

    toast.success('Draft saved locally!');
  };

  // Form Submit
  const onSubmit = (data) => {
    setServerError('');
    let finalBody = data.body;
    if (coverImage && !finalBody.includes(coverImage)) {
      finalBody = `![cover](${coverImage})\n\n${finalBody}`;
    }

    const payload = {
      title: data.title,
      body: finalBody,
      categoryId: Number(data.categoryId),
      tags: tags,
      tagNames: tags,
    };

    if (isEditing) {
      updateMutation.mutate(payload);
    } else {
      createMutation.mutate(payload);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  if (isEditing && postLoading) {
    return (
      <div className="max-w-4xl mx-auto py-20 text-center">
        <div className="inline-block w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-gray-400 font-serif">Loading story...</p>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{isEditing ? 'Edit Story' : 'Create New Post'} — Inkwell</title>
      </Helmet>

      <main className="min-h-screen hero-glow py-8 px-6">
        <div id="view-editor" ref={editorRef} className="max-w-4xl mx-auto space-y-8 py-6">
          {/* Header Bar */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-serif font-bold text-white">
                {isEditing ? 'Edit Story' : 'Create New Post'}
              </h2>
              <p className="text-xs text-gray-400 mt-1">
                Share your ideas with readers worldwide in markdown.
              </p>
            </div>
            <div className="flex items-center gap-3">
              {isEditing && (
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(true)}
                  className="glass-card hover:border-red-500/50 hover:text-red-400 text-gray-400 px-3.5 py-2 rounded-xl text-sm transition flex items-center gap-1.5"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Delete</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleSaveDraft}
                className="glass-card hover:bg-gray-800 text-gray-300 px-4 py-2 rounded-xl text-sm font-medium transition flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                <span className="hidden sm:inline">Save Draft</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="glass-card hover:bg-gray-800 text-gray-400 px-4 py-2 rounded-xl text-sm font-medium transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleSubmit(onSubmit)}
                className="bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold px-5 py-2 rounded-xl text-sm shadow-md shadow-amber-500/20 transition transform hover:-translate-y-0.5 flex items-center gap-2 cursor-pointer"
              >
                {isPending ? (
                  <span className="inline-block w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>{isEditing ? 'Update Story' : 'Publish Story'}</span>
              </button>
            </div>
          </div>

          {serverError && (
            <div className="p-4 rounded-xl text-sm bg-red-950/40 text-red-300 border border-red-800/60 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          {/* Main Post Editor Card */}
          <div className="glass-card rounded-2xl p-8 space-y-6">
            {/* Story Title */}
            <div>
              <input
                type="text"
                placeholder="Title of your story..."
                {...register('title')}
                className="w-full bg-transparent text-3xl font-serif font-bold text-white focus:outline-none border-b border-gray-800 pb-4 placeholder:text-gray-600 focus:border-amber-500 transition"
              />
              {errors.title && (
                <p className="text-xs text-red-400 mt-2 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.title.message}
                </p>
              )}
            </div>

            {/* Category & Tags Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-2">Category</label>
                <select
                  {...register('categoryId')}
                  className="w-full bg-gray-900 border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 transition"
                >
                  <option value="">Select a category...</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                  {categories.length === 0 && (
                    <>
                      <option value="1">Engineering</option>
                      <option value="2">Design</option>
                      <option value="3">Culture</option>
                    </>
                  )}
                </select>
                {errors.categoryId && (
                  <p className="text-xs text-red-400 mt-1 flex items-center gap-1">
                    <AlertCircle size={12} /> {errors.categoryId.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-400 mb-2">
                  Tags (press Enter or comma)
                </label>
                <input
                  type="text"
                  placeholder="e.g. java, react, gsap"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleAddTag}
                  className="w-full bg-gray-900 border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 transition"
                />
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20"
                      >
                        #{tag}
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(tag)}
                          className="hover:text-amber-200"
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Cover Image Selector */}
            <div className="border border-gray-800/80 rounded-xl p-4 bg-gray-900/40 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-400 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
                  Cover Image Placeholder
                </span>
                <button
                  type="button"
                  onClick={() => setShowCoverPicker(!showCoverPicker)}
                  className="text-xs font-semibold text-amber-400 hover:text-amber-300 transition"
                >
                  {showCoverPicker ? 'Hide Presets' : 'Choose Cover / Presets'}
                </button>
              </div>

              {coverImage && (
                <div className="relative h-36 w-full rounded-lg overflow-hidden group">
                  <img src={coverImage} alt="Cover" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setCoverImage('')}
                    className="absolute top-2 right-2 bg-slate-950/80 text-red-400 p-1.5 rounded-lg text-xs opacity-0 group-hover:opacity-100 transition"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}

              {showCoverPicker && (
                <div className="space-y-3 pt-2 border-t border-gray-800">
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {COVER_PRESETS.map((p, idx) => (
                      <div
                        key={idx}
                        onClick={() => {
                          setCoverImage(p.url);
                          setShowCoverPicker(false);
                        }}
                        className="cursor-pointer rounded-lg overflow-hidden border border-gray-800 hover:border-amber-500 transition group"
                      >
                        <img src={p.url} alt={p.label} className="h-14 w-full object-cover group-hover:scale-105 transition" />
                        <p className="text-[10px] text-center p-1 bg-gray-950 text-gray-400 group-hover:text-white truncate">
                          {p.label}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Or paste direct image URL (https://...)"
                      value={coverImage}
                      onChange={(e) => setCoverImage(e.target.value)}
                      className="flex-1 bg-gray-900 border border-gray-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCoverPicker(false)}
                      className="bg-amber-500 text-slate-950 font-semibold px-3 py-1.5 rounded-xl text-xs"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Story Content & Markdown Toolbar */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-medium text-gray-400">Story Content</label>
                <div className="flex items-center gap-1 bg-gray-900 p-1 rounded-xl border border-gray-800">
                  <button
                    type="button"
                    onClick={() => setEditorMode('write')}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition ${
                      editorMode === 'write' ? 'bg-amber-500 text-slate-950' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    Write
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorMode('split')}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition flex items-center gap-1 ${
                      editorMode === 'split' ? 'bg-amber-500 text-slate-950' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <Columns size={12} /> Split
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorMode('preview')}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition flex items-center gap-1 ${
                      editorMode === 'preview' ? 'bg-amber-500 text-slate-950' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <Eye size={12} /> Preview
                  </button>
                </div>
              </div>

              {/* Formatting Toolbar */}
              {editorMode !== 'preview' && (
                <div className="flex flex-wrap items-center gap-1 p-2 bg-gray-900/80 border border-gray-800 rounded-t-xl border-b-0">
                  <button
                    type="button"
                    onClick={() => insertFormatting('**', '**')}
                    className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition"
                    title="Bold"
                  >
                    <Bold size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting('*', '*')}
                    className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition"
                    title="Italic"
                  >
                    <Italic size={14} />
                  </button>
                  <div className="w-[1px] h-4 bg-gray-800 mx-1" />
                  <button
                    type="button"
                    onClick={() => insertFormatting('# ', '')}
                    className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition"
                    title="H1"
                  >
                    <Heading1 size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting('## ', '')}
                    className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition"
                    title="H2"
                  >
                    <Heading2 size={14} />
                  </button>
                  <div className="w-[1px] h-4 bg-gray-800 mx-1" />
                  <button
                    type="button"
                    onClick={() => insertFormatting('> ', '')}
                    className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition"
                    title="Quote"
                  >
                    <Quote size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting('`', '`')}
                    className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition"
                    title="Inline code"
                  >
                    <Code size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting('- ', '')}
                    className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition"
                    title="Bullet List"
                  >
                    <List size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting('1. ', '')}
                    className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition"
                    title="Numbered List"
                  >
                    <ListOrdered size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting('[', '](https://)')}
                    className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition"
                    title="Link"
                  >
                    <LinkIcon size={14} />
                  </button>
                </div>
              )}

              {/* Editor / Preview Body */}
              <div
                className={`grid ${
                  editorMode === 'split' ? 'grid-cols-1 md:grid-cols-2 gap-4' : 'grid-cols-1'
                }`}
              >
                {editorMode !== 'preview' && (
                  <textarea
                    rows={14}
                    ref={textareaRef}
                    {...register('body')}
                    placeholder="Tell your story here using markdown..."
                    className={`w-full bg-gray-900 border border-gray-800 p-4 text-sm text-white focus:outline-none focus:border-amber-500 leading-relaxed placeholder:text-gray-600 transition ${
                      editorMode === 'write' ? 'rounded-b-xl' : 'rounded-xl'
                    }`}
                  />
                )}

                {editorMode !== 'write' && (
                  <div
                    className={`bg-gray-900/60 border border-gray-800 p-5 overflow-y-auto max-h-[460px] prose prose-invert text-gray-200 text-sm leading-relaxed rounded-xl`}
                  >
                    {bodyValue ? (
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{bodyValue}</ReactMarkdown>
                    ) : (
                      <p className="text-gray-500 italic">Live preview will appear here...</p>
                    )}
                  </div>
                )}
              </div>

              {errors.body && (
                <p className="text-xs text-red-400 mt-2 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.body.message}
                </p>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <Modal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          title="Delete Story?"
        >
          <div className="space-y-4">
            <p className="text-sm text-gray-300">
              Are you sure you want to delete this story? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-800">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="glass-card px-4 py-2 rounded-xl text-sm font-medium text-gray-300 hover:bg-gray-800 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => deleteMutation.mutate()}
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
