import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import {
  Shield, Plus, Trash2, Edit3, Save,
  FolderOpen, Tag as TagIcon,
} from 'lucide-react';
import { categoriesApi } from '../api/categories';
import { tagsApi } from '../api/tags';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import { getErrorMessage } from '../utils/helpers';
import toast from 'react-hot-toast';

function AdminSection({ title, icon: Icon, children }) {
  return (
    <div
      className="rounded-xl border overflow-hidden"
      style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-surface)' }}
    >
      <div
        className="flex items-center gap-3 px-6 py-4 border-b"
        style={{
          borderColor: 'var(--color-border)',
          backgroundColor: 'var(--color-bg-alt)',
        }}
      >
        <Icon size={20} style={{ color: 'var(--color-accent)' }} />
        <h2 className="text-lg font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
          {title}
        </h2>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

function CrudTable({ items = [], onEdit, onDelete, nameKey = 'name' }) {
  if (items.length === 0) {
    return (
      <p className="text-sm text-center py-6" style={{ color: 'var(--color-text-tertiary)' }}>
        No items yet.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
            <th className="text-left py-2 px-3 font-medium" style={{ color: 'var(--color-text-secondary)' }}>ID</th>
            <th className="text-left py-2 px-3 font-medium" style={{ color: 'var(--color-text-secondary)' }}>Name</th>
            <th className="text-right py-2 px-3 font-medium" style={{ color: 'var(--color-text-secondary)' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr
              key={item.id}
              className="transition-colors hover:bg-[var(--color-bg-alt)]"
              style={{ borderBottom: '1px solid var(--color-border-light)' }}
            >
              <td className="py-3 px-3" style={{ color: 'var(--color-text-tertiary)' }}>{item.id}</td>
              <td className="py-3 px-3 font-medium">{item[nameKey]}</td>
              <td className="py-3 px-3 text-right">
                <div className="flex items-center justify-end gap-1">
                  <button
                    onClick={() => onEdit(item)}
                    className="p-1.5 rounded transition-colors hover:bg-[var(--color-bg-alt)]"
                    aria-label="Edit"
                  >
                    <Edit3 size={14} style={{ color: 'var(--color-text-secondary)' }} />
                  </button>
                  <button
                    onClick={() => onDelete(item)}
                    className="p-1.5 rounded transition-colors hover:bg-[var(--color-error-bg)]"
                    aria-label="Delete"
                  >
                    <Trash2 size={14} style={{ color: 'var(--color-error)' }} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminPanel() {
  const queryClient = useQueryClient();

  // Category state
  const [catName, setCatName] = useState('');
  const [editingCat, setEditingCat] = useState(null);
  const [deletingCat, setDeletingCat] = useState(null);

  // Tag state
  const [tagName, setTagName] = useState('');
  const [editingTag, setEditingTag] = useState(null);
  const [deletingTag, setDeletingTag] = useState(null);

  // Data
  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll(0, 100),
  });
  const { data: tagsData } = useQuery({
    queryKey: ['tags'],
    queryFn: () => tagsApi.getAll(0, 100),
  });

  const categories = categoriesData?.content || [];
  const tags = tagsData?.content || [];

  // ---- Category mutations ----
  const createCatMutation = useMutation({
    mutationFn: (data) => categoriesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setCatName('');
      toast.success('Category created');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const updateCatMutation = useMutation({
    mutationFn: ({ id, data }) => categoriesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setEditingCat(null);
      toast.success('Category updated');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const deleteCatMutation = useMutation({
    mutationFn: (id) => categoriesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setDeletingCat(null);
      toast.success('Category deleted');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  // ---- Tag mutations ----
  const createTagMutation = useMutation({
    mutationFn: (data) => tagsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      setTagName('');
      toast.success('Tag created');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const updateTagMutation = useMutation({
    mutationFn: ({ id, data }) => tagsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      setEditingTag(null);
      toast.success('Tag updated');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  const deleteTagMutation = useMutation({
    mutationFn: (id) => tagsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      setDeletingTag(null);
      toast.success('Tag deleted');
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  });

  return (
    <>
      <Helmet>
        <title>Admin Panel — Inkwell</title>
      </Helmet>

      <div className="container py-12 max-w-4xl">
        {/* Header */}
        <div className="flex items-center gap-3 mb-10">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: 'var(--color-accent-subtle)' }}
          >
            <Shield size={22} style={{ color: 'var(--color-accent)' }} />
          </div>
          <div>
            <h1 className="text-3xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
              Admin Panel
            </h1>
            <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              Manage categories, tags, and site content
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-8">
          {/* ===== Categories ===== */}
          <AdminSection title="Categories" icon={FolderOpen}>
            {/* Add form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!catName.trim()) return;
                createCatMutation.mutate({ name: catName.trim() });
              }}
              className="flex gap-3 mb-6"
            >
              <Input
                placeholder="New category name…"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                className="flex-1"
              />
              <Button
                type="submit"
                variant="accent"
                size="md"
                loading={createCatMutation.isPending}
                disabled={!catName.trim()}
                icon={Plus}
              >
                Add
              </Button>
            </form>

            <CrudTable
              items={categories}
              onEdit={(cat) => setEditingCat(cat)}
              onDelete={(cat) => setDeletingCat(cat)}
            />
          </AdminSection>

          {/* ===== Tags ===== */}
          <AdminSection title="Tags" icon={TagIcon}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!tagName.trim()) return;
                createTagMutation.mutate({ name: tagName.trim() });
              }}
              className="flex gap-3 mb-6"
            >
              <Input
                placeholder="New tag name…"
                value={tagName}
                onChange={(e) => setTagName(e.target.value)}
                className="flex-1"
              />
              <Button
                type="submit"
                variant="accent"
                size="md"
                loading={createTagMutation.isPending}
                disabled={!tagName.trim()}
                icon={Plus}
              >
                Add
              </Button>
            </form>

            <CrudTable
              items={tags}
              onEdit={(tag) => setEditingTag(tag)}
              onDelete={(tag) => setDeletingTag(tag)}
            />
          </AdminSection>
        </div>
      </div>

      {/* ===== Edit Category Modal ===== */}
      <Modal
        isOpen={!!editingCat}
        onClose={() => setEditingCat(null)}
        title="Edit Category"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateCatMutation.mutate({ id: editingCat.id, data: { name: editingCat.name } });
          }}
          className="flex flex-col gap-4"
        >
          <Input
            label="Category Name"
            value={editingCat?.name || ''}
            onChange={(e) => setEditingCat({ ...editingCat, name: e.target.value })}
          />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" size="sm" onClick={() => setEditingCat(null)}>Cancel</Button>
            <Button type="submit" variant="accent" size="sm" loading={updateCatMutation.isPending} icon={Save}>Save</Button>
          </div>
        </form>
      </Modal>

      {/* ===== Delete Category Modal ===== */}
      <Modal
        isOpen={!!deletingCat}
        onClose={() => setDeletingCat(null)}
        title="Delete Category"
      >
        <p className="text-sm mb-6" style={{ color: 'var(--color-text-secondary)' }}>
          Delete category "{deletingCat?.name}"? Posts in this category won't be deleted but will become uncategorized.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" size="sm" onClick={() => setDeletingCat(null)}>Cancel</Button>
          <Button variant="danger" size="sm" loading={deleteCatMutation.isPending} onClick={() => deleteCatMutation.mutate(deletingCat.id)}>
            Delete
          </Button>
        </div>
      </Modal>

      {/* ===== Edit Tag Modal ===== */}
      <Modal
        isOpen={!!editingTag}
        onClose={() => setEditingTag(null)}
        title="Edit Tag"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateTagMutation.mutate({ id: editingTag.id, data: { name: editingTag.name } });
          }}
          className="flex flex-col gap-4"
        >
          <Input
            label="Tag Name"
            value={editingTag?.name || ''}
            onChange={(e) => setEditingTag({ ...editingTag, name: e.target.value })}
          />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" size="sm" onClick={() => setEditingTag(null)}>Cancel</Button>
            <Button type="submit" variant="accent" size="sm" loading={updateTagMutation.isPending} icon={Save}>Save</Button>
          </div>
        </form>
      </Modal>

      {/* ===== Delete Tag Modal ===== */}
      <Modal
        isOpen={!!deletingTag}
        onClose={() => setDeletingTag(null)}
        title="Delete Tag"
      >
        <p className="text-sm mb-6" style={{ color: 'var(--color-text-secondary)' }}>
          Delete tag "{deletingTag?.name}"? This will remove the tag from all associated posts.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" size="sm" onClick={() => setDeletingTag(null)}>Cancel</Button>
          <Button variant="danger" size="sm" loading={deleteTagMutation.isPending} onClick={() => deleteTagMutation.mutate(deletingTag.id)}>
            Delete
          </Button>
        </div>
      </Modal>
    </>
  );
}
