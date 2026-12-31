import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  LogOut,
  ShieldCheck,
  ArrowLeft,
  Upload,
  Image as ImageIcon,
  Eye,
  EyeOff,
  Pencil,
  Trash2,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  ArrowUp,
  ArrowDown,
  Calendar,
  BarChart3,
  Images,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { WebsiteAnalyticsPanel } from '../components/WebsiteAnalyticsPanel';
import {
  GalleryImage,
  GALLERY_CATEGORIES,
  GALLERY_BUCKET,
  InterviewStatus,
  toKolkataISOString,
  fromISOToKolkataParts,
  formatKolkataDateTime,
  getScheduleStatus,
  ScheduleStatus,
} from '../types/gallery';

const CATEGORY_BADGE_STYLES: Record<string, string> = {
  'Upcoming Interviews': 'bg-blue-50 text-blue-700 border-blue-200',
  'Ongoing Interviews': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Completed Interviews': 'bg-slate-100 text-slate-700 border-slate-300',
  'Selected Candidates': 'bg-purple-50 text-purple-700 border-purple-200',
};

const CATEGORY_TO_STATUS = (cat: string): InterviewStatus => {
  if (cat === 'Ongoing Interviews') return 'Ongoing';
  if (cat === 'Completed Interviews') return 'Completed';
  return 'Upcoming';
};

const SCHEDULE_BADGE_STYLES: Record<ScheduleStatus, string> = {
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Upcoming: 'bg-blue-50 text-blue-700 border-blue-200',
  Expired: 'bg-slate-100 text-slate-600 border-slate-200',
  Disabled: 'bg-gray-50 text-gray-500 border-gray-200',
};

