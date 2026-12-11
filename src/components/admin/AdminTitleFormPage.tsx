import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  FileText,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Upload,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  fetchAdminCategories,
  fetchAdminTitleById,
  formatFileSize,
  getAdminErrorMessage,
  insertAdminTitle,
  prepareCoverForUpload,
  removeStorageObject,
  SLUG_REGEX,
  slugify,
  updateAdminTitle,
  uploadStorageObject,
  validateContentFile,
  validateCoverFile,
  type AdminContentItem,
  type AdminContentStatus,
} from '../../lib/admin';
import {
  coverUrl,
  TYPE_LABELS,
  type AccessLevel,
  type Category,
  type ContentType,
} from '../../lib/content';
import { Button } from '../Button';
import { Container } from '../Container';
import { AdminQuizSection } from './AdminQuizSection';
import { ConfirmDialog } from './ConfirmDialog';
import { useAdminPageMeta } from './useAdminPageMeta';

const TYPE_OPTIONS: Array<{ value: ContentType; label: string }> = [
  { value: 'book', label: TYPE_LABELS.book },
  { value: 'audio', label: TYPE_LABELS.audio },
  { value: 'journal', label: TYPE_LABELS.journal },
  { value: 'teaching', label: TYPE_LABELS.teaching },
  { value: 'course', label: TYPE_LABELS.course },
];

const ACCESS_OPTIONS: Array<{ value: AccessLevel; label: string }> = [
  { value: 'free', label: 'Free' },
  { value: 'paid', label: 'Paid' },
  { value: 'members', label: 'Members' },
];

interface FormSnapshot {
  type: ContentType;
  title: string;
  slug: string;
  author: string;
  summary: string;
  description: string;
  categoryId: string;
  accessLevel: AccessLevel;
  allowDownload: boolean;
  featured: boolean;
  status: AdminContentStatus;
}

const DEFAULT_SNAPSHOT: FormSnapshot = {
  type: 'book',
  title: '',
  slug: '',
  author: '',
  summary: '',
  description: '',
  categoryId: '',
  accessLevel: 'free',
  allowDownload: true,
  featured: false,
  status: 'draft',
};

function snapshotFromItem(item: AdminContentItem): FormSnapshot {
  return {
    type: item.type,
    title: item.title,
    slug: item.slug,
    author: item.author ?? '',
    summary: item.summary ?? '',
    description: item.description ?? '',
    categoryId: item.category_id ?? '',
    accessLevel: item.access_level,
    allowDownload: Boolean(item.allow_download),
    featured: Boolean(item.featured),
    status: item.status,
  };
}

function areSnapshotsEqual(a: FormSnapshot, b: FormSnapshot): boolean {
  return (
    a.type === b.type &&
    a.title === b.title &&
    a.slug === b.slug &&
    a.author === b.author &&
    a.summary === b.summary &&
    a.description === b.description &&
    a.categoryId === b.categoryId &&
    a.accessLevel === b.accessLevel &&
    a.allowDownload === b.allowDownload &&
    a.featured === b.featured &&
    a.status === b.status
  );
}

function getFileExtensionLabel(path: string | null): string {
  if (!path) return '';
  const parts = path.split('.');
  return parts.length > 1 ? parts[parts.length - 1].toUpperCase() : 'FILE';
}

