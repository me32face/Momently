'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  ExternalLink,
  ImagePlus,
  Loader2,
  Lock,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  LANGUAGES,
  LIMITS,
  OCCASIONS,
  RECIPIENT_RELATIONS,
  RECIPIENT_TYPES,
} from '@/lib/constants';
import { LIVE_TEMPLATE_IDS } from '@/lib/designs/catalog';
import {
  getNextNewYearLocalInput,
  getYearRewindSuggestions,
} from '@/lib/designs/yearRewindCopy';
import { compressImageFile, formatFileSize } from '@/lib/client/compressImage';
import { getWeakPasscodeWarning } from '@/lib/security/passcodeStrength';
import { PhonePreview } from '@/components/editor/PhonePreview';
import { SmartPhoto } from '@/components/ui/SmartPhoto';
import { DesignPicker } from '@/components/editor/DesignPicker';
import { ReasonsEditor } from '@/components/editor/ReasonsEditor';
import { HerNightEditorFields } from '@/components/editor/HerNightEditorFields';
import { PhotoLimitRequestBox } from '@/components/editor/PhotoLimitRequestBox';
import { DEFAULT_HER_NIGHT_CONFIG } from '@/lib/validation/page';

function toLocalDateTimeInput(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export function EditPageClient({
  initialPage,
  initialPhotos = [],
  approvedThemes = [],
  initialLimitRequest = null,
}) {
  const router = useRouter();
  const pagePhotoLimit = Math.min(
    LIMITS.ABSOLUTE_MAX_PHOTOS_PER_PAGE,
    Math.max(LIMITS.MAX_PHOTOS_PER_PAGE, Number(initialPage.photoLimit) || LIMITS.MAX_PHOTOS_PER_PAGE)
  );

  const [draft, setDraft] = useState({
    occasion: initialPage.occasion,
    recipientType: initialPage.recipientType || 'partner',
    recipientRelation: initialPage.recipientRelation || '',
    templateId: initialPage.templateId,
    themeSlug: initialPage.themeSlug,
    language: initialPage.language || 'en',
    recipientName: initialPage.recipientName || '',
    senderName: initialPage.senderName || '',
    headline: initialPage.headline || '',
    message: initialPage.message || '',
    finalRevealText: initialPage.finalRevealText || '',
    reasons: Array.isArray(initialPage.reasons) ? initialPage.reasons : [],
    herNight: {
      ...DEFAULT_HER_NIGHT_CONFIG,
      ...(initialPage.herNight || {}),
      promises: Array.isArray(initialPage.herNight?.promises)
        ? initialPage.herNight.promises
        : [],
    },
    showCountdown: Boolean(initialPage.showCountdown),
    revealAtLocal: toLocalDateTimeInput(initialPage.revealAt),
  });

  const [photos, setPhotos] = useState(initialPhotos);
  const [newPasscode, setNewPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [mobileTab, setMobileTab] = useState('edit');

  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoBusyId, setPhotoBusyId] = useState(null);
  const [confirmDeletePage, setConfirmDeletePage] = useState(false);
  const [deletingPage, setDeletingPage] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');

  // Show active new-page designs, plus keep this existing page's current design
  // so legacy pages (e.g. Midnight Envelope) continue working seamlessly.
  const visibleDesigns = useMemo(
    () =>
      approvedThemes.filter(
        (t) =>
          LIVE_TEMPLATE_IDS.includes(t.templateId) ||
          t.slug === initialPage.themeSlug
      ),
    [approvedThemes, initialPage.themeSlug]
  );

  const availableOccasions = useMemo(
    () =>
      OCCASIONS.filter((occ) =>
        visibleDesigns.some((d) => (d.occasions || []).includes(occ.id)) ||
        occ.id === draft.occasion
      ),
    [draft.occasion, visibleDesigns]
  );

  const availableRecipients = useMemo(
    () =>
      RECIPIENT_TYPES.filter(
        (person) =>
          visibleDesigns.some(
            (d) =>
              (d.occasions || []).includes(draft.occasion) &&
              (d.recipientTypes || ['partner']).includes(person.id)
          ) || person.id === draft.recipientType
      ),
    [draft.occasion, draft.recipientType, visibleDesigns]
  );

  const matchingDesigns = useMemo(
    () =>
      visibleDesigns.filter(
        (d) =>
          ((d.occasions || []).includes(draft.occasion) &&
            (d.recipientTypes || ['partner']).includes(draft.recipientType || 'partner')) ||
          d.slug === initialPage.themeSlug
      ),
    [draft.occasion, draft.recipientType, initialPage.themeSlug, visibleDesigns]
  );

  const selectedTheme = useMemo(
    () =>
      matchingDesigns.find((t) => t.slug === draft.themeSlug) ||
      visibleDesigns.find((t) => t.slug === draft.themeSlug) ||
      matchingDesigns[0] ||
      null,
    [matchingDesigns, visibleDesigns, draft.themeSlug]
  );

  const passcodeWarning = useMemo(
    () =>
      getWeakPasscodeWarning(newPasscode, {
        recipientName: draft.recipientName,
        senderName: draft.senderName,
      }),
    [newPasscode, draft.recipientName, draft.senderName]
  );

  function updateField(field, value) {
    setDraft((prev) => ({ ...prev, [field]: value }));
  }

  function handleSelectDesign(design) {
    setDraft((prev) => ({
      ...prev,
      templateId: design.templateId,
      themeSlug: design.slug,
    }));
  }

  async function handleSave(event) {
    event.preventDefault();
    setError('');
    setStatusMessage('');

    if (!draft.recipientName.trim() || !draft.message.trim()) {
      setError('Recipient name and message are required.');
      return;
    }

    if (newPasscode && newPasscode.length < LIMITS.MIN_PASSCODE_LENGTH) {
      setError(`New passcode must be at least ${LIMITS.MIN_PASSCODE_LENGTH} characters.`);
      return;
    }

    if (draft.showCountdown && !draft.revealAtLocal) {
      setError('Choose a reveal date and time, or turn off the countdown.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        occasion: draft.occasion,
        recipientType: draft.recipientType || 'partner',
        recipientRelation:
          draft.recipientType === 'family' ? draft.recipientRelation || '' : '',
        templateId: draft.templateId,
        themeSlug: selectedTheme?.slug || draft.themeSlug,
        language: draft.language,
        recipientName: draft.recipientName.trim(),
        senderName: draft.senderName.trim(),
        headline: draft.headline.trim(),
        message: draft.message.trim(),
        finalRevealText: draft.finalRevealText.trim(),
        reasons: (draft.reasons || []).map((r) => r.trim()).filter(Boolean),
        herNight:
          draft.templateId === 'her_night'
            ? {
                ...DEFAULT_HER_NIGHT_CONFIG,
                ...(draft.herNight || {}),
                promises: (draft.herNight?.promises || [])
                  .map((p) => p.trim())
                  .filter(Boolean)
                  .slice(0, LIMITS.MAX_PROMISES_PER_PAGE),
              }
            : undefined,
        showCountdown: Boolean(draft.showCountdown),
        revealAt:
          draft.showCountdown && draft.revealAtLocal
            ? new Date(draft.revealAtLocal).toISOString()
            : null,
      };

      if (newPasscode) {
        payload.passcode = newPasscode;
      }

      const response = await fetch(`/api/pages/${initialPage.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Could not save changes.');
        return;
      }

      setNewPasscode('');
      setStatusMessage(
        payload.passcode ? 'Changes and new passcode saved.' : 'Changes saved.'
      );
      router.refresh();
    } catch {
      setError('Could not save changes right now. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function handleAddPhotos(event) {
    const fileList = Array.from(event.target.files || []);
    event.target.value = '';
    if (fileList.length === 0) return;

    setError('');
    setStatusMessage('');

    const remaining = pagePhotoLimit - photos.length;
    if (remaining <= 0) {
      setError(`This page allows up to ${pagePhotoLimit} photos right now.`);
      return;
    }

    setUploadingPhoto(true);
    try {
      const toUpload = fileList.slice(0, remaining);
      for (let i = 0; i < toUpload.length; i += 1) {
        setStatusMessage(`Preparing & uploading photo ${i + 1} of ${toUpload.length}…`);
        const compressed = await compressImageFile(toUpload[i]);

        const formData = new FormData();
        formData.append('photo', compressed.blob, compressed.fileName);
        formData.append('caption', '');
        formData.append('milestoneDate', '');
        formData.append('order', String(photos.length + i));

        const response = await fetch(`/api/pages/${initialPage.id}/photos`, {
          method: 'POST',
          body: formData,
        });
        const data = await response.json();
        if (!response.ok) {
          setError(data?.error || `Photo ${i + 1} could not be added.`);
          return;
        }
        setPhotos((prev) => [...prev, data.photo]);
      }
      setStatusMessage('Photo added safely.');
    } catch (err) {
      setError(err?.message || 'Could not add photo.');
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleSavePhotoMeta(photo) {
    setPhotoBusyId(photo.id);
    setError('');
    setStatusMessage('');
    try {
      const response = await fetch(`/api/pages/${initialPage.id}/photos/${photo.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caption: photo.caption || '',
          milestoneDate: photo.milestoneDate || '',
          photoRole: photo.photoRole || 'standard',
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Could not update photo note.');
        return;
      }
      if (data?.photo?.photoRole && data.photo.photoRole !== 'standard') {
        setPhotos((prev) =>
          prev.map((item) =>
            item.id === photo.id
              ? { ...item, photoRole: data.photo.photoRole }
              : item.photoRole === data.photo.photoRole
                ? { ...item, photoRole: 'standard' }
                : item
          )
        );
      }
      setStatusMessage('Photo note saved.');
    } catch {
      setError('Could not update photo note.');
    } finally {
      setPhotoBusyId(null);
    }
  }

  async function handleToggleHeart(photo) {
    const nextValue = !photo.selectedForHeart;
    const selectedCount = photos.filter((p) => p.selectedForHeart).length;
    if (nextValue && selectedCount >= LIMITS.HEART_COLLAGE_MAX_PHOTOS) {
      setError(`You can pick up to ${LIMITS.HEART_COLLAGE_MAX_PHOTOS} photos for the heart collage.`);
      return;
    }

    setPhotoBusyId(photo.id);
    setError('');
    try {
      const response = await fetch(`/api/pages/${initialPage.id}/photos/${photo.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ selectedForHeart: nextValue }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Could not update heart collage selection.');
        return;
      }
      setPhotos((prev) =>
        prev.map((item) =>
          item.id === photo.id
            ? { ...item, selectedForHeart: Boolean(data.photo.selectedForHeart) }
            : item
        )
      );
    } catch {
      setError('Could not update selection right now.');
    } finally {
      setPhotoBusyId(null);
    }
  }

  async function handleMovePhoto(index, direction) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= photos.length) return;

    const previous = photos;
    const reordered = [...photos];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    const updated = reordered.map((item, idx) => ({ ...item, order: idx }));
    setPhotos(updated);
    setError('');
    setStatusMessage('');

    try {
      const response = await fetch(`/api/pages/${initialPage.id}/photos`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderedIds: updated.map((p) => p.id) }),
      });
      const data = await response.json();
      if (!response.ok) {
        setPhotos(previous);
        setError(data?.error || 'Could not save photo order.');
        return;
      }
      setStatusMessage('Photo order saved.');
    } catch {
      setPhotos(previous);
      setError('Could not save photo order.');
    }
  }

  async function handleReplacePhoto(photoId, event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setPhotoBusyId(photoId);
    setError('');
    setStatusMessage('');
    try {
      const compressed = await compressImageFile(file);
      const formData = new FormData();
      formData.append('photo', compressed.blob, compressed.fileName);

      const response = await fetch(`/api/pages/${initialPage.id}/photos/${photoId}`, {
        method: 'PUT',
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Could not replace photo.');
        return;
      }
      setPhotos((prev) =>
        prev.map((item) => (item.id === photoId ? data.photo : item))
      );
      setStatusMessage('Photo replaced.');
    } catch (err) {
      setError(err?.message || 'Could not replace photo.');
    } finally {
      setPhotoBusyId(null);
    }
  }

  async function handleDeletePhoto(photoId) {
    setPhotoBusyId(photoId);
    setError('');
    setStatusMessage('');
    try {
      const response = await fetch(`/api/pages/${initialPage.id}/photos/${photoId}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Could not remove photo.');
        return;
      }
      setPhotos((prev) => prev.filter((item) => item.id !== photoId));
      setStatusMessage('Photo removed.');
    } catch {
      setError('Could not remove photo.');
    } finally {
      setPhotoBusyId(null);
    }
  }

  async function handleDeletePage() {
    setDeletingPage(true);
    setError('');
    try {
      const response = await fetch(`/api/pages/${initialPage.id}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Could not delete page.');
        return;
      }
      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Could not delete page.');
    } finally {
      setDeletingPage(false);
    }
  }

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
      <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm text-[var(--muted)] hover:text-[var(--text)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Dashboard
          </Link>

          <span className="font-display text-xl font-semibold">Edit page</span>

          <Link
            href={`/preview/${initialPage.id}`}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-elevated)]"
          >
            Open preview
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="flex border-t border-[var(--border)]/70 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileTab('edit')}
            className={`flex-1 py-2.5 text-xs font-semibold ${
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
            className={`flex-1 py-2.5 text-xs font-semibold ${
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
        <div className={`space-y-6 ${mobileTab === 'preview' ? 'hidden lg:block' : 'block'}`}>
          {statusMessage ? (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              {statusMessage}
            </div>
          ) : null}

          {error ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
            >
              {error}
            </div>
          ) : null}

          <form onSubmit={handleSave} className="space-y-6">
            {/* Occasion, Who is it for & Choose a design */}
            <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <div>
                <h2 className="font-display text-2xl font-semibold">Occasion &amp; design</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {availableOccasions.map((occasion) => {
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
                  {availableRecipients.map((person) => {
                    const active = (draft.recipientType || 'partner') === person.id;
                    return (
                      <button
                        key={person.id}
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            recipientType: person.id,
                            recipientRelation:
                              person.id === 'family' ? prev.recipientRelation || '' : '',
                          }))
                        }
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

                {(draft.recipientType || 'partner') === 'family' &&
                (draft.occasion === 'new_year' || draft.templateId === 'year_rewind') ? (
                  <div className="mt-3">
                    <p className="text-[11px] font-medium text-[var(--muted)]">
                      Relation (optional — for suggested wording)
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {RECIPIENT_RELATIONS.map((rel) => {
                        const active = draft.recipientRelation === rel.id;
                        return (
                          <button
                            key={rel.id}
                            type="button"
                            onClick={() =>
                              updateField('recipientRelation', active ? '' : rel.id)
                            }
                            className={`rounded-full px-3.5 py-1 text-xs font-medium transition-colors ${
                              active
                                ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                                : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:bg-[var(--surface-elevated)]'
                            }`}
                          >
                            {rel.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="border-t border-[var(--border)] pt-4">
                <p className="mb-3 text-xs font-medium text-[var(--muted)]">Choose a design</p>
                <DesignPicker
                  designs={matchingDesigns}
                  selectedSlug={selectedTheme?.slug}
                  onSelectDesign={handleSelectDesign}
                />
              </div>
            </section>

            {/* Story */}
            <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <h2 className="font-display text-2xl font-semibold">Story details</h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-medium text-[var(--muted)]">
                  Recipient name *
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={draft.recipientName}
                    onChange={(e) => updateField('recipientName', e.target.value)}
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
                  className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
                />
              </label>

              {draft.templateId === 'year_rewind' ? (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      const suggested = getYearRewindSuggestions(
                        draft.recipientType || 'partner',
                        draft.recipientRelation || ''
                      );
                      setDraft((prev) => ({
                        ...prev,
                        headline: suggested.headline,
                        message: suggested.message,
                        finalRevealText: suggested.finalRevealText,
                        reasons: suggested.reasons,
                      }));
                      setStatusMessage('Suggested wording added — edit any line to make it yours.');
                    }}
                    className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-elevated)]"
                  >
                    Use suggested wording
                  </button>
                </div>
              ) : null}

              {draft.templateId === 'blush_love_story' ? (
                <ReasonsEditor
                  reasons={draft.reasons || []}
                  onChange={(nextReasons) => updateField('reasons', nextReasons)}
                />
              ) : draft.templateId === 'her_night' ? (
                <>
                  <ReasonsEditor
                    reasons={draft.reasons || []}
                    onChange={(nextReasons) => updateField('reasons', nextReasons)}
                    title="Things I love about you (5 stars)"
                    subtitle="Up to 5 reasons that light up into a heart constellation"
                    placeholder="e.g. The way your eyes light up over tiny details."
                    addLabel="Add a star reason"
                    maxItems={5}
                  />
                  <HerNightEditorFields
                    value={draft.herNight}
                    onChange={(nextConfig) => updateField('herNight', nextConfig)}
                  />
                </>
              ) : draft.templateId === 'year_rewind' ? (
                <ReasonsEditor
                  reasons={draft.reasons || []}
                  onChange={(nextReasons) => updateField('reasons', nextReasons)}
                  title="Thank-you notes"
                  subtitle="Short gratitudes from 2026 · Up to 12 notes"
                  placeholder="e.g. Always checking in on the hardest days."
                  addLabel="Add a thank-you note"
                />
              ) : null}
            </section>

            {/* Countdown & Passcode */}
            <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <h2 className="font-display text-2xl font-semibold">Privacy &amp; reveal time</h2>

              <label className="flex items-start gap-2.5 text-sm">
                <input
                  type="checkbox"
                  checked={draft.showCountdown}
                  onChange={(e) => updateField('showCountdown', e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[var(--accent)]"
                />
                <span>
                  <span className="font-medium">Add a countdown before reveal</span>
                  <span className="block text-xs text-[var(--muted)]">
                    Your message and photos stay hidden until this exact time.
                  </span>
                </span>
              </label>

              {draft.occasion === 'new_year' || draft.templateId === 'year_rewind' ? (
                <button
                  type="button"
                  onClick={() => {
                    const target = getNextNewYearLocalInput();
                    setDraft((prev) => ({
                      ...prev,
                      showCountdown: true,
                      revealAtLocal: target,
                    }));
                  }}
                  className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-elevated)]"
                >
                  Set to 12:00 AM, Jan 1 (your local time)
                </button>
              ) : null}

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
                    Change passcode (optional, min {LIMITS.MIN_PASSCODE_LENGTH} characters)
                  </span>
                  <div className="relative mt-1.5 sm:max-w-sm">
                    <input
                      type={showPasscode ? 'text' : 'password'}
                      minLength={LIMITS.MIN_PASSCODE_LENGTH}
                      maxLength={LIMITS.MAX_PASSCODE_LENGTH}
                      value={newPasscode}
                      onChange={(e) => setNewPasscode(e.target.value)}
                      placeholder="Leave blank to keep current passcode"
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
                  Your passcode is never saved in plain text. Repeated wrong guesses are paused
                  automatically to keep the page safe.
                </p>
              </div>
            </section>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Saving…
                  </>
                ) : (
                  'Save changes'
                )}
              </button>
            </div>
          </form>

          {/* Manage Photos */}
          <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-2xl font-semibold">Photos</h2>
                <p className="text-xs text-[var(--muted)]">
                  Whole photos are shown without cropping · Limit {pagePhotoLimit} photos
                </p>
              </div>
              <span className="rounded-full bg-[var(--surface-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--muted)]">
                {photos.length} / {pagePhotoLimit}
              </span>
            </div>

            <PhotoLimitRequestBox
              pageId={initialPage.id}
              currentLimit={pagePhotoLimit}
              initialRequest={initialLimitRequest}
            />

            {draft.templateId === 'blush_love_story' &&
            photos.length > LIMITS.HEART_COLLAGE_MAX_PHOTOS ? (
              <p className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)]/60 px-3 py-2 text-xs text-[var(--muted)]">
                Choose up to <strong>{LIMITS.HEART_COLLAGE_MAX_PHOTOS}</strong> photos for the
                heart collage ({photos.filter((p) => p.selectedForHeart).length} selected). The
                rest appear right below in a gallery.
              </p>
            ) : null}

            {(() => {
              const atLimit = photos.length >= pagePhotoLimit;
              const uploadDisabled = uploadingPhoto || atLimit;
              return (
                <label
                  aria-disabled={uploadDisabled}
                  className={`flex flex-col items-center justify-center rounded-xl border border-dashed px-4 py-5 text-center transition-colors ${
                    uploadDisabled
                      ? 'cursor-not-allowed border-[var(--border)] bg-[var(--surface-elevated)]/55 opacity-60'
                      : 'cursor-pointer border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--surface-elevated)]'
                  }`}
                >
                  {uploadingPhoto ? (
                    <Loader2 className="h-5 w-5 animate-spin text-[var(--accent)]" aria-hidden="true" />
                  ) : (
                    <ImagePlus className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
                  )}
                  <span className="mt-1.5 text-sm font-medium">
                    {uploadingPhoto
                      ? 'Adding photo…'
                      : atLimit
                        ? `Photo limit reached (${photos.length} / ${pagePhotoLimit})`
                        : 'Add another photo'}
                  </span>
                  {atLimit ? (
                    <span className="mt-0.5 text-xs text-[var(--muted)]">
                      Replace or remove a photo, or request more above
                    </span>
                  ) : null}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    disabled={uploadDisabled}
                    onChange={handleAddPhotos}
                    className="sr-only"
                  />
                </label>
              );
            })()}

            {photos.length > 0 ? (
              <div className="space-y-3">
                {photos.map((photo, index) => {
                  const busy = photoBusyId === photo.id;
                  return (
                    <div
                      key={photo.id}
                      className="flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 sm:flex-row"
                    >
                      <SmartPhoto
                        src={photo.previewUrl}
                        alt={photo.caption || `Photo ${index + 1}`}
                        className="h-24 w-full shrink-0 rounded-lg bg-[var(--surface-elevated)] sm:w-24"
                        eager={index < 3}
                      />

                      <div className="flex flex-1 flex-col gap-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
                          <span>
                            Photo {index + 1} · {formatFileSize(photo.bytes)} ({photo.width}×
                            {photo.height})
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              disabled={busy || index === 0}
                              onClick={() => handleMovePhoto(index, -1)}
                              aria-label={`Move photo ${index + 1} up`}
                              className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-1 text-[var(--text)] hover:bg-[var(--surface-elevated)] disabled:opacity-35"
                            >
                              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              disabled={busy || index === photos.length - 1}
                              onClick={() => handleMovePhoto(index, 1)}
                              aria-label={`Move photo ${index + 1} down`}
                              className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-1 text-[var(--text)] hover:bg-[var(--surface-elevated)] disabled:opacity-35"
                            >
                              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <label
                              className={`inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[var(--text)] ${
                                busy
                                  ? 'cursor-not-allowed opacity-40'
                                  : 'cursor-pointer hover:bg-[var(--surface-elevated)]'
                              }`}
                            >
                              <RefreshCw className="h-3 w-3" aria-hidden="true" />
                              Replace
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                disabled={busy}
                                onChange={(e) => handleReplacePhoto(photo.id, e)}
                                className="sr-only"
                              />
                            </label>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleDeletePhoto(photo.id)}
                              className="inline-flex items-center gap-1 text-rose-700 hover:underline disabled:opacity-40"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Remove
                            </button>
                          </div>
                        </div>

                        <input
                          type="text"
                          maxLength={LIMITS.MAX_CAPTION_LENGTH}
                          value={photo.caption}
                          onChange={(e) =>
                            setPhotos((prev) =>
                              prev.map((item) =>
                                item.id === photo.id
                                  ? { ...item, caption: e.target.value }
                                  : item
                              )
                            )
                          }
                          placeholder="Short caption (optional)"
                          className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--text)]"
                        />

                        <div className="flex flex-wrap items-center gap-2">
                          {draft.templateId === 'her_night' ? (
                            <select
                              aria-label={`Scene role for photo ${index + 1}`}
                              value={photo.photoRole || 'standard'}
                              disabled={busy}
                              onChange={(e) => {
                                const nextRole = e.target.value;
                                setPhotos((prev) =>
                                  prev.map((item) => {
                                    if (item.id === photo.id) {
                                      return { ...item, photoRole: nextRole };
                                    }
                                    if (nextRole !== 'standard' && item.photoRole === nextRole) {
                                      return { ...item, photoRole: 'standard' };
                                    }
                                    return item;
                                  })
                                );
                              }}
                              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--text)]"
                            >
                              <option value="standard">Story photo</option>
                              <option value="first">The day I knew</option>
                              <option value="secret">Secret scratch photo</option>
                              <option value="puzzle">Puzzle photo</option>
                            </select>
                          ) : null}

                          {draft.templateId === 'story_timeline' ||
                          draft.templateId === 'year_rewind' ? (
                            <input
                              type="text"
                              maxLength={40}
                              value={photo.milestoneDate}
                              onChange={(e) =>
                                setPhotos((prev) =>
                                  prev.map((item) =>
                                    item.id === photo.id
                                      ? { ...item, milestoneDate: e.target.value }
                                      : item
                                  )
                                )
                              }
                              placeholder={
                                draft.templateId === 'year_rewind'
                                  ? 'Month or moment (e.g. Aug 2026)'
                                  : 'Year or date label'
                              }
                              className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--text)]"
                            />
                          ) : null}
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleSavePhotoMeta(photo)}
                            className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-elevated)] disabled:opacity-40"
                          >
                            {busy ? (
                              <>
                                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                                Saving…
                              </>
                            ) : (
                              'Save note'
                            )}
                          </button>

                          {draft.templateId === 'blush_love_story' &&
                          photos.length > LIMITS.HEART_COLLAGE_MAX_PHOTOS ? (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleToggleHeart(photo)}
                              className={`rounded-full border px-3 py-1 text-xs font-medium disabled:opacity-40 ${
                                photo.selectedForHeart
                                  ? 'border-[#b8324f] bg-[#f8dde3] text-[#b8324f]'
                                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]'
                              }`}
                            >
                              {photo.selectedForHeart ? 'In heart ✓' : 'Add to heart'}
                            </button>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : null}
          </section>

          {/* Delete Page */}
          <section className="rounded-2xl border border-rose-200 bg-rose-50/60 p-5">
            <h2 className="text-sm font-semibold text-rose-900">Delete this page</h2>
            <p className="mt-1 text-xs text-rose-800/80">
              This permanently removes the surprise page and all of its private photos.
            </p>
            {confirmDeletePage ? (
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={deletingPage}
                  onClick={handleDeletePage}
                  className="inline-flex items-center gap-1.5 rounded-full bg-rose-700 px-4 py-2 text-xs font-medium text-white hover:opacity-90 disabled:opacity-50"
                >
                  {deletingPage ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      Deleting…
                    </>
                  ) : (
                    'Yes, delete permanently'
                  )}
                </button>
                <button
                  type="button"
                  disabled={deletingPage}
                  onClick={() => setConfirmDeletePage(false)}
                  className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-medium text-[var(--text)]"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDeletePage(true)}
                className="mt-3 inline-flex items-center gap-1 rounded-full border border-rose-300 bg-white px-4 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Delete page
              </button>
            )}
          </section>
        </div>

        {/* Live 360px preview using the shared template component */}
        <aside className={`${mobileTab === 'edit' ? 'hidden lg:block' : 'block'}`}>
          <div className="lg:sticky lg:top-20">
            <PhonePreview draft={draft} theme={selectedTheme} photos={photos} />
          </div>
        </aside>
      </main>
    </div>
  );
}