const createStoragePath = (fileName: string) => {
  const ext = fileName.split('.').pop()?.toLowerCase() || 'jpg';
  const safeName = fileName
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-zA-Z0-9-_]/g, '-')
    .slice(0, 40);
  return `gallery/${Date.now()}-${safeName}.${ext}`;
};

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'gallery' | 'analytics'>('gallery');
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Gallery state
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Upload form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>(GALLERY_CATEGORIES[0]);
  const [displayOrder, setDisplayOrder] = useState<number>(0);
  const [isPublished, setIsPublished] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Upload homepage schedule state
  const [showOnHomepage, setShowOnHomepage] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');

  // Edit modal state
  const [editingImage, setEditingImage] = useState<GalleryImage | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCategory, setEditCategory] = useState<string>(GALLERY_CATEGORIES[0]);
  const [editOrder, setEditOrder] = useState<number>(0);
  const [editPublished, setEditPublished] = useState(true);
  const [replaceFile, setReplaceFile] = useState<File | null>(null);
  const [replacePreviewUrl, setReplacePreviewUrl] = useState<string | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Edit homepage schedule state
  const [editShowOnHomepage, setEditShowOnHomepage] = useState(false);
  const [editStartDate, setEditStartDate] = useState('');
  const [editStartTime, setEditStartTime] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [editEndTime, setEditEndTime] = useState('');

  // Action loading states
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [draftCategories, setDraftCategories] = useState<Record<string, string>>({});
  const [savingStatusId, setSavingStatusId] = useState<string | null>(null);

  const showMessage = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => {
      setFeedback((prev) => (prev?.message === message ? null : prev));
    }, 5000);
  };

  const fetchImages = useCallback(async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('gallery_images')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      showMessage('error', `Failed to load gallery images: ${error.message}`);
    } else {
      setImages((data as GalleryImage[]) ?? []);
      if (data && data.length > 0) {
        const maxOrder = Math.max(...data.map((img) => img.display_order ?? 0));
        setDisplayOrder(maxOrder + 1);
      } else {
        setDisplayOrder(1);
      }
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    const loadUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setAdminEmail(user?.email ?? null);
    };
    loadUser();
    fetchImages();
  }, [fetchImages]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      if (replacePreviewUrl) URL.revokeObjectURL(replacePreviewUrl);
    };
  }, [previewUrl, replacePreviewUrl]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await supabase.auth.signOut();
    navigate('/admin/login', { replace: true });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(file ? URL.createObjectURL(file) : null);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      showMessage('error', 'Please select an image file to upload.');
      return;
    }
    if (!title.trim()) {
      showMessage('error', 'Please enter a title for the image.');
      return;
    }

    let homepageStartsAt: string | null = null;
    let homepageEndsAt: string | null = null;

    if (showOnHomepage) {
      if (!startDate || !startTime || !endDate || !endTime) {
        showMessage(
          'error',
          'Please select both Start Date/Time and End Date/Time for Homepage Display.'
        );
        return;
      }
      homepageStartsAt = toKolkataISOString(startDate, startTime);
      homepageEndsAt = toKolkataISOString(endDate, endTime);
      if (new Date(homepageEndsAt) <= new Date(homepageStartsAt)) {
        showMessage(
          'error',
          'End date/time must be later than Start date/time.'
        );
        return;
      }
    }

    setIsUploading(true);
    setFeedback(null);

    try {
      const storagePath = createStoragePath(selectedFile.name);
      const { error: uploadError } = await supabase.storage
        .from(GALLERY_BUCKET)
        .upload(storagePath, selectedFile, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from(GALLERY_BUCKET).getPublicUrl(storagePath);

      const { error: insertError } = await supabase
        .from('gallery_images')
        .insert({
          title: title.trim(),
          description: description.trim() || null,
          image_url: publicUrl,
          storage_path: storagePath,
          category,
          interview_status: CATEGORY_TO_STATUS(category),
          is_published: isPublished,
          display_order: Number(displayOrder) || 0,
          show_on_homepage: showOnHomepage,
          homepage_starts_at: homepageStartsAt,
          homepage_ends_at: homepageEndsAt,
        });

      if (insertError) {
        await supabase.storage.from(GALLERY_BUCKET).remove([storagePath]);
        throw new Error(insertError.message);
      }

      setTitle('');
      setDescription('');
      setSelectedFile(null);
      setShowOnHomepage(false);
      setStartDate('');
      setStartTime('');
      setEndDate('');
      setEndTime('');
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      showMessage('success', 'Image uploaded and saved to gallery!');
      await fetchImages();
    } catch (err) {
      showMessage(
        'error',
        err instanceof Error ? err.message : 'Failed to upload image.'
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleTogglePublish = async (img: GalleryImage) => {
    setBusyId(img.id);
    const { error } = await supabase
      .from('gallery_images')
      .update({ is_published: !img.is_published })
      .eq('id', img.id);

    if (error) {
      showMessage('error', `Could not update status: ${error.message}`);
    } else {
      setImages((prev) =>
        prev.map((item) =>
          item.id === img.id
            ? { ...item, is_published: !item.is_published }
            : item
        )
      );
      showMessage(
        'success',
        !img.is_published ? 'Image published.' : 'Image unpublished (hidden).'
      );
    }
    setBusyId(null);
  };

  const handleChangeOrder = async (img: GalleryImage, delta: number) => {
    const newOrder = Math.max(0, (img.display_order ?? 0) + delta);
    setBusyId(img.id);
    const { error } = await supabase
      .from('gallery_images')
      .update({ display_order: newOrder })
      .eq('id', img.id);

    if (error) {
      showMessage('error', `Could not update order: ${error.message}`);
    } else {
      await fetchImages();
    }
    setBusyId(null);
  };

  const handleSaveInterviewStatus = async (
    img: GalleryImage,
    nextCategory: string
  ) => {
    setSavingStatusId(img.id);

    const { error } = await supabase
      .from('gallery_images')
      .update({ category: nextCategory })
      .eq('id', img.id);

    if (error) {
      showMessage('error', `Could not update status: ${error.message}`);
    } else {
      setImages((prev) =>
        prev.map((item) =>
          item.id === img.id ? { ...item, category: nextCategory } : item
        )
      );
      showMessage('success', `Status updated to ${nextCategory}.`);
    }
    setSavingStatusId(null);
  };

  const openEditModal = (img: GalleryImage) => {
    setEditingImage(img);
    setEditTitle(img.title);
    setEditDescription(img.description ?? '');
    setEditCategory(img.category);
    setEditOrder(img.display_order ?? 0);
    setEditPublished(img.is_published);
    setEditShowOnHomepage(Boolean(img.show_on_homepage));
    const startParts = fromISOToKolkataParts(img.homepage_starts_at);
    const endParts = fromISOToKolkataParts(img.homepage_ends_at);
    setEditStartDate(startParts.date);
    setEditStartTime(startParts.time);
    setEditEndDate(endParts.date);
    setEditEndTime(endParts.time);
    setReplaceFile(null);
    if (replacePreviewUrl) URL.revokeObjectURL(replacePreviewUrl);
    setReplacePreviewUrl(null);
  };

  const closeEditModal = () => {
    setEditingImage(null);
    setReplaceFile(null);
    if (replacePreviewUrl) URL.revokeObjectURL(replacePreviewUrl);
    setReplacePreviewUrl(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingImage) return;
    if (!editTitle.trim()) {
      showMessage('error', 'Title cannot be empty.');
      return;
    }

    let nextStartsAt: string | null = null;
    let nextEndsAt: string | null = null;

    if (editShowOnHomepage) {
      if (!editStartDate || !editStartTime || !editEndDate || !editEndTime) {
        showMessage(
          'error',
          'Please select both Start Date/Time and End Date/Time for Homepage Display.'
        );
        return;
      }
      nextStartsAt = toKolkataISOString(editStartDate, editStartTime);
      nextEndsAt = toKolkataISOString(editEndDate, editEndTime);
      if (new Date(nextEndsAt) <= new Date(nextStartsAt)) {
        showMessage(
          'error',
          'End date/time must be later than Start date/time.'
        );
        return;
      }
    }

    setIsSavingEdit(true);

    try {
      let nextImageUrl = editingImage.image_url;
      let nextStoragePath = editingImage.storage_path;

      if (replaceFile) {
        const newPath = createStoragePath(replaceFile.name);
        const { error: uploadError } = await supabase.storage
          .from(GALLERY_BUCKET)
          .upload(newPath, replaceFile, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) {
          throw new Error(uploadError.message);
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from(GALLERY_BUCKET).getPublicUrl(newPath);

        nextImageUrl = publicUrl;
        nextStoragePath = newPath;
      }

      const { error: updateError } = await supabase
        .from('gallery_images')
        .update({
          title: editTitle.trim(),
          description: editDescription.trim() || null,
          category: editCategory,
          interview_status: CATEGORY_TO_STATUS(editCategory),
          display_order: Number(editOrder) || 0,
          is_published: editPublished,
          show_on_homepage: editShowOnHomepage,
          homepage_starts_at: nextStartsAt,
          homepage_ends_at: nextEndsAt,
          image_url: nextImageUrl,
          storage_path: nextStoragePath,
        })
        .eq('id', editingImage.id);

      if (updateError) {
        throw new Error(updateError.message);
      }

      if (replaceFile && editingImage.storage_path) {
        await supabase.storage
          .from(GALLERY_BUCKET)
          .remove([editingImage.storage_path]);
      }

      showMessage('success', 'Gallery image updated!');
      closeEditModal();
      await fetchImages();
    } catch (err) {
      showMessage(
        'error',
        err instanceof Error ? err.message : 'Failed to update image.'
      );
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDelete = async (img: GalleryImage) => {
    setBusyId(img.id);
    setConfirmDeleteId(null);

    try {
      const { error: dbError } = await supabase
        .from('gallery_images')
        .delete()
        .eq('id', img.id);

      if (dbError) {
        throw new Error(dbError.message);
      }

      if (img.storage_path) {
        await supabase.storage.from(GALLERY_BUCKET).remove([img.storage_path]);
      }

      setImages((prev) => prev.filter((item) => item.id !== img.id));
      showMessage('success', 'Image deleted from gallery.');
    } catch (err) {
      showMessage(
        'error',
        err instanceof Error ? err.message : 'Failed to delete image.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const totalCount = images.length;
  const publishedCount = images.filter((i) => i.is_published).length;
  const draftCount = totalCount - publishedCount;

  return (
    <div className="min-h-screen bg-[#EAF2FF]/40">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#EAF2FF] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1746A2] text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-[#152747]">
                Admin Dashboard
              </h1>
              {adminEmail && (
                <p className="text-xs text-[#152747]/65">{adminEmail}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="hidden items-center gap-1.5 rounded-xl border border-[#EAF2FF] px-3.5 py-2 text-xs font-semibold text-[#152747] transition-colors hover:bg-[#EAF2FF]/50 sm:inline-flex"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              View Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2 text-xs font-bold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-60"
            >
              <LogOut className="h-4 w-4" />
              {isLoggingOut ? 'Logging out...' : 'Logout'}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
        {/* Sidebar Menu */}
        <aside className="w-full shrink-0 lg:w-60">
          <nav className="flex flex-row gap-2 rounded-2xl border border-[#EAF2FF] bg-white p-2 shadow-xs lg:flex-col">
            <button
              type="button"
              onClick={() => setActiveTab('gallery')}
              className={`flex flex-1 items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors lg:flex-none ${
                activeTab === 'gallery'
                  ? 'bg-[#1746A2] text-white'
                  : 'text-[#152747] hover:bg-[#EAF2FF]/50'
              }`}
            >
              <Images className="h-4 w-4" />
              Gallery Management
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('analytics')}
              className={`flex flex-1 items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors lg:flex-none ${
                activeTab === 'analytics'
                  ? 'bg-[#1746A2] text-white'
                  : 'text-[#152747] hover:bg-[#EAF2FF]/50'
              }`}
            >
              <BarChart3 className="h-4 w-4" />
              Website Analytics
            </button>
          </nav>
        </aside>

        <main className="min-w-0 flex-1 space-y-8">
          {activeTab === 'analytics' ? (
            <WebsiteAnalyticsPanel />
          ) : (
            <>
        {/* Feedback Banner */}
        {feedback && (
          <div
            role="alert"
            className={`flex items-center gap-3 rounded-2xl border p-4 text-sm font-medium ${
              feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-red-800'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        {/* Overview Stats */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#EAF2FF] bg-white p-5 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#152747]/60">
              Total Gallery Images
            </p>
            <p className="mt-2 text-3xl font-extrabold text-[#152747]">
              {totalCount}
            </p>
          </div>
          <div className="rounded-2xl border border-[#EAF2FF] bg-white p-5 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Published
            </p>
            <p className="mt-2 text-3xl font-extrabold text-emerald-600">
              {publishedCount}
            </p>
          </div>
          <div className="rounded-2xl border border-[#EAF2FF] bg-white p-5 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
              Unpublished (Draft)
            </p>
            <p className="mt-2 text-3xl font-extrabold text-amber-600">
              {draftCount}
            </p>
          </div>
        </section>

        {/* Upload New Image */}
        <section className="rounded-3xl border border-[#EAF2FF] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF2FF] text-[#1746A2]">
              <Upload className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[#152747]">
                Upload New Gallery Image
              </h2>
              <p className="text-xs text-[#152747]/65">
                Images are stored in Supabase Storage ({GALLERY_BUCKET}) and
                appear immediately when published.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleUpload}
            className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            <div className="space-y-4 lg:col-span-8">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="upload-title"
                    className="block text-sm font-semibold text-[#152747]"
                  >
                    Title *
                  </label>
                  <input
                    id="upload-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Dubai Hospitality Placement"
                    className="mt-1.5 w-full rounded-xl border border-[#EAF2FF] bg-[#EAF2FF]/25 px-4 py-2.5 text-sm text-[#152747] focus:border-[#1746A2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1746A2]/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="upload-category"
                    className="block text-sm font-semibold text-[#152747]"
                  >
                    Category
                  </label>
                  <select
                    id="upload-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#EAF2FF] bg-[#EAF2FF]/25 px-4 py-2.5 text-sm text-[#152747] focus:border-[#1746A2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1746A2]/20"
                  >
                    {GALLERY_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="upload-description"
                  className="block text-sm font-semibold text-[#152747]"
                >
                  Description
                </label>
                <textarea
                  id="upload-description"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional short caption for this image..."
                  className="mt-1.5 w-full rounded-xl border border-[#EAF2FF] bg-[#EAF2FF]/25 px-4 py-2.5 text-sm text-[#152747] focus:border-[#1746A2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1746A2]/20"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <div>
                  <label
                    htmlFor="upload-order"
                    className="block text-sm font-semibold text-[#152747]"
                  >
                    Display Order
                  </label>
                  <input
                    id="upload-order"
                    type="number"
                    min={0}
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(Number(e.target.value))}
                    className="mt-1.5 w-28 rounded-xl border border-[#EAF2FF] bg-[#EAF2FF]/25 px-3 py-2 text-sm text-[#152747] focus:border-[#1746A2] focus:bg-white focus:outline-none"
                  />
                </div>

                <label className="mt-5 inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#152747]">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    className="h-4 w-4 rounded border-[#EAF2FF] text-[#1746A2] focus:ring-[#1746A2]"
                  />
                  Publish immediately
                </label>
              </div>

              {/* Homepage Display Settings */}
              <div className="rounded-2xl border border-[#EAF2FF] bg-[#EAF2FF]/20 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-[#1746A2]" />
                    <span className="text-sm font-bold text-[#152747]">
                      Homepage Display Settings
                    </span>
                    <span className="text-[11px] font-medium text-[#152747]/60">
                      (Asia/Kolkata)
                    </span>
                  </div>
                  {(showOnHomepage || startDate || endDate) && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowOnHomepage(false);
                        setStartDate('');
                        setStartTime('');
                        setEndDate('');
                        setEndTime('');
                      }}
                      className="text-xs font-semibold text-[#1746A2] hover:underline"
                    >
                      Clear scheduling
                    </button>
                  )}
                </div>

                <label className="mt-3 inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#152747]">
                  <input
                    type="checkbox"
                    checked={showOnHomepage}
                    onChange={(e) => setShowOnHomepage(e.target.checked)}
                    className="h-4 w-4 rounded border-[#EAF2FF] text-[#1746A2] focus:ring-[#1746A2]"
                  />
                  Show on Home Page
                </label>

                {showOnHomepage && (
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#152747]">
                        Start Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#EAF2FF] bg-white px-3 py-2 text-xs text-[#152747] focus:border-[#1746A2] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#152747]">
                        Start Time *
                      </label>
                      <input
                        type="time"
                        required
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#EAF2FF] bg-white px-3 py-2 text-xs text-[#152747] focus:border-[#1746A2] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#152747]">
                        End Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#EAF2FF] bg-white px-3 py-2 text-xs text-[#152747] focus:border-[#1746A2] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#152747]">
                        End Time *
                      </label>
                      <input
                        type="time"
                        required
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#EAF2FF] bg-white px-3 py-2 text-xs text-[#152747] focus:border-[#1746A2] focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* File Picker & Preview */}
            <div className="flex flex-col justify-between space-y-4 lg:col-span-4">
              <div>
                <label className="block text-sm font-semibold text-[#152747]">
                  Image File *
                </label>
                <label className="mt-1.5 flex h-44 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-[#1746A2]/30 bg-[#EAF2FF]/25 p-4 text-center transition-colors hover:border-[#1746A2] hover:bg-[#EAF2FF]/50">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Upload preview"
                      className="h-full w-full rounded-xl object-cover"
                    />
                  ) : (
                    <>
                      <ImageIcon className="h-8 w-8 text-[#1746A2]/60" />
                      <span className="mt-2 text-xs font-semibold text-[#1746A2]">
                        Click to choose an image
                      </span>
                      <span className="mt-1 text-[11px] text-[#152747]/55">
                        JPG, PNG, WEBP
                      </span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={isUploading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1746A2] px-6 py-3 text-sm font-bold text-white shadow-md transition-all hover:bg-[#123884] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" />
                    Upload Image
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Gallery List */}
        <section className="rounded-3xl border border-[#EAF2FF] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-extrabold text-[#152747]">
                Manage Gallery Images
              </h2>
              <p className="text-xs text-[#152747]/65">
                Edit details, reorder, publish/unpublish, or remove images.
              </p>
            </div>
            <button
              type="button"
              onClick={fetchImages}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAF2FF] px-3.5 py-2 text-xs font-semibold text-[#152747] transition-colors hover:bg-[#EAF2FF]/50 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
              />
              Refresh
            </button>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-16 text-[#1746A2]">
              <Loader2 className="h-7 w-7 animate-spin" />
            </div>
          ) : images.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-[#EAF2FF] bg-[#EAF2FF]/20 py-14 text-center">
              <ImageIcon className="mx-auto h-10 w-10 text-[#1746A2]/40" />
              <p className="mt-3 text-sm font-semibold text-[#152747]">
                No gallery images yet
              </p>
              <p className="mt-1 text-xs text-[#152747]/60">
                Use the upload form above to add your first image.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {images.map((img) => {
                const isBusy = busyId === img.id;
                const scheduleStatus = getScheduleStatus(img);
                return (
                  <div
                    key={img.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-[#EAF2FF] bg-white shadow-xs transition-shadow hover:shadow-md"
                  >
                    <div className="relative aspect-[16/10] w-full bg-[#EAF2FF]/30">
                      <img
                        src={img.image_url}
                        alt={img.title}
                        className="h-full w-full object-cover"
                      />
                      <span
                        className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-xs ${
                          img.is_published
                            ? 'bg-emerald-600 text-white'
                            : 'bg-amber-500 text-white'
                        }`}
                      >
                        {img.is_published ? 'Published' : 'Draft'}
                      </span>
                      <span className="absolute right-3 top-3 rounded-full bg-[#152747]/80 px-2.5 py-1 text-[11px] font-semibold text-white">
                        #{img.display_order}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#1746A2]">
                          {img.category}
                        </span>
                        <h3 className="mt-1 text-base font-bold text-[#152747]">
                          {img.title}
                        </h3>
                        {img.description && (
                          <p className="mt-1 line-clamp-2 text-xs text-[#152747]/70">
                            {img.description}
                          </p>
                        )}

                        <div className="mt-3 rounded-xl border border-[#EAF2FF] bg-[#EAF2FF]/20 p-2.5 text-[11px]">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#152747]/75">
                              Home Page:
                            </span>
                            <span
                              className={`rounded-full border px-2 py-0.5 font-bold ${SCHEDULE_BADGE_STYLES[scheduleStatus]}`}
                            >
                              {scheduleStatus}
                            </span>
                          </div>
                          {img.show_on_homepage && (
                            <div className="mt-1.5 space-y-0.5 text-[#152747]/70">
                              <p>
                                <span className="font-semibold">Start:</span>{' '}
                                {formatKolkataDateTime(img.homepage_starts_at)}
                              </p>
                              <p>
                                <span className="font-semibold">End:</span>{' '}
                                {formatKolkataDateTime(img.homepage_ends_at)}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Inline Category / Status Management */}
                        <div className="mt-3 rounded-xl border border-[#EAF2FF] bg-white p-3 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[#152747]">
                              Status
                            </span>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                                CATEGORY_BADGE_STYLES[img.category] ??
                                'bg-blue-50 text-blue-700 border-blue-200'
                              }`}
                            >
                              {img.category}
                            </span>
                          </div>

                          <div className="mt-2.5 flex items-center gap-2">
                            <select
                              aria-label={`Change status for ${img.title}`}
                              value={draftCategories[img.id] ?? img.category}
                              onChange={(e) => {
                                setDraftCategories((prev) => ({
                                  ...prev,
                                  [img.id]: e.target.value,
                                }));
                              }}
                              disabled={savingStatusId === img.id}
                              className="flex-1 rounded-lg border border-[#EAF2FF] bg-[#EAF2FF]/25 px-2.5 py-1.5 text-xs font-semibold text-[#152747] focus:border-[#1746A2] focus:outline-none"
                            >
                              {GALLERY_CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>
                                  {cat}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              disabled={
                                savingStatusId === img.id ||
                                (draftCategories[img.id] ?? img.category) ===
                                  img.category
                              }
                              onClick={() => {
                                const next =
                                  draftCategories[img.id] ?? img.category;
                                handleSaveInterviewStatus(img, next);
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#1746A2] px-3 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-[#123884] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {savingStatusId === img.id ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                'Save Status'
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EAF2FF] pt-3">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleChangeOrder(img, -1)}
                            title="Move up (lower order number)"
                            className="rounded-lg border border-[#EAF2FF] p-1.5 text-[#152747]/70 hover:bg-[#EAF2FF]/50 disabled:opacity-40"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleChangeOrder(img, 1)}
                            title="Move down (higher order number)"
                            className="rounded-lg border border-[#EAF2FF] p-1.5 text-[#152747]/70 hover:bg-[#EAF2FF]/50 disabled:opacity-40"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleTogglePublish(img)}
                            title={img.is_published ? 'Unpublish' : 'Publish'}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#EAF2FF] px-2.5 py-1.5 text-xs font-semibold text-[#152747] hover:bg-[#EAF2FF]/50 disabled:opacity-40"
                          >
                            {img.is_published ? (
                              <>
                                <EyeOff className="h-3.5 w-3.5" />
                                Hide
                              </>
                            ) : (
                              <>
                                <Eye className="h-3.5 w-3.5" />
                                Publish
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => openEditModal(img)}
                            title="Edit or replace image"
                            className="rounded-lg border border-[#EAF2FF] p-1.5 text-[#1746A2] hover:bg-[#EAF2FF]/50 disabled:opacity-40"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>

                          {confirmDeleteId === img.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleDelete(img)}
                                className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-red-700"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded-lg border border-[#EAF2FF] px-2 py-1.5 text-xs font-semibold text-[#152747]"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setConfirmDeleteId(img.id)}
                              title="Delete image"
                              className="rounded-lg border border-red-100 bg-red-50 p-1.5 text-red-600 hover:bg-red-100 disabled:opacity-40"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
            </>
          )}
        </main>
      </div>

      {/* Edit / Replace Modal */}
      {editingImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#152747]/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#152747]">
                Edit Gallery Image
              </h3>
              <button
                type="button"
                onClick={closeEditModal}
                className="rounded-lg p-1.5 text-[#152747]/60 hover:bg-[#EAF2FF]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-5 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#152747]">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#EAF2FF] bg-[#EAF2FF]/25 px-4 py-2.5 text-sm text-[#152747] focus:border-[#1746A2] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-[#152747]">
                    Category
                  </label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#EAF2FF] bg-[#EAF2FF]/25 px-4 py-2.5 text-sm text-[#152747] focus:border-[#1746A2] focus:bg-white focus:outline-none"
                  >
                    {GALLERY_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#152747]">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editOrder}
                    onChange={(e) => setEditOrder(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-xl border border-[#EAF2FF] bg-[#EAF2FF]/25 px-4 py-2.5 text-sm text-[#152747] focus:border-[#1746A2] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#152747]">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#EAF2FF] bg-[#EAF2FF]/25 px-4 py-2.5 text-sm text-[#152747] focus:border-[#1746A2] focus:bg-white focus:outline-none"
                />
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#152747]">
                <input
                  type="checkbox"
                  checked={editPublished}
                  onChange={(e) => setEditPublished(e.target.checked)}
                  className="h-4 w-4 rounded border-[#EAF2FF] text-[#1746A2]"
                />
                Published (visible on public Gallery)
              </label>

              {/* Edit Homepage Display Settings */}
              <div className="rounded-2xl border border-[#EAF2FF] bg-[#EAF2FF]/20 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-[#1746A2]" />
                    <span className="text-sm font-bold text-[#152747]">
                      Homepage Display Settings
                    </span>
                  </div>
                  {(editShowOnHomepage || editStartDate || editEndDate) && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditShowOnHomepage(false);
                        setEditStartDate('');
                        setEditStartTime('');
                        setEditEndDate('');
                        setEditEndTime('');
                      }}
                      className="text-xs font-semibold text-[#1746A2] hover:underline"
                    >
                      Clear scheduling
                    </button>
                  )}
                </div>

                <label className="mt-3 inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#152747]">
                  <input
                    type="checkbox"
                    checked={editShowOnHomepage}
                    onChange={(e) => setEditShowOnHomepage(e.target.checked)}
                    className="h-4 w-4 rounded border-[#EAF2FF] text-[#1746A2]"
                  />
                  Show on Home Page (Asia/Kolkata)
                </label>

                {editShowOnHomepage && (
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#152747]">
                        Start Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={editStartDate}
                        onChange={(e) => setEditStartDate(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#EAF2FF] bg-white px-3 py-2 text-xs text-[#152747] focus:border-[#1746A2] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#152747]">
                        Start Time *
                      </label>
                      <input
                        type="time"
                        required
                        value={editStartTime}
                        onChange={(e) => setEditStartTime(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#EAF2FF] bg-white px-3 py-2 text-xs text-[#152747] focus:border-[#1746A2] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#152747]">
                        End Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={editEndDate}
                        onChange={(e) => setEditEndDate(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#EAF2FF] bg-white px-3 py-2 text-xs text-[#152747] focus:border-[#1746A2] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#152747]">
                        End Time *
                      </label>
                      <input
                        type="time"
                        required
                        value={editEndTime}
                        onChange={(e) => setEditEndTime(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#EAF2FF] bg-white px-3 py-2 text-xs text-[#152747] focus:border-[#1746A2] focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#152747]">
                  Replace Image (Optional)
                </label>
                <div className="mt-1.5 flex items-center gap-4">
                  <img
                    src={replacePreviewUrl || editingImage.image_url}
                    alt="Current"
                    className="h-16 w-24 rounded-xl object-cover border border-[#EAF2FF]"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0] ?? null;
                      if (replacePreviewUrl) URL.revokeObjectURL(replacePreviewUrl);
                      setReplaceFile(file);
                      setReplacePreviewUrl(
                        file ? URL.createObjectURL(file) : null
                      );
                    }}
                    className="text-xs text-[#152747]/70 file:mr-3 file:rounded-lg file:border-0 file:bg-[#EAF2FF] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#1746A2]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="rounded-xl border border-[#EAF2FF] px-4 py-2.5 text-sm font-semibold text-[#152747] hover:bg-[#EAF2FF]/40"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1746A2] px-6 py-2.5 text-sm font-bold text-white shadow-md hover:bg-[#123884] disabled:opacity-60"
                >
                  {isSavingEdit ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
