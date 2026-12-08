import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Edit3, Loader2, Plus, Trash2 } from 'lucide-react';
import {
  createAdminCategory,
  deleteAdminCategory,
  fetchAdminCategories,
  getAdminErrorMessage,
  SLUG_REGEX,
  slugify,
  updateAdminCategory,
} from '../../lib/admin';
import type { Category } from '../../lib/content';
import { Button } from '../Button';
import { ConfirmDialog } from './ConfirmDialog';

function CategoriesSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading categories"
      className="mt-6 space-y-3"
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="h-16 w-full rounded-[16px] border border-[var(--border-ink)] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none"
        />
      ))}
    </div>
  );
}

export function AdminCategoriesTab() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const [newName, setNewName] = useState('');
  const [adding, setAdding] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const [pendingDelete, setPendingDelete] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setLoadError(null);
      const { data, errorKind } = await fetchAdminCategories();
      if (cancelled) return;

      if (errorKind) {
        setLoadError(getAdminErrorMessage(errorKind));
        setCategories([]);
      } else {
        setCategories(data);
      }
      setLoading(false);
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [retryToken]);

  const generatedNewSlug = slugify(newName);
  const generatedEditSlug = slugify(editName);

  const handleAddCategory = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (adding) return;

    setErrorBanner(null);
    setSuccessBanner(null);

    const trimmed = newName.trim();
    const slug = slugify(trimmed);

    if (!trimmed) {
      setErrorBanner('Please enter a category name.');
      return;
    }
    if (trimmed.length > 100) {
      setErrorBanner('Category name must be 100 characters or fewer.');
      return;
    }
    if (!slug || !SLUG_REGEX.test(slug)) {
      setErrorBanner(
        'Category name must contain letters or numbers to generate a valid slug.'
      );
      return;
    }

    setAdding(true);
    const { data, errorKind } = await createAdminCategory(trimmed, slug);
    setAdding(false);

    if (errorKind || !data) {
      setErrorBanner(
        getAdminErrorMessage(errorKind, {
          uniqueMessage: 'A category with that name or slug already exists.',
        })
      );
      return;
    }

    setCategories((prev) =>
      [...prev, data].sort((a, b) => a.name.localeCompare(b.name))
    );
    setNewName('');
    setSuccessBanner(`Added category "${data.name}".`);
  };

  const startEditing = (category: Category) => {
    setErrorBanner(null);
    setSuccessBanner(null);
    setEditingId(category.id);
    setEditName(category.name);
  };

  const handleSaveRename = async (categoryId: string) => {
    if (savingEdit) return;
    setErrorBanner(null);
    setSuccessBanner(null);

    const trimmed = editName.trim();
    const slug = slugify(trimmed);

    if (!trimmed) {
      setErrorBanner('Please enter a category name.');
      return;
    }
    if (trimmed.length > 100) {
      setErrorBanner('Category name must be 100 characters or fewer.');
      return;
    }
    if (!slug || !SLUG_REGEX.test(slug)) {
      setErrorBanner(
        'Category name must contain letters or numbers to generate a valid slug.'
      );
      return;
    }

    setSavingEdit(true);
    const { data, errorKind } = await updateAdminCategory(
      categoryId,
      trimmed,
      slug
    );
    setSavingEdit(false);

    if (errorKind || !data) {
      setErrorBanner(
        getAdminErrorMessage(errorKind, {
          uniqueMessage: 'A category with that name or slug already exists.',
        })
      );
      return;
    }

    setCategories((prev) =>
      prev
        .map((item) => (item.id === data.id ? data : item))
        .sort((a, b) => a.name.localeCompare(b.name))
    );
    setEditingId(null);
    setEditName('');
    setSuccessBanner(`Renamed category to "${data.name}".`);
  };

  const handleConfirmDelete = useCallback(async () => {
    if (!pendingDelete || deleting) return;
    const target = pendingDelete;

    setDeleting(true);
    setErrorBanner(null);
    setSuccessBanner(null);

    const { data: deleted, errorKind } = await deleteAdminCategory(target.id);
    setDeleting(false);
    setPendingDelete(null);

    if (errorKind || !deleted) {
      setErrorBanner(getAdminErrorMessage(errorKind));
      return;
    }

    setCategories((prev) => prev.filter((item) => item.id !== target.id));
    if (editingId === target.id) {
      setEditingId(null);
      setEditName('');
    }
    setSuccessBanner(
      `Deleted category "${target.name}". Any linked titles are now uncategorised.`
    );
  }, [pendingDelete, deleting, editingId]);

  return (
    <div>
      {/* Add category form */}
      <form
        onSubmit={handleAddCategory}
        noValidate
        className="rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-5 sm:p-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label
              htmlFor="admin-new-category"
              className="block font-heading text-[14px] font-semibold text-[var(--ink)]"
            >
              Add category
            </label>
            <input
              id="admin-new-category"
              type="text"
              value={newName}
              maxLength={100}
              disabled={adding}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="For example, Theology"
              className="mt-1.5 min-h-[44px] w-full rounded-[12px] border border-[var(--border-ink)] bg-[var(--white)] px-3.5 py-2.5 font-sans text-[16px] text-[var(--ink)] placeholder:text-[color-mix(in_srgb,var(--ink)_45%,transparent)] transition-colors duration-[var(--dur-fast)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={adding}
            className="w-full sm:w-auto disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
          >
            {adding ? (
              <>
                <Loader2
                  className="h-4 w-4 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
                <span>Adding...</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 stroke-[2.2]" aria-hidden="true" />
                <span>Add category</span>
              </>
            )}
          </Button>
        </div>

        {newName.trim() && (
          <p className="mt-2 font-sans text-[13px] text-[var(--ink-soft)]">
            Slug:{' '}
            <span className="font-mono text-[var(--ink)]">
              {generatedNewSlug || '—'}
            </span>
          </p>
        )}
      </form>

      {errorBanner && (
        <div
          role="alert"
          className="mt-5 rounded-[12px] border border-red-200 bg-red-50 px-4 py-3 font-sans text-[14px] font-semibold text-red-700"
        >
          {errorBanner}
        </div>
      )}

      {successBanner && (
        <div
          role="status"
          className="mt-5 rounded-[12px] border border-[var(--mint)] bg-[var(--mint-tint)] px-4 py-3 font-sans text-[14px] font-semibold text-[var(--ink)]"
        >
          {successBanner}
        </div>
      )}

      {loading ? (
        <CategoriesSkeleton />
      ) : loadError ? (
        <div
          role="alert"
          className="mt-6 rounded-[20px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-8 text-center"
        >
          <p className="font-sans text-[16px] font-semibold text-[var(--ink)]">
            {loadError}
          </p>
          <div className="mt-4 flex justify-center">
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => setRetryToken((n) => n + 1)}
            >
              <span>Try again</span>
            </Button>
          </div>
        </div>
      ) : categories.length === 0 ? (
        <div className="mt-6 rounded-[20px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-8 sm:p-10 text-center">
          <p className="font-heading text-[18px] font-bold text-[var(--ink)]">
            No categories yet.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="mt-6 grid gap-3 lg:hidden">
            {categories.map((category) => {
              const isEditingRow = editingId === category.id;

              return (
                <article
                  key={category.id}
                  className="rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-4 sm:p-5"
                >
                  {isEditingRow ? (
                    <div className="space-y-3">
                      <div>
                        <label
                          htmlFor={`cat-edit-mobile-${category.id}`}
                          className="block font-heading text-[13px] font-semibold text-[var(--ink)]"
                        >
                          Category name
                        </label>
                        <input
                          id={`cat-edit-mobile-${category.id}`}
                          type="text"
                          value={editName}
                          maxLength={100}
                          disabled={savingEdit}
                          onChange={(e) => setEditName(e.target.value)}
                          className="mt-1.5 min-h-[44px] w-full rounded-[12px] border border-[var(--border-ink)] bg-[var(--white)] px-3.5 py-2 font-sans text-[16px] text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                        />
                        <p className="mt-1 font-sans text-[12px] text-[var(--ink-soft)]">
                          Slug:{' '}
                          <span className="font-mono text-[var(--ink)]">
                            {generatedEditSlug || '—'}
                          </span>
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          variant="primary"
                          size="md"
                          disabled={savingEdit}
                          onClick={() => handleSaveRename(category.id)}
                        >
                          <span>{savingEdit ? 'Saving...' : 'Save'}</span>
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          size="md"
                          disabled={savingEdit}
                          onClick={() => {
                            setEditingId(null);
                            setEditName('');
                          }}
                        >
                          <span>Cancel</span>
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div>
                        <h3 className="font-heading text-[16px] font-bold text-[var(--ink)]">
                          {category.name}
                        </h3>
                        <p className="mt-1 font-mono text-[13px] text-[var(--ink-soft)]">
                          {category.slug}
                        </p>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--border-ink)] pt-3">
                        <button
                          type="button"
                          onClick={() => startEditing(category)}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--border-ink)] bg-[var(--white)] px-3.5 py-2 font-heading text-[13px] font-bold text-[var(--ink)] whitespace-nowrap transition-colors hover:bg-[var(--mint-tint)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                        >
                          <Edit3
                            className="h-3.5 w-3.5 stroke-[2]"
                            aria-hidden="true"
                          />
                          <span>Rename</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(category)}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3.5 py-2 font-heading text-[13px] font-bold text-red-700 whitespace-nowrap transition-colors hover:bg-red-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                        >
                          <Trash2
                            className="h-3.5 w-3.5 stroke-[2]"
                            aria-hidden="true"
                          />
                          <span>Delete</span>
                        </button>
                      </div>
                    </>
                  )}
                </article>
              );
            })}
          </div>

          {/* Desktop Table */}
          <div className="mt-6 hidden lg:block rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] overflow-hidden">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--border-ink)] bg-[var(--mint-surface)] font-heading text-[12px] font-bold uppercase tracking-[0.08em] text-[var(--ink)]">
                  <th scope="col" className="px-5 py-3.5">
                    Name
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Slug
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-ink)]">
                {categories.map((category) => {
                  const isEditingRow = editingId === category.id;

                  return (
                    <tr
                      key={category.id}
                      className="transition-colors hover:bg-[color-mix(in_srgb,var(--mint-surface)_55%,transparent)]"
                    >
                      <td className="px-5 py-3.5">
                        {isEditingRow ? (
                          <input
                            aria-label={`Rename ${category.name}`}
                            type="text"
                            value={editName}
                            maxLength={100}
                            disabled={savingEdit}
                            onChange={(e) => setEditName(e.target.value)}
                            className="min-h-[44px] w-full max-w-[320px] rounded-[10px] border border-[var(--border-ink)] bg-[var(--white)] px-3 py-1.5 font-sans text-[15px] text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                          />
                        ) : (
                          <span className="font-heading text-[15px] font-bold text-[var(--ink)]">
                            {category.name}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[14px] text-[var(--ink-soft)]">
                        {isEditingRow ? generatedEditSlug || '—' : category.slug}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          {isEditingRow ? (
                            <>
                              <button
                                type="button"
                                disabled={savingEdit}
                                onClick={() => handleSaveRename(category.id)}
                                className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--mint)] px-4 py-1.5 font-heading text-[13px] font-bold text-[var(--ink)] whitespace-nowrap transition-colors hover:bg-[color-mix(in_srgb,var(--mint)_88%,var(--ink))] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                              >
                                {savingEdit ? 'Saving...' : 'Save'}
                              </button>
                              <button
                                type="button"
                                disabled={savingEdit}
                                onClick={() => {
                                  setEditingId(null);
                                  setEditName('');
                                }}
                                className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-ink)] bg-[var(--white)] px-4 py-1.5 font-heading text-[13px] font-bold text-[var(--ink)] whitespace-nowrap transition-colors hover:bg-[var(--mint-tint)] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => startEditing(category)}
                                className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-ink)] bg-[var(--white)] px-3.5 py-1.5 font-heading text-[13px] font-bold text-[var(--ink)] whitespace-nowrap transition-colors hover:bg-[var(--mint-tint)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                              >
                                Rename
                              </button>
                              <button
                                type="button"
                                onClick={() => setPendingDelete(category)}
                                className="inline-flex min-h-[44px] items-center rounded-full border border-red-200 bg-red-50 px-3.5 py-1.5 font-heading text-[13px] font-bold text-red-700 whitespace-nowrap transition-colors hover:bg-red-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={pendingDelete ? `Delete "${pendingDelete.name}"?` : ''}
        description="Deleting this category will leave its titles uncategorised."
        confirmLabel={deleting ? 'Deleting...' : 'Delete category'}
        busy={deleting}
        danger
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
