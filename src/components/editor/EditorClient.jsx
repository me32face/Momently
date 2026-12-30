'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Lock,
  Trash2,
} from 'lucide-react';
import {
  LANGUAGES,
  LIMITS,
  OCCASIONS,
  RECIPIENT_TYPES,
  TEMPLATES,
} from '@/lib/constants';
import { compressImageFile, formatFileSize } from '@/lib/client/compressImage';
import { getWeakPasscodeWarning } from '@/lib/security/passcodeStrength';
import {
  clearDraftFields,
  clearDraftPhotos,
  DEFAULT_DRAFT,
  deleteDraftPhoto,
  loadDraftFields,
  loadDraftPhotos,
  saveDraftFields,
  saveDraftPhoto,
} from '@/lib/client/draftStore';
import { PhonePreview } from '@/components/editor/PhonePreview';
import { SmartPhoto } from '@/components/ui/SmartPhoto';
import { ThemePicker } from '@/components/editor/ThemePicker';
import { ReasonsEditor } from '@/components/editor/ReasonsEditor';

function generateLocalId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `photo-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function EditorClient({
  approvedThemes = [],
  isAuthenticated = false,
  initialTemplate = '',
  resumedFromLogin = false,
}) {
  const router = useRouter();
  const builtTemplates = useMemo(() => TEMPLATES.filter((t) => t.built), []);

  const [draft, setDraft] = useState(() => ({ ...DEFAULT_DRAFT }));
  const [photos, setPhotos] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [mobileTab, setMobileTab] = useState('edit'); // 'edit' | 'preview'

  const [compressing, setCompressing] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Keep track of created page ID so a retry after a single failed photo upload
  // reuses the same page instead of creating duplicates.
  const createdPageRef = useRef(null);
  const photosRef = useRef([]);

  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  // Revoke object URLs on unmount
  useEffect(() => {
    return () => {
      for (const item of photosRef.current) {
        if (item.previewUrl?.startsWith('blob:')) {
          URL.revokeObjectURL(item.previewUrl);
        }
      }
    };
  }, []);

  // Hydrate saved draft and compressed photos from localStorage / IndexedDB
  useEffect(() => {
    let active = true;

    async function hydrate() {
      const savedFields = loadDraftFields();
      const nextDraft = savedFields ? { ...DEFAULT_DRAFT, ...savedFields } : { ...DEFAULT_DRAFT };

      if (!savedFields && initialTemplate && builtTemplates.some((t) => t.id === initialTemplate)) {
        nextDraft.templateId = initialTemplate;
      }

      const templateThemes = approvedThemes.filter((t) => t.templateId === nextDraft.templateId);
      if (
        templateThemes.length > 0 &&
        !templateThemes.some((t) => t.slug === nextDraft.themeSlug)
      ) {
        nextDraft.themeSlug = templateThemes[0].slug;
      }

      const savedPhotos = await loadDraftPhotos();
      if (!active) return;

      const hydratedPhotos = savedPhotos.map((record) => ({
        ...record,
        previewUrl: URL.createObjectURL(record.blob),
        uploaded: false,
      }));

      setDraft(nextDraft);
      setPhotos(hydratedPhotos);
      setHydrated(true);

      if (resumedFromLogin && isAuthenticated) {
        setNotice(
          'Your draft and photos were kept safely through sign-in. Set your passcode and tap Publish.'
        );
      }
    }

    hydrate();
    return () => {
      active = false;
    };
  }, [approvedThemes, builtTemplates, initialTemplate, isAuthenticated, resumedFromLogin]);

  // Persist non-secret draft fields whenever they change after hydration
  useEffect(() => {
    if (!hydrated) return;
    saveDraftFields(draft);
  }, [draft, hydrated]);

  const availableThemes = useMemo(
    () => approvedThemes.filter((t) => t.templateId === draft.templateId),
    [approvedThemes, draft.templateId]
  );

  const selectedTheme = useMemo(
    () =>
      availableThemes.find((t) => t.slug === draft.themeSlug) ||
      availableThemes[0] ||
      approvedThemes[0] ||
      null,
    [availableThemes, approvedThemes, draft.themeSlug]
  );

  const passcodeWarning = useMemo(
    () =>
      getWeakPasscodeWarning(passcode, {
        recipientName: draft.recipientName,
        senderName: draft.senderName,
      }),
    [passcode, draft.recipientName, draft.senderName]
  );

  function updateField(field, value) {
    setDraft((prev) => ({ ...prev, [field]: value }));
  }

  function handleTemplateChange(templateId) {
    const matchingThemes = approvedThemes.filter((t) => t.templateId === templateId);
    setDraft((prev) => ({
      ...prev,
      templateId,
      themeSlug: matchingThemes[0]?.slug || prev.themeSlug,
    }));
  }

  async function handleAddPhotos(event) {
    const fileList = Array.from(event.target.files || []);
    event.target.value = '';
    if (fileList.length === 0) return;

    setError('');
    const remainingSlots = LIMITS.MAX_PHOTOS_PER_PAGE - photos.length;
    if (remainingSlots <= 0) {
      setError(`You can add up to ${LIMITS.MAX_PHOTOS_PER_PAGE} photos per page.`);
      return;
    }

    const toProcess = fileList.slice(0, remainingSlots);
    if (fileList.length > remainingSlots) {
      setNotice(
        `Only ${remainingSlots} more photo${remainingSlots === 1 ? '' : 's'} fit (max ${LIMITS.MAX_PHOTOS_PER_PAGE}).`
      );
    }

    setCompressing(true);
    try {
      const added = [];
      let nextOrder = photos.length;

      for (const file of toProcess) {
        const compressed = await compressImageFile(file);
        const record = {
          id: generateLocalId(),
          blob: compressed.blob,
          fileName: compressed.fileName,
          mimeType: compressed.mimeType,
          width: compressed.width,
          height: compressed.height,
          bytes: compressed.bytes,
          caption: '',
          milestoneDate: '',
          order: nextOrder,
        };
        nextOrder += 1;

        await saveDraftPhoto(record);
        added.push({
          ...record,
          previewUrl: URL.createObjectURL(compressed.blob),
          uploaded: false,
        });
      }

      setPhotos((prev) => [...prev, ...added]);
    } catch (err) {
      setError(err?.message || 'Could not process one of the selected photos.');
    } finally {
      setCompressing(false);
    }
  }

  async function handlePhotoMetaChange(photoId, field, value) {
    setPhotos((prev) =>
      prev.map((item) => {
        if (item.id !== photoId) return item;
        const updated = { ...item, [field]: value };
        saveDraftPhoto({
          id: updated.id,
          blob: updated.blob,
          fileName: updated.fileName,
          mimeType: updated.mimeType,
          width: updated.width,
          height: updated.height,
          bytes: updated.bytes,
          caption: updated.caption,
          milestoneDate: updated.milestoneDate,
          order: updated.order,
        }).catch(() => {});
        return updated;
      })
    );
  }

  async function handleRemovePhoto(photoId) {
    const target = photos.find((item) => item.id === photoId);
    if (target?.previewUrl?.startsWith('blob:')) {
      URL.revokeObjectURL(target.previewUrl);
    }
    setPhotos((prev) => prev.filter((item) => item.id !== photoId));
    await deleteDraftPhoto(photoId);
  }

  function validateBeforePublish() {
    if (!draft.recipientName.trim()) {
      return 'Please enter the recipient’s name.';
    }
    if (!draft.message.trim()) {
      return 'Please write a message for your surprise page.';
    }
    if (draft.showCountdown) {
      if (!draft.revealAtLocal) {
        return 'Choose a reveal date and time or turn off the countdown.';
      }
      const parsed = new Date(draft.revealAtLocal);
      if (Number.isNaN(parsed.getTime())) {
        return 'Please choose a valid reveal date and time.';
      }
    }
    if (!selectedTheme) {
      return 'No approved theme is available for this template yet.';
    }
    if (passcode.length < LIMITS.MIN_PASSCODE_LENGTH) {
      return `Passcode must be at least ${LIMITS.MIN_PASSCODE_LENGTH} characters.`;
    }
    return '';
  }

  async function handlePublish(event) {
    event.preventDefault();
    setError('');
    setNotice('');

    // Let signed-out users save draft + photos and sign in with Google seamlessly.
    if (!isAuthenticated) {
      saveDraftFields(draft);
      if (!draft.recipientName.trim() || !draft.message.trim()) {
        setError('Add a recipient name and message before signing in to publish.');
        return;
      }
      router.push('/login?callbackUrl=%2Fcreate%3Fresume%3D1');
      return;
    }

    const validationError = validateBeforePublish();
    if (validationError) {
      setError(validationError);
      return;
    }

    setPublishing(true);
    try {
      let pageRecord = createdPageRef.current;

      if (!pageRecord) {
        setUploadStatus('Creating your private page…');
        const revealAtUtc =
          draft.showCountdown && draft.revealAtLocal
            ? new Date(draft.revealAtLocal).toISOString()
            : null;

        const pageResponse = await fetch('/api/pages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            occasion: draft.occasion,
            recipientType: draft.recipientType || 'partner',
            templateId: draft.templateId,
            themeSlug: selectedTheme.slug,
            language: draft.language,
            recipientName: draft.recipientName.trim(),
            senderName: draft.senderName.trim(),
            headline: draft.headline.trim(),
            message: draft.message.trim(),
            finalRevealText: draft.finalRevealText.trim(),
            reasons: (draft.reasons || []).map((r) => r.trim()).filter(Boolean),
            showCountdown: Boolean(draft.showCountdown),
            revealAt: revealAtUtc,
            passcode,
          }),
        });

        const pageData = await pageResponse.json();
        if (!pageResponse.ok) {
          setError(pageData?.error || 'Could not create your page.');
          return;
        }

        pageRecord = pageData.page;
        createdPageRef.current = pageRecord;
      }

      // Upload strictly ONE photo per request.
      const pendingPhotos = photos.filter((p) => !p.uploaded);
      for (let i = 0; i < pendingPhotos.length; i += 1) {
        const photo = pendingPhotos[i];
        setUploadStatus(`Uploading photo ${i + 1} of ${pendingPhotos.length}…`);

        const formData = new FormData();
        formData.append('photo', photo.blob, photo.fileName || 'photo.webp');
        formData.append('caption', photo.caption || '');
        formData.append('milestoneDate', photo.milestoneDate || '');
        formData.append('order', String(photos.indexOf(photo)));

        const uploadResponse = await fetch(`/api/pages/${pageRecord.id}/photos`, {
          method: 'POST',
          body: formData,
        });

        const uploadData = await uploadResponse.json();
        if (!uploadResponse.ok) {
          setError(
            uploadData?.error ||
              `Photo ${i + 1} could not be uploaded. Your page is saved—tap Publish to retry remaining photos.`
          );
          return;
        }

        setPhotos((prev) =>
          prev.map((item) => (item.id === photo.id ? { ...item, uploaded: true } : item))
        );
        await deleteDraftPhoto(photo.id);
      }

      // Clear local draft completely once page + all photos succeed
      clearDraftFields();
      await clearDraftPhotos();
      setPasscode('');

      router.push(`/dashboard?created=${encodeURIComponent(pageRecord.slug)}`);
      router.refresh();
    } catch {
      setError('Network error while publishing. Your draft is still saved—please try again.');
    } finally {
      setPublishing(false);
      setUploadStatus('');
    }
  }

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
      <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            href={isAuthenticated ? '/dashboard' : '/'}
            className="inline-flex items-center gap-1.5 text-sm text-[var(--muted)] transition-colors hover:text-[var(--text)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {isAuthenticated ? 'Dashboard' : 'Home'}
          </Link>

          <span className="font-display text-xl font-semibold">Momently Editor</span>

          <div className="text-xs text-[var(--muted)]">
            {isAuthenticated ? 'Signed in' : 'Draft saved locally'}
          </div>
        </div>

        {/* Mobile Edit / Preview toggle */}
        <div className="flex border-t border-[var(--border)]/70 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileTab('edit')}
            className={`flex-1 py-2.5 text-xs font-semibold transition-colors ${
              mobileTab === 'edit'
                ? 'border-b-2 border-[var(--accent)] text-[var(--text)]'
                : 'text-[var(--muted)]'
            }`}
          >
            Edit details
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('preview')}
            className={`flex-1 py-2.5 text-xs font-semibold transition-colors ${
              mobileTab === 'preview'
                ? 'border-b-2 border-[var(--accent)] text-[var(--text)]'
                : 'text-[var(--muted)]'
            }`}
          >
            Live preview (360px)
          </button>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:py-8">
        {/* Form column */}
        <form
          onSubmit={handlePublish}
          className={`space-y-6 ${mobileTab === 'preview' ? 'hidden lg:block' : 'block'}`}
        >
          {notice ? (
            <div
              role="status"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs leading-relaxed text-emerald-900"
            >
              {notice}
            </div>
          ) : null}

          {error ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-relaxed text-rose-800"
            >
              {error}
            </div>
          ) : null}

          {/* Step A: Occasion & Who is it for? */}
          <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div>
              <h2 className="font-display text-2xl font-semibold">1. Choose an occasion</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {OCCASIONS.map((occasion) => {
                  const active = draft.occasion === occasion.id;
                  return (
                    <button
                      key={occasion.id}
                      type="button"
                      onClick={() => updateField('occasion', occasion.id)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                          : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:bg-[var(--surface-elevated)]'
                      }`}
                    >
                      {occasion.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[var(--border)] pt-4">
              <p className="text-xs font-medium text-[var(--muted)]">Who is it for?</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {RECIPIENT_TYPES.map((person) => {
                  const active = (draft.recipientType || 'partner') === person.id;
                  return (
                    <button
                      key={person.id}
                      type="button"
                      onClick={() => updateField('recipientType', person.id)}
                      className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                          : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:bg-[var(--surface-elevated)]'
                      }`}
                    >
                      {person.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Step B: Template & Theme */}
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="font-display text-2xl font-semibold">2. Pick a template &amp; theme</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {builtTemplates.map((template) => {
                const active = draft.templateId === template.id;
                return (
                  <button
                    key={template.id}
                    type="button"
                    onClick={() => handleTemplateChange(template.id)}
                    className={`rounded-xl border p-4 text-left transition-colors ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]/35'
                        : 'border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--surface-elevated)]'
                    }`}
                  >
                    <p className="font-display text-xl font-semibold">{template.name}</p>
                    <p className="mt-1 text-xs text-[var(--muted)]">{template.tagline}</p>
                  </button>
                );
              })}
            </div>

            <ThemePicker
              themes={availableThemes}
              selectedSlug={selectedTheme?.slug}
              occasion={draft.occasion}
              recipientType={draft.recipientType || 'partner'}
              onSelect={(slug) => updateField('themeSlug', slug)}
            />
          </section>

          {/* Step C: Details */}
          <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="font-display text-2xl font-semibold">3. Write your story</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-medium text-[var(--muted)]">
                Recipient name *
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={draft.recipientName}
                  onChange={(e) => updateField('recipientName', e.target.value)}
                  placeholder="e.g. Meera"
                  className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
                />
              </label>

              <label className="block text-xs font-medium text-[var(--muted)]">
                Your name (optional)
                <input
                  type="text"
                  maxLength={80}
                  value={draft.senderName}
                  onChange={(e) => updateField('senderName', e.target.value)}
                  placeholder="e.g. Arjun"
                  className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
              <label className="block text-xs font-medium text-[var(--muted)]">
                Opening headline
                <input
                  type="text"
                  maxLength={LIMITS.MAX_HEADLINE_LENGTH}
                  value={draft.headline}
                  onChange={(e) => updateField('headline', e.target.value)}
                  placeholder="e.g. Happy Birthday, my favorite person"
                  className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
                />
              </label>

              <label className="block text-xs font-medium text-[var(--muted)]">
                Language
                <select
                  value={draft.language}
                  onChange={(e) => updateField('language', e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--text)]"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang.id} value={lang.id}>
                      {lang.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block text-xs font-medium text-[var(--muted)]">
              Message *
              <textarea
                required
                rows={5}
                maxLength={LIMITS.MAX_MESSAGE_LENGTH}
                value={draft.message}
                onChange={(e) => updateField('message', e.target.value)}
                placeholder="Write something heartfelt they'll want to re-read..."
                className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--text)]"
              />
            </label>

            <label className="block text-xs font-medium text-[var(--muted)]">
              Final reveal note (optional)
              <textarea
                rows={2}
                maxLength={LIMITS.MAX_REVEAL_TEXT_LENGTH}
                value={draft.finalRevealText}
                onChange={(e) => updateField('finalRevealText', e.target.value)}
                placeholder="e.g. Check the table beside the window tonight."
                className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
              />
            </label>

            {draft.templateId === 'blush_love_story' ? (
              <ReasonsEditor
                reasons={draft.reasons || []}
                onChange={(nextReasons) => updateField('reasons', nextReasons)}
              />
            ) : null}
          </section>

          {/* Step D: Private Photos */}
          <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-2xl font-semibold">4. Add private photos</h2>
                <p className="text-xs text-[var(--muted)]">
                  Photos are resized automatically so they load fast · Max{' '}
                  {LIMITS.MAX_PHOTOS_PER_PAGE} photos · Kept private
                </p>
              </div>
              <span className="rounded-full bg-[var(--surface-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--muted)]">
                {photos.length} / {LIMITS.MAX_PHOTOS_PER_PAGE}
              </span>
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg)] px-4 py-6 text-center transition-colors hover:bg-[var(--surface-elevated)]">
              {compressing ? (
                <Loader2 className="h-6 w-6 animate-spin text-[var(--accent)]" aria-hidden="true" />
              ) : (
                <ImagePlus className="h-6 w-6 text-[var(--accent)]" aria-hidden="true" />
              )}
              <span className="mt-2 text-sm font-medium">
                {compressing ? 'Preparing photos…' : 'Choose JPEG, PNG, or WebP photos'}
              </span>
              <span className="mt-0.5 text-xs text-[var(--muted)]">
                Saved in your browser while you edit, even before sign-in
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={compressing || photos.length >= LIMITS.MAX_PHOTOS_PER_PAGE || publishing}
                onChange={handleAddPhotos}
                className="sr-only"
              />
            </label>

            {photos.length > 0 ? (
              <div className="space-y-3">
                {photos.map((photo, index) => (
                  <div
                    key={photo.id}
                    className="flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 sm:flex-row"
                  >
                    <SmartPhoto
                      src={photo.previewUrl}
                      alt={photo.caption || `Selected photo ${index + 1}`}
                      className="h-24 w-full shrink-0 rounded-lg bg-[var(--surface-elevated)] sm:w-24"
                      eager={index < 3}
                    />
                    <div className="flex flex-1 flex-col gap-2">
                      <div className="flex items-center justify-between gap-2 text-xs text-[var(--muted)]">
                        <span>
                          Photo {index + 1} · {formatFileSize(photo.bytes)} ({photo.width}×
                          {photo.height})
                        </span>
                        {photo.uploaded ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Uploaded
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={publishing}
                            onClick={() => handleRemovePhoto(photo.id)}
                            className="inline-flex items-center gap-1 text-rose-700 hover:underline disabled:opacity-40"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Remove
                          </button>
                        )}
                      </div>

                      <input
                        type="text"
                        maxLength={LIMITS.MAX_CAPTION_LENGTH}
                        value={photo.caption}
                        disabled={photo.uploaded || publishing}
                        onChange={(e) => handlePhotoMetaChange(photo.id, 'caption', e.target.value)}
                        placeholder="Short caption (optional)"
                        className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--text)]"
                      />

                      {draft.templateId === 'story_timeline' ? (
                        <input
                          type="text"
                          maxLength={40}
                          value={photo.milestoneDate}
                          disabled={photo.uploaded || publishing}
                          onChange={(e) =>
                            handlePhotoMetaChange(photo.id, 'milestoneDate', e.target.value)
                          }
                          placeholder="Year or date label (e.g. Oct 2022)"
                          className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--text)]"
                        />
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </section>

          {/* Step E: Countdown & Passcode */}
          <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="font-display text-2xl font-semibold">5. Privacy &amp; reveal time</h2>

            <label className="flex items-start gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={draft.showCountdown}
                onChange={(e) => updateField('showCountdown', e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-[var(--border)] accent-[var(--accent)]"
              />
              <span>
                <span className="font-medium">Add a countdown before reveal</span>
                <span className="block text-xs text-[var(--muted)]">
                  Your message and photos stay hidden until this exact time.
                </span>
              </span>
            </label>

            {draft.showCountdown ? (
              <label className="block text-xs font-medium text-[var(--muted)]">
                Reveal date &amp; time (your local timezone)
                <input
                  type="datetime-local"
                  value={draft.revealAtLocal}
                  onChange={(e) => updateField('revealAtLocal', e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)] sm:max-w-xs"
                />
              </label>
            ) : null}

            <div className="border-t border-[var(--border)] pt-4">
              <label className="block text-xs font-medium text-[var(--muted)]">
                <span className="inline-flex items-center gap-1">
                  <Lock className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                  Page passcode * (min {LIMITS.MIN_PASSCODE_LENGTH} characters)
                </span>
                <div className="relative mt-1.5 sm:max-w-sm">
                  <input
                    type={showPasscode ? 'text' : 'password'}
                    minLength={LIMITS.MIN_PASSCODE_LENGTH}
                    maxLength={LIMITS.MAX_PASSCODE_LENGTH}
                    required={isAuthenticated}
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="Choose a memorable passcode"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 pr-10 text-sm text-[var(--text)]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasscode((prev) => !prev)}
                    aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--text)]"
                  >
                    {showPasscode ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </label>
              {passcodeWarning ? (
                <p
                  role="status"
                  className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900"
                >
                  {passcodeWarning}
                </p>
              ) : null}
              <p className="mt-1.5 text-[11px] text-[var(--muted)]">
                Your passcode is never saved in plain text or in your browser. Repeated wrong
                guesses are paused automatically to keep the page safe.
              </p>
            </div>
          </section>

          {/* Submit */}
          <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs leading-relaxed text-[var(--muted)]">
              {uploadStatus ? (
                <span className="inline-flex items-center gap-2 font-medium text-[var(--text)]">
                  <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" aria-hidden="true" />
                  {uploadStatus}
                </span>
              ) : isAuthenticated ? (
                'Ready to save your private surprise page and upload photos one by one.'
              ) : (
                'Sign in with Google when you publish. Your draft and photos stay right here.'
              )}
            </div>

            <button
              type="submit"
              disabled={publishing || compressing}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {publishing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Saving…
                </>
              ) : isAuthenticated ? (
                'Publish page'
              ) : (
                'Sign in & publish'
              )}
            </button>
          </div>
        </form>

        {/* Live 360px preview column */}
        <aside className={`${mobileTab === 'edit' ? 'hidden lg:block' : 'block'}`}>
          <div className="lg:sticky lg:top-20">
            <PhonePreview draft={draft} theme={selectedTheme} photos={photos} />
          </div>
        </aside>
      </main>
    </div>
  );
}