export function AdminTitleFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isConfigured } = useAuth();

  useAdminPageMeta(
    isEditing
      ? 'Edit title | Admin | FOL Digital Library'
      : 'New title | Admin | FOL Digital Library'
  );

  const locationState = location.state as { savedMessage?: string } | null;

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);

  const [form, setForm] = useState<FormSnapshot>(DEFAULT_SNAPSHOT);
  const [baseline, setBaseline] = useState<FormSnapshot>(DEFAULT_SNAPSHOT);
  const [slugEditedManually, setSlugEditedManually] = useState(isEditing);
  const [initialWasArchived, setInitialWasArchived] = useState(false);

  const [existingCoverPath, setExistingCoverPath] = useState<string | null>(
    null
  );
  const [existingFilePath, setExistingFilePath] = useState<string | null>(null);
  const [existingPublishedAt, setExistingPublishedAt] = useState<string | null>(
    null
  );
  const [coverImageBroken, setCoverImageBroken] = useState(false);

  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverUploadFile, setCoverUploadFile] = useState<File | null>(null);
  const [preparingCover, setPreparingCover] = useState(false);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);
  const [coverError, setCoverError] = useState<string | null>(null);

  const [contentFile, setContentFile] = useState<File | null>(null);
  const [contentFileError, setContentFileError] = useState<string | null>(null);

  const [fieldErrors, setFieldErrors] = useState<{
    title?: string;
    slug?: string;
    author?: string;
    summary?: string;
    description?: string;
  }>({});

  const [saving, setSaving] = useState(false);
  const [uploadStepLabel, setUploadStepLabel] = useState<string | null>(null);
  const [activeUploadInfo, setActiveUploadInfo] = useState<{
    label: string;
    fileName: string;
    fileSize: number;
  } | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(
    locationState?.savedMessage ?? null
  );
  const [cleanupWarning, setCleanupWarning] = useState<string | null>(null);

  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false);
  const [publishNoFileConfirmOpen, setPublishNoFileConfirmOpen] =
    useState(false);
  const [quizDirty, setQuizDirty] = useState(false);

  const newTitleIdRef = useRef<string>(crypto.randomUUID());
  const coverInputRef = useRef<HTMLInputElement>(null);
  const contentInputRef = useRef<HTMLInputElement>(null);
  const coverSelectSeqRef = useRef<number>(0);

  // Create & revoke local preview URL cleanly when selecting a cover image
  useEffect(() => {
    if (!coverFile) {
      setCoverPreviewUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(coverFile);
    setCoverPreviewUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [coverFile]);

  // Load categories (and item if editing)
  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!isConfigured) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setLoadError(null);

      const categoriesPromise = fetchAdminCategories();

      if (id) {
        const [catsResult, itemResult] = await Promise.all([
          categoriesPromise,
          fetchAdminTitleById(id),
        ]);
        if (cancelled) return;

        setCategories(catsResult.data);

        if (itemResult.errorKind || !itemResult.data) {
          setLoadError(
            getAdminErrorMessage(itemResult.errorKind, {
              notFoundMessage: 'This title could not be found.',
            })
          );
        } else {
          const snap = snapshotFromItem(itemResult.data);
          setForm(snap);
          setBaseline(snap);
          setSlugEditedManually(true);
          setInitialWasArchived(itemResult.data.status === 'archived');
          setExistingCoverPath(itemResult.data.cover_path);
          setExistingFilePath(itemResult.data.file_path);
          setExistingPublishedAt(itemResult.data.published_at ?? null);
          setCoverImageBroken(false);
        }
      } else {
        const catsResult = await categoriesPromise;
        if (cancelled) return;
        setCategories(catsResult.data);
        setForm(DEFAULT_SNAPSHOT);
        setBaseline(DEFAULT_SNAPSHOT);
        setSlugEditedManually(false);
        setInitialWasArchived(false);
        setExistingCoverPath(null);
        setExistingFilePath(null);
        setExistingPublishedAt(null);
        newTitleIdRef.current = crypto.randomUUID();
      }

      setLoading(false);
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [id, isConfigured]);

  const isDirty = useMemo(() => {
    return (
      !areSnapshotsEqual(form, baseline) ||
      Boolean(coverFile) ||
      Boolean(contentFile) ||
      quizDirty
    );
  }, [form, baseline, coverFile, contentFile, quizDirty]);

  // Browser tab / refresh unsaved changes & active upload warning
  useEffect(() => {
    if (!isDirty && !saving) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isDirty, saving]);

  const handleRequestLeave = () => {
    if (saving) return;
    if (isDirty) {
      setLeaveConfirmOpen(true);
    } else {
      navigate('/admin?tab=titles');
    }
  };

  const handleTitleChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      title: value,
      slug: slugEditedManually ? prev.slug : slugify(value),
    }));
  };

  const handleSlugChange = (value: string) => {
    setSlugEditedManually(true);
    setForm((prev) => ({
      ...prev,
      slug: value.toLowerCase(),
    }));
  };

  const handleCoverSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setCoverError(null);
    setSaveError(null);

    if (!file) {
      return;
    }

    const check = validateCoverFile(file);
    if (!check.valid) {
      setCoverError(check.error);
      if (coverInputRef.current) {
        coverInputRef.current.value = '';
      }
      return;
    }

    const selectionSeq = ++coverSelectSeqRef.current;
    setCoverFile(file);
    setCoverUploadFile(null);
    setPreparingCover(true);
    setCoverImageBroken(false);

    const prepared = await prepareCoverForUpload(file);
    if (coverSelectSeqRef.current !== selectionSeq) {
      return;
    }

    setCoverUploadFile(prepared);
    setPreparingCover(false);
  };

  const handleContentFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setContentFileError(null);
    setSaveError(null);

    if (!file) {
      return;
    }

    const check = validateContentFile(file);
    if (!check.valid) {
      setContentFileError(check.error);
      if (contentInputRef.current) {
        contentInputRef.current.value = '';
      }
      return;
    }

    setContentFile(file);
  };

  const validateBeforeSave = () => {
    setSaveError(null);
    setSaveSuccess(null);
    setCleanupWarning(null);
    setCoverError(null);
    setContentFileError(null);

    const trimmedTitle = form.title.trim();
    const trimmedSlug = form.slug.trim();
    const trimmedAuthor = form.author.trim();
    const trimmedSummary = form.summary.trim();
    const trimmedDescription = form.description.trim();

    const errors: typeof fieldErrors = {};

    if (!trimmedTitle) {
      errors.title = 'Please enter a title.';
    } else if (trimmedTitle.length > 200) {
      errors.title = 'Title must be 200 characters or fewer.';
    }

    if (!trimmedSlug) {
      errors.slug = 'Please enter a slug.';
    } else if (!SLUG_REGEX.test(trimmedSlug)) {
      errors.slug =
        'Use lowercase letters, numbers and hyphens only (for example "grace-and-truth").';
    }

    if (trimmedAuthor.length > 200) {
      errors.author = 'Author must be 200 characters or fewer.';
    }

    if (form.summary.length > 500) {
      errors.summary = 'Summary must be 500 characters or fewer.';
    }

    if (form.description.length > 5000) {
      errors.description = 'Description must be 5000 characters or fewer.';
    }

    let coverValidationExt: string | null = null;
    if (coverFile) {
      const coverCheck = validateCoverFile(coverFile);
      if (!coverCheck.valid || !coverCheck.ext) {
        setCoverError(coverCheck.error ?? 'Please choose a valid cover image.');
      } else {
        coverValidationExt = coverCheck.ext;
      }
    }

    let fileValidationExt: string | null = null;
    if (contentFile) {
      const fileCheck = validateContentFile(contentFile);
      if (!fileCheck.valid || !fileCheck.ext) {
        setContentFileError(
          fileCheck.error ?? 'Please choose a valid content file.'
        );
      } else {
        fileValidationExt = fileCheck.ext;
      }
    }

    setFieldErrors(errors);

    if (
      Object.keys(errors).length > 0 ||
      (coverFile && !coverValidationExt) ||
      (contentFile && !fileValidationExt)
    ) {
      setSaveError('Please fix the highlighted fields before saving.');
      return null;
    }

    if (!user?.id) {
      setSaveError("You don't have permission to do that.");
      return null;
    }

    return {
      userId: user.id,
      trimmedTitle,
      trimmedSlug,
      trimmedAuthor,
      trimmedSummary,
      trimmedDescription,
      coverValidationExt,
      fileValidationExt,
    };
  };

  const executeSave = async () => {
    if (saving || !isConfigured) return;

    const validated = validateBeforeSave();
    if (!validated) return;

    const {
      userId,
      trimmedTitle,
      trimmedSlug,
      trimmedAuthor,
      trimmedSummary,
      trimmedDescription,
      coverValidationExt,
      fileValidationExt,
    } = validated;

    const targetId = id ?? newTitleIdRef.current;
    const previousCoverPath = existingCoverPath;
    const previousFilePath = existingFilePath;

    let uploadedCoverPath: string | null = null;
    let uploadedFilePath: string | null = null;

    setSaving(true);

    try {
      // 1. Upload newly selected cover image first (WebP resized <= 1000px)
      if (coverFile && coverValidationExt) {
        const preparedCover =
          coverUploadFile ?? (await prepareCoverForUpload(coverFile));
        const finalCoverExt =
          preparedCover.type === 'image/webp' ? 'webp' : coverValidationExt;
        const step = 'Uploading cover…';
        setUploadStepLabel(step);
        setActiveUploadInfo({
          label: step,
          fileName: preparedCover.name,
          fileSize: preparedCover.size,
        });

        const storagePath = `${crypto.randomUUID()}.${finalCoverExt}`;
        const coverResult = await uploadStorageObject(
          'covers',
          storagePath,
          preparedCover
        );
        if (coverResult.errorKind || !coverResult.path) {
          setSaveError(getAdminErrorMessage(coverResult.errorKind));
          return;
        }
        uploadedCoverPath = coverResult.path;
      }

      // 2. Upload newly selected content file next (at {titleId}/{uuid}.{ext})
      if (contentFile && fileValidationExt) {
        const step = 'Uploading file…';
        setUploadStepLabel(step);
        setActiveUploadInfo({
          label: step,
          fileName: contentFile.name,
          fileSize: contentFile.size,
        });

        const storagePath = `${targetId}/${crypto.randomUUID()}.${fileValidationExt}`;
        const fileResult = await uploadStorageObject(
          'content-files',
          storagePath,
          contentFile
        );
        if (fileResult.errorKind || !fileResult.path) {
          if (uploadedCoverPath) {
            await removeStorageObject('covers', uploadedCoverPath);
          }
          setSaveError(getAdminErrorMessage(fileResult.errorKind));
          return;
        }
        uploadedFilePath = fileResult.path;
      }

      // 3. Save database row
      setUploadStepLabel('Saving title…');
      setActiveUploadInfo(null);
      const nextCoverPath = uploadedCoverPath ?? previousCoverPath;
      const nextFilePath = uploadedFilePath ?? previousFilePath;
      const nextPublishedAt =
        form.status === 'published'
          ? existingPublishedAt || new Date().toISOString()
          : existingPublishedAt;

      const rowPayload = {
        type: form.type,
        title: trimmedTitle,
        slug: trimmedSlug,
        author: trimmedAuthor || null,
        summary: trimmedSummary || null,
        description: trimmedDescription || null,
        category_id: form.categoryId || null,
        cover_path: nextCoverPath,
        file_path: nextFilePath,
        access_level: form.accessLevel,
        allow_download: form.allowDownload,
        featured: form.featured,
        status: form.status,
        published_at: nextPublishedAt,
      };

      const saveResult = id
        ? await updateAdminTitle(id, rowPayload)
        : await insertAdminTitle({
            id: targetId,
            created_by: userId,
            ...rowPayload,
          });

      // 4. If DB row save fails, delete any files uploaded in this attempt
      if (saveResult.errorKind || !saveResult.data) {
        await Promise.all([
          uploadedCoverPath
            ? removeStorageObject('covers', uploadedCoverPath)
            : Promise.resolve(true),
          uploadedFilePath
            ? removeStorageObject('content-files', uploadedFilePath)
            : Promise.resolve(true),
        ]);

        if (saveResult.errorKind === 'unique') {
          const msg =
            'That web address is already used. Please change the slug.';
          setFieldErrors((prev) => ({ ...prev, slug: msg }));
          setSaveError(msg);
        } else {
          setSaveError(getAdminErrorMessage(saveResult.errorKind));
        }
        return;
      }

      // 5. Row saved successfully — delete old replaced storage objects
      const cleanupResults = await Promise.all([
        uploadedCoverPath &&
        previousCoverPath &&
        previousCoverPath !== uploadedCoverPath
          ? removeStorageObject('covers', previousCoverPath)
          : Promise.resolve(true),
        uploadedFilePath &&
        previousFilePath &&
        previousFilePath !== uploadedFilePath
          ? removeStorageObject('content-files', previousFilePath)
          : Promise.resolve(true),
      ]);

      if (cleanupResults.some((ok) => !ok)) {
        setCleanupWarning(
          'Title saved, though the previous file could not be removed from storage.'
        );
      }

      const savedRow = saveResult.data;
      const nextSnapshot = snapshotFromItem(savedRow);

      setForm(nextSnapshot);
      setBaseline(nextSnapshot);
      setInitialWasArchived(savedRow.status === 'archived');
      setExistingCoverPath(savedRow.cover_path);
      setExistingFilePath(savedRow.file_path);
      setExistingPublishedAt(savedRow.published_at ?? nextPublishedAt);
      setCoverFile(null);
      setCoverUploadFile(null);
      setContentFile(null);
      if (coverInputRef.current) coverInputRef.current.value = '';
      if (contentInputRef.current) contentInputRef.current.value = '';

      if (!id) {
        navigate(`/admin/titles/${savedRow.id}`, {
          replace: true,
          state: { savedMessage: 'Title created.' },
        });
        setSaveSuccess('Title created.');
      } else {
        setSaveSuccess('Changes saved.');
      }
    } finally {
      setSaving(false);
      setUploadStepLabel(null);
      setActiveUploadInfo(null);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving || preparingCover || !isConfigured) return;

    const validated = validateBeforeSave();
    if (!validated) return;

    if (form.status === 'published' && !existingFilePath && !contentFile) {
      setPublishNoFileConfirmOpen(true);
      return;
    }

    await executeSave();
  };

  if (!isConfigured) {
    return (
      <section className="min-h-[calc(100vh-var(--nav-height))] bg-[var(--white)] py-16 text-[var(--ink)]">
        <Container>
          <p
            role="alert"
            className="font-sans text-[16px] font-semibold text-[var(--ink)]"
          >
            The database is not connected.
          </p>
        </Container>
      </section>
    );
  }

  const publicExistingCover = coverUrl(existingCoverPath);
  const displayedCoverSrc =
    coverPreviewUrl ||
    (!coverImageBroken && publicExistingCover ? publicExistingCover : null);

  return (
    <section
      aria-labelledby="admin-title-form-heading"
      className="min-h-[calc(100vh-var(--nav-height))] bg-[var(--white)] py-10 sm:py-14 text-[var(--ink)]"
    >
      <Container>
        <div>
          <button
            type="button"
            onClick={handleRequestLeave}
            disabled={saving}
            className="inline-flex min-h-[44px] items-center gap-2 font-sans text-[14px] font-semibold text-[var(--mint-deep)] underline underline-offset-4 hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
          >
            <ArrowLeft className="h-4 w-4 stroke-[2]" aria-hidden="true" />
            <span>Back to titles</span>
          </button>
        </div>

        <div className="mt-5">
          <p className="font-sans text-[13px] font-bold uppercase tracking-[0.16em] text-[var(--ink)]">
            ADMIN
          </p>
          <h1
            id="admin-title-form-heading"
            className="mt-2 font-heading text-[2rem] leading-[1.1] sm:text-[2.35rem] font-bold tracking-[-0.025em] text-[var(--ink)] text-balance"
          >
            {isEditing ? 'Edit title' : 'New title'}
          </h1>
        </div>

        {loading ? (
          <div
            aria-busy="true"
            aria-label="Loading title form"
            className="mt-8 max-w-[820px] space-y-5"
          >
            <div className="h-12 w-full rounded-[12px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
            <div className="h-12 w-full rounded-[12px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
            <div className="h-28 w-full rounded-[12px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
            <div className="h-40 w-full rounded-[12px] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none" />
          </div>
        ) : loadError ? (
          <div
            role="alert"
            className="mt-8 max-w-[600px] rounded-[20px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-7"
          >
            <p className="font-sans text-[16px] font-semibold text-[var(--ink)]">
              {loadError}
            </p>
            <div className="mt-5">
              <Button variant="primary" size="md" to="/admin?tab=titles">
                <ArrowLeft className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                <span>Back to titles</span>
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-8 max-w-[860px] space-y-8">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="space-y-8"
            >
            {saveError && (
              <div
                role="alert"
                className="rounded-[12px] border border-red-200 bg-red-50 px-4 py-3 font-sans text-[14px] font-semibold text-red-700"
              >
                {saveError}
              </div>
            )}

            {cleanupWarning && (
              <div
                role="alert"
                className="rounded-[12px] border border-amber-300 bg-amber-50 px-4 py-3 font-sans text-[14px] font-semibold text-amber-900"
              >
                {cleanupWarning}
              </div>
            )}

            {saveSuccess && (
              <div
                role="status"
                className="flex items-center gap-2.5 rounded-[12px] border border-[var(--mint)] bg-[var(--mint-tint)] px-4 py-3 font-sans text-[14px] font-semibold text-[var(--ink)]"
              >
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[var(--mint-deep)]"
                  aria-hidden="true"
                />
                <span>{saveSuccess}</span>
              </div>
            )}

            {/* Main details card */}
            <div className="rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-5 sm:p-7 space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="title-type"
                    className="block font-heading text-[14px] font-semibold text-[var(--ink)]"
                  >
                    Type
                  </label>
                  <div className="relative mt-1.5">
                    <select
                      id="title-type"
                      value={form.type}
                      disabled={saving}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          type: e.target.value as ContentType,
                        }))
                      }
                      className="min-h-[44px] w-full appearance-none rounded-[12px] border border-[var(--border-ink)] bg-[var(--white)] pl-3.5 pr-10 py-2.5 font-sans text-[16px] text-[var(--ink)] transition-colors duration-[var(--dur-fast)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                    >
                      {TYPE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 stroke-[2] text-[var(--ink)]"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="title-category"
                    className="block font-heading text-[14px] font-semibold text-[var(--ink)]"
                  >
                    Category{' '}
                    <span className="font-sans font-normal text-[var(--ink-soft)]">
                      (optional)
                    </span>
                  </label>
                  <div className="relative mt-1.5">
                    <select
                      id="title-category"
                      value={form.categoryId}
                      disabled={saving}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          categoryId: e.target.value,
                        }))
                      }
                      className="min-h-[44px] w-full appearance-none rounded-[12px] border border-[var(--border-ink)] bg-[var(--white)] pl-3.5 pr-10 py-2.5 font-sans text-[16px] text-[var(--ink)] transition-colors duration-[var(--dur-fast)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                    >
                      <option value="">Uncategorised</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 stroke-[2] text-[var(--ink)]"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <label
                    htmlFor="title-name"
                    className="block font-heading text-[14px] font-semibold text-[var(--ink)]"
                  >
                    Title
                  </label>
                  <span className="font-sans text-[12px] font-semibold text-[var(--ink-soft)] tabular-nums">
                    {form.title.length} / 200
                  </span>
                </div>
                <input
                  id="title-name"
                  type="text"
                  value={form.title}
                  maxLength={200}
                  disabled={saving}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  aria-invalid={fieldErrors.title ? true : undefined}
                  aria-describedby={
                    fieldErrors.title ? 'title-name-error' : undefined
                  }
                  className={`mt-1.5 min-h-[44px] w-full rounded-[12px] border bg-[var(--white)] px-3.5 py-2.5 font-sans text-[16px] text-[var(--ink)] transition-colors duration-[var(--dur-fast)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60 ${
                    fieldErrors.title
                      ? 'border-red-600'
                      : 'border-[var(--border-ink)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)]'
                  }`}
                />
                {fieldErrors.title && (
                  <p
                    id="title-name-error"
                    role="alert"
                    className="mt-1.5 font-sans text-[13px] font-semibold text-red-700"
                  >
                    {fieldErrors.title}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="title-slug"
                    className="block font-heading text-[14px] font-semibold text-[var(--ink)]"
                  >
                    Slug
                  </label>
                  {slugEditedManually && form.title.trim() && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => {
                        setSlugEditedManually(false);
                        setForm((prev) => ({
                          ...prev,
                          slug: slugify(prev.title),
                        }));
                      }}
                      className="inline-flex min-h-[32px] items-center gap-1 font-sans text-[12px] font-semibold text-[var(--mint-deep)] hover:underline cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
                    >
                      <RefreshCw className="h-3 w-3" aria-hidden="true" />
                      <span>Generate from title</span>
                    </button>
                  )}
                </div>
                <input
                  id="title-slug"
                  type="text"
                  value={form.slug}
                  disabled={saving}
                  onChange={(e) => handleSlugChange(e.target.value)}
                  placeholder="for-example-my-book-title"
                  aria-invalid={fieldErrors.slug ? true : undefined}
                  aria-describedby={
                    fieldErrors.slug ? 'title-slug-error' : 'title-slug-hint'
                  }
                  className={`mt-1.5 min-h-[44px] w-full rounded-[12px] border bg-[var(--white)] px-3.5 py-2.5 font-mono text-[15px] text-[var(--ink)] placeholder:font-sans placeholder:text-[color-mix(in_srgb,var(--ink)_45%,transparent)] transition-colors duration-[var(--dur-fast)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60 ${
                    fieldErrors.slug
                      ? 'border-red-600'
                      : 'border-[var(--border-ink)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)]'
                  }`}
                />
                <p
                  id="title-slug-hint"
                  className="mt-1 font-sans text-[13px] text-[var(--ink-soft)]"
                >
                  Lowercase letters, numbers and hyphens only. Used in /library/
                  {form.slug || 'slug'}.
                </p>
                {fieldErrors.slug && (
                  <p
                    id="title-slug-error"
                    role="alert"
                    className="mt-1 font-sans text-[13px] font-semibold text-red-700"
                  >
                    {fieldErrors.slug}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="title-author"
                  className="block font-heading text-[14px] font-semibold text-[var(--ink)]"
                >
                  Author{' '}
                  <span className="font-sans font-normal text-[var(--ink-soft)]">
                    (optional)
                  </span>
                </label>
                <input
                  id="title-author"
                  type="text"
                  value={form.author}
                  maxLength={200}
                  disabled={saving}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, author: e.target.value }))
                  }
                  aria-invalid={fieldErrors.author ? true : undefined}
                  aria-describedby={
                    fieldErrors.author ? 'title-author-error' : undefined
                  }
                  className={`mt-1.5 min-h-[44px] w-full rounded-[12px] border bg-[var(--white)] px-3.5 py-2.5 font-sans text-[16px] text-[var(--ink)] transition-colors duration-[var(--dur-fast)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60 ${
                    fieldErrors.author
                      ? 'border-red-600'
                      : 'border-[var(--border-ink)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)]'
                  }`}
                />
                {fieldErrors.author && (
                  <p
                    id="title-author-error"
                    role="alert"
                    className="mt-1.5 font-sans text-[13px] font-semibold text-red-700"
                  >
                    {fieldErrors.author}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <label
                    htmlFor="title-summary"
                    className="block font-heading text-[14px] font-semibold text-[var(--ink)]"
                  >
                    Summary{' '}
                    <span className="font-sans font-normal text-[var(--ink-soft)]">
                      (optional)
                    </span>
                  </label>
                  <span
                    aria-live="polite"
                    className={`font-sans text-[12px] font-semibold tabular-nums ${
                      form.summary.length > 500
                        ? 'text-red-700'
                        : 'text-[var(--ink-soft)]'
                    }`}
                  >
                    {form.summary.length} / 500
                  </span>
                </div>
                <textarea
                  id="title-summary"
                  rows={3}
                  value={form.summary}
                  maxLength={500}
                  disabled={saving}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, summary: e.target.value }))
                  }
                  aria-invalid={fieldErrors.summary ? true : undefined}
                  aria-describedby={
                    fieldErrors.summary ? 'title-summary-error' : undefined
                  }
                  className={`mt-1.5 w-full rounded-[12px] border bg-[var(--white)] px-3.5 py-2.5 font-sans text-[16px] leading-[1.55] text-[var(--ink)] transition-colors duration-[var(--dur-fast)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60 ${
                    fieldErrors.summary
                      ? 'border-red-600'
                      : 'border-[var(--border-ink)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)]'
                  }`}
                />
                {fieldErrors.summary && (
                  <p
                    id="title-summary-error"
                    role="alert"
                    className="mt-1.5 font-sans text-[13px] font-semibold text-red-700"
                  >
                    {fieldErrors.summary}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <label
                    htmlFor="title-description"
                    className="block font-heading text-[14px] font-semibold text-[var(--ink)]"
                  >
                    Description{' '}
                    <span className="font-sans font-normal text-[var(--ink-soft)]">
                      (optional)
                    </span>
                  </label>
                  <span
                    aria-live="polite"
                    className={`font-sans text-[12px] font-semibold tabular-nums ${
                      form.description.length > 5000
                        ? 'text-red-700'
                        : 'text-[var(--ink-soft)]'
                    }`}
                  >
                    {form.description.length} / 5000
                  </span>
                </div>
                <textarea
                  id="title-description"
                  rows={6}
                  value={form.description}
                  maxLength={5000}
                  disabled={saving}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  aria-invalid={fieldErrors.description ? true : undefined}
                  aria-describedby={
                    fieldErrors.description
                      ? 'title-description-error'
                      : undefined
                  }
                  className={`mt-1.5 w-full rounded-[12px] border bg-[var(--white)] px-3.5 py-2.5 font-sans text-[16px] leading-[1.6] text-[var(--ink)] transition-colors duration-[var(--dur-fast)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60 ${
                    fieldErrors.description
                      ? 'border-red-600'
                      : 'border-[var(--border-ink)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)]'
                  }`}
                />
                {fieldErrors.description && (
                  <p
                    id="title-description-error"
                    role="alert"
                    className="mt-1.5 font-sans text-[13px] font-semibold text-red-700"
                  >
                    {fieldErrors.description}
                  </p>
                )}
              </div>
            </div>

            {/* Access, Toggles & Status */}
            <div className="rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-5 sm:p-7 space-y-6">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="title-access"
                    className="block font-heading text-[14px] font-semibold text-[var(--ink)]"
                  >
                    Access level
                  </label>
                  <div className="relative mt-1.5">
                    <select
                      id="title-access"
                      value={form.accessLevel}
                      disabled={saving}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          accessLevel: e.target.value as AccessLevel,
                        }))
                      }
                      className="min-h-[44px] w-full appearance-none rounded-[12px] border border-[var(--border-ink)] bg-[var(--white)] pl-3.5 pr-10 py-2.5 font-sans text-[16px] text-[var(--ink)] transition-colors duration-[var(--dur-fast)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                    >
                      {ACCESS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 stroke-[2] text-[var(--ink)]"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-1.5 font-sans text-[13px] text-[var(--ink-soft)]">
                    Paid and members files stay locked until memberships are
                    available.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="title-status"
                    className="block font-heading text-[14px] font-semibold text-[var(--ink)]"
                  >
                    Status
                  </label>
                  <div className="relative mt-1.5">
                    <select
                      id="title-status"
                      value={form.status}
                      disabled={saving}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          status: e.target.value as AdminContentStatus,
                        }))
                      }
                      className="min-h-[44px] w-full appearance-none rounded-[12px] border border-[var(--border-ink)] bg-[var(--white)] pl-3.5 pr-10 py-2.5 font-sans text-[16px] text-[var(--ink)] transition-colors duration-[var(--dur-fast)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      {initialWasArchived && (
                        <option value="archived">Archived</option>
                      )}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 stroke-[2] text-[var(--ink)]"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-8 pt-1">
                <label
                  htmlFor="title-allow-download"
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-3"
                >
                  <input
                    id="title-allow-download"
                    type="checkbox"
                    checked={form.allowDownload}
                    disabled={saving}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        allowDownload: e.target.checked,
                      }))
                    }
                    className="h-5 w-5 shrink-0 cursor-pointer rounded border border-[var(--ink)] accent-[var(--mint-deep)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60"
                  />
                  <span className="font-heading text-[14px] font-semibold text-[var(--ink)]">
                    Allow download
                  </span>
                </label>

                <label
                  htmlFor="title-featured"
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-3"
                >
                  <input
                    id="title-featured"
                    type="checkbox"
                    checked={form.featured}
                    disabled={saving}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        featured: e.target.checked,
                      }))
                    }
                    className="h-5 w-5 shrink-0 cursor-pointer rounded border border-[var(--ink)] accent-[var(--mint-deep)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60"
                  />
                  <span className="font-heading text-[14px] font-semibold text-[var(--ink)]">
                    Featured
                  </span>
                </label>
              </div>
            </div>

            {/* Cover & Content File Uploads */}
            <div className="rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-5 sm:p-7 space-y-6">
              {/* Cover Upload */}
              <div>
                <p className="font-heading text-[14px] font-semibold text-[var(--ink)]">
                  Cover image
                </p>
                <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start">
                  <div className="h-[150px] w-[100px] shrink-0 overflow-hidden rounded-[12px] border border-[var(--border-ink)] bg-[var(--mint-tint)] flex items-center justify-center">
                    {displayedCoverSrc ? (
                      <img
                        src={displayedCoverSrc}
                        alt={form.title || 'Cover preview'}
                        referrerPolicy="no-referrer"
                        onError={() => setCoverImageBroken(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageIcon
                        className="h-6 w-6 text-[var(--ink)]"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <label
                        htmlFor="title-cover-input"
                        className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--ink)] bg-[var(--white)] px-4 py-2 font-heading text-[13px] font-bold text-[var(--ink)] transition-colors hover:bg-[var(--mint-tint)] focus-within:outline-2 focus-within:outline-offset-3 focus-within:outline-[var(--ink)] ${
                          saving
                            ? 'cursor-not-allowed opacity-60'
                            : 'cursor-pointer'
                        }`}
                      >
                        <Upload
                          className="h-4 w-4 stroke-[2]"
                          aria-hidden="true"
                        />
                        <span>
                          {existingCoverPath || coverFile
                            ? 'Replace cover'
                            : 'Choose cover'}
                        </span>
                        <input
                          ref={coverInputRef}
                          id="title-cover-input"
                          type="file"
                          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                          disabled={saving}
                          onChange={handleCoverSelect}
                          className="sr-only"
                        />
                      </label>

                      {coverFile && (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => {
                            coverSelectSeqRef.current += 1;
                            setCoverFile(null);
                            setCoverUploadFile(null);
                            setPreparingCover(false);
                            setCoverError(null);
                            if (coverInputRef.current) {
                              coverInputRef.current.value = '';
                            }
                          }}
                          className="inline-flex min-h-[44px] items-center px-3 font-sans text-[13px] font-semibold text-[var(--ink-soft)] underline underline-offset-4 hover:text-[var(--ink)] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                        >
                          Remove selection
                        </button>
                      )}
                    </div>

                    <p className="font-sans text-[13px] text-[var(--ink-soft)]">
                      JPG, PNG or WebP, max 5 MB.
                    </p>

                    {coverFile && (
                      <div className="space-y-1">
                        <p className="font-sans text-[13px] font-semibold text-[var(--ink)] tabular-nums break-all">
                          Selected: {coverFile.name} ({formatFileSize(coverFile.size)})
                        </p>
                        {preparingCover ? (
                          <p className="font-sans text-[13px] text-[var(--ink-soft)]">
                            Preparing WebP cover…
                          </p>
                        ) : (
                          coverUploadFile && (
                            <p className="font-sans text-[13px] font-semibold text-[var(--mint-deep)] tabular-nums">
                              Cover will upload as{' '}
                              {Math.max(
                                1,
                                Math.round(coverUploadFile.size / 1024)
                              )}{' '}
                              KB
                            </p>
                          )
                        )}
                      </div>
                    )}

                    {!coverFile && existingCoverPath && (
                      <p className="font-sans text-[13px] text-[var(--mint-deep)] font-semibold">
                        Current cover uploaded (
                        {getFileExtensionLabel(existingCoverPath)}).
                      </p>
                    )}

                    {coverError && (
                      <p
                        role="alert"
                        className="font-sans text-[13px] font-semibold text-red-700"
                      >
                        {coverError}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="border-t border-[var(--border-ink)] pt-6">
                <p className="font-heading text-[14px] font-semibold text-[var(--ink)]">
                  Title file
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                  <label
                    htmlFor="title-content-file-input"
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--ink)] bg-[var(--white)] px-4 py-2 font-heading text-[13px] font-bold text-[var(--ink)] transition-colors hover:bg-[var(--mint-tint)] focus-within:outline-2 focus-within:outline-offset-3 focus-within:outline-[var(--ink)] ${
                      saving ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
                    }`}
                  >
                    <Upload className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                    <span>
                      {existingFilePath || contentFile
                        ? 'Replace file'
                        : 'Choose file'}
                    </span>
                    <input
                      ref={contentInputRef}
                      id="title-content-file-input"
                      type="file"
                      accept=".pdf,.epub,.mp3,.m4a,.wav,.zip"
                      disabled={saving}
                      onChange={handleContentFileSelect}
                      className="sr-only"
                    />
                  </label>

                  {contentFile && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => {
                        setContentFile(null);
                        setContentFileError(null);
                        if (contentInputRef.current) {
                          contentInputRef.current.value = '';
                        }
                      }}
                      className="inline-flex min-h-[44px] items-center px-3 font-sans text-[13px] font-semibold text-[var(--ink-soft)] underline underline-offset-4 hover:text-[var(--ink)] cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
                    >
                      Remove selection
                    </button>
                  )}
                </div>

                <p className="mt-2 font-sans text-[13px] text-[var(--ink-soft)]">
                  Accepted: PDF, EPUB, MP3, M4A, WAV, ZIP.
                </p>

                {contentFile && (
                  <div className="mt-3 flex items-center gap-2.5 rounded-[12px] border border-[var(--border-ink)] bg-[var(--mint-surface)] px-3.5 py-2.5">
                    <FileText
                      className="h-4 w-4 shrink-0 text-[var(--mint-deep)]"
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1 font-sans text-[14px] font-semibold text-[var(--ink)] truncate">
                      {contentFile.name}
                    </span>
                    <span className="shrink-0 font-sans text-[13px] text-[var(--ink-soft)] tabular-nums">
                      {formatFileSize(contentFile.size)}
                    </span>
                  </div>
                )}

                {!contentFile && existingFilePath && (
                  <div className="mt-3 flex items-center gap-2.5 rounded-[12px] border border-[var(--border-ink)] bg-[var(--mint-surface)] px-3.5 py-2.5">
                    <FileText
                      className="h-4 w-4 shrink-0 text-[var(--mint-deep)]"
                      aria-hidden="true"
                    />
                    <span className="font-sans text-[14px] font-semibold text-[var(--ink)]">
                      Current file attached (
                      {getFileExtensionLabel(existingFilePath)})
                    </span>
                  </div>
                )}

                {contentFileError && (
                  <p
                    role="alert"
                    className="mt-2 font-sans text-[13px] font-semibold text-red-700"
                  >
                    {contentFileError}
                  </p>
                )}

                {saving && uploadStepLabel && (
                  <div
                    role="status"
                    className="mt-4 rounded-[14px] border border-[var(--mint)] bg-[var(--mint-surface)] p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-2 font-sans text-[14px] font-semibold text-[var(--mint-deep)]">
                        <Loader2
                          className="h-4 w-4 shrink-0 animate-spin motion-reduce:animate-none"
                          aria-hidden="true"
                        />
                        <span>{uploadStepLabel}</span>
                      </div>

                      {activeUploadInfo && (
                        <span className="font-sans text-[13px] font-semibold text-[var(--ink)] tabular-nums">
                          {formatFileSize(activeUploadInfo.fileSize)}
                        </span>
                      )}
                    </div>

                    {activeUploadInfo && (
                      <p className="font-sans text-[13px] text-[var(--ink)] truncate">
                        {activeUploadInfo.fileName}
                      </p>
                    )}

                    <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--mint-tint)]">
                      <div
                        className="h-full w-2/5 rounded-full bg-[var(--mint-deep)] motion-reduce:w-full motion-reduce:animate-none"
                        style={{
                          animation:
                            'admin-upload-indeterminate 1.4s ease-in-out infinite',
                        }}
                      />
                    </div>

                    <p className="font-sans text-[13px] text-[var(--ink-soft)]">
                      Large files can take a few minutes. Please keep this page
                      open.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Footer actions */}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
              <Button
                type="button"
                variant="secondary"
                size="lg"
                disabled={saving}
                onClick={handleRequestLeave}
                className="w-full sm:w-auto disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>Cancel</span>
              </Button>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={saving || preparingCover}
                className="w-full sm:w-auto disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {saving ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                    <span>{uploadStepLabel || 'Saving…'}</span>
                  </>
                ) : (
                  <span>{isEditing ? 'Save changes' : 'Create title'}</span>
                )}
              </Button>
            </div>
            </form>

            {isEditing && id && (
              <AdminQuizSection
                itemId={id}
                accessLevel={form.accessLevel}
                titleSaving={saving}
                onDirtyChange={setQuizDirty}
              />
            )}
          </div>
        )}
      </Container>

      <style>{`
        @keyframes admin-upload-indeterminate {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(350%);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          @keyframes admin-upload-indeterminate {
            0%, 100% {
              transform: none;
            }
          }
        }
      `}</style>

      <ConfirmDialog
        open={leaveConfirmOpen}
        title="Leave without saving?"
        description="You have unsaved changes. If you leave now, those changes will be lost."
        confirmLabel="Leave page"
        cancelLabel="Stay"
        danger
        onConfirm={() => {
          setLeaveConfirmOpen(false);
          navigate('/admin?tab=titles');
        }}
        onCancel={() => setLeaveConfirmOpen(false)}
      />

      <ConfirmDialog
        open={publishNoFileConfirmOpen}
        title="Publish without file?"
        description="This title has no file yet. Visitors will see it but cannot open it. Publish anyway?"
        confirmLabel="Publish anyway"
        cancelLabel="Go back"
        busy={saving}
        onConfirm={() => {
          setPublishNoFileConfirmOpen(false);
          void executeSave();
        }}
        onCancel={() => setPublishNoFileConfirmOpen(false)}
      />
    </section>
  );
}
