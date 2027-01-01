'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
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
import { DesignPicker } from '@/components/editor/DesignPicker';
import { ReasonsEditor } from '@/components/editor/ReasonsEditor';
import { HerNightEditorFields } from '@/components/editor/HerNightEditorFields';

function generateLocalId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `photo-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function EditorClient({
  approvedThemes = [],
  isAuthenticated = false,
  initialDesign = '',
  initialTemplate = '',
  initialOccasion = '',
  resumedFromLogin = false,
}) {
  const router = useRouter();
  // Only expose launch-ready designs on NEW pages (hides Story Timeline & Midnight Envelope).
  const activeDesigns = useMemo(
    () => approvedThemes.filter((t) => LIVE_TEMPLATE_IDS.includes(t.templateId)),
    [approvedThemes]
  );

  // Only show occasions that have at least one matching design.
  const availableOccasions = useMemo(
    () =>
      OCCASIONS.filter((occ) =>
        activeDesigns.some((design) => (design.occasions || []).includes(occ.id))
      ),
    [activeDesigns]
  );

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

      // Honor ?design=<slug> (or ?template=<id>) from /designs even if a local draft exists,
      // while keeping all of the user's draft text and photos intact.
      const requestedDesign =
        !resumedFromLogin && activeDesigns.length > 0
          ? (initialDesign && activeDesigns.find((d) => d.slug === initialDesign)) ||
            (initialTemplate && activeDesigns.find((d) => d.templateId === initialTemplate)) ||
            null
          : null;

      if (requestedDesign) {
        nextDraft.templateId = requestedDesign.templateId;
        nextDraft.themeSlug = requestedDesign.slug;

        if (!(requestedDesign.occasions || []).includes(nextDraft.occasion)) {
          nextDraft.occasion = requestedDesign.occasions?.[0] || nextDraft.occasion;
        }
        if (
          !(requestedDesign.recipientTypes || ['partner']).includes(
            nextDraft.recipientType || 'partner'
          )
        ) {
          nextDraft.recipientType = requestedDesign.recipientTypes?.[0] || 'partner';
        }
      } else if (
        activeDesigns.length > 0 &&
        !activeDesigns.some(
          (d) => d.templateId === nextDraft.templateId && d.slug === nextDraft.themeSlug
        )
      ) {
        const preferred =
          (initialDesign && activeDesigns.find((d) => d.slug === initialDesign)) ||
          (initialTemplate && activeDesigns.find((d) => d.templateId === initialTemplate)) ||
          activeDesigns[0];
        nextDraft.templateId = preferred.templateId;
        nextDraft.themeSlug = preferred.slug;
      }

      // Honor ?occasion=<id> from the seasonal banner when no explicit design overrides it.
      if (
        !resumedFromLogin &&
        !requestedDesign &&
        initialOccasion &&
        availableOccasions.some((o) => o.id === initialOccasion)
      ) {
        nextDraft.occasion = initialOccasion;
        const matchingForOccasion = activeDesigns.filter((d) =>
          (d.occasions || []).includes(initialOccasion)
        );
        if (
          matchingForOccasion.length > 0 &&
          !matchingForOccasion.some(
            (d) =>
              d.slug === nextDraft.themeSlug &&
              (d.recipientTypes || ['partner']).includes(nextDraft.recipientType || 'partner')
          )
        ) {
          const picked = matchingForOccasion[0];
          nextDraft.templateId = picked.templateId;
          nextDraft.themeSlug = picked.slug;
          nextDraft.recipientType = picked.recipientTypes?.[0] || 'partner';
        }
      }

      if (
        availableOccasions.length > 0 &&
        !availableOccasions.some((o) => o.id === nextDraft.occasion)
      ) {
        nextDraft.occasion = availableOccasions[0].id;
      }

      const matchingRecipients = RECIPIENT_TYPES.filter((person) =>
        activeDesigns.some(
          (d) =>
            (d.occasions || []).includes(nextDraft.occasion) &&
            (d.recipientTypes || ['partner']).includes(person.id)
        )
      );
      if (
        matchingRecipients.length > 0 &&
        !matchingRecipients.some((r) => r.id === nextDraft.recipientType)
      ) {
        nextDraft.recipientType = matchingRecipients[0].id;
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
  }, [activeDesigns, availableOccasions, initialDesign, initialOccasion, initialTemplate, isAuthenticated, resumedFromLogin]);

  // Persist non-secret draft fields whenever they change after hydration
  useEffect(() => {
    if (!hydrated) return;
    saveDraftFields(draft);
  }, [draft, hydrated]);

  // Only show recipient types that have at least one design matching the selected occasion.
  const availableRecipients = useMemo(
    () =>
      RECIPIENT_TYPES.filter((person) =>
        activeDesigns.some(
          (d) =>
            (d.occasions || []).includes(draft.occasion) &&
            (d.recipientTypes || ['partner']).includes(person.id)
        )
      ),
    [activeDesigns, draft.occasion]
  );

  // Only show designs that match BOTH the selected occasion and recipient.
  const matchingDesigns = useMemo(
    () =>
      activeDesigns.filter(
        (d) =>
          (d.occasions || []).includes(draft.occasion) &&
          (d.recipientTypes || ['partner']).includes(draft.recipientType || 'partner')
      ),
    [activeDesigns, draft.occasion, draft.recipientType]
  );

  const selectedTheme = useMemo(
    () =>
      matchingDesigns.find((t) => t.slug === draft.themeSlug) ||
      matchingDesigns[0] ||
      activeDesigns[0] ||
      null,
    [matchingDesigns, activeDesigns, draft.themeSlug]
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

  function handleOccasionChange(occasionId) {
    const validRecipients = RECIPIENT_TYPES.filter((person) =>
      activeDesigns.some(
        (d) =>
          (d.occasions || []).includes(occasionId) &&
          (d.recipientTypes || ['partner']).includes(person.id)
      )
    );
    const nextRecipient = validRecipients.some((r) => r.id === draft.recipientType)
      ? draft.recipientType
      : validRecipients[0]?.id || 'partner';
    const nextMatching = activeDesigns.filter(
      (d) =>
        (d.occasions || []).includes(occasionId) &&
        (d.recipientTypes || ['partner']).includes(nextRecipient)
    );
    const nextDesign =
      nextMatching.find((d) => d.slug === draft.themeSlug) || nextMatching[0];

    setDraft((prev) => ({
      ...prev,
      occasion: occasionId,
      recipientType: nextRecipient,
      templateId: nextDesign?.templateId || prev.templateId,
      themeSlug: nextDesign?.slug || prev.themeSlug,
    }));
  }

  function handleRecipientChange(recipientId) {
    const nextMatching = activeDesigns.filter(
      (d) =>
        (d.occasions || []).includes(draft.occasion) &&
        (d.recipientTypes || ['partner']).includes(recipientId)
    );
    const nextDesign =
      nextMatching.find((d) => d.slug === draft.themeSlug) || nextMatching[0];

    setDraft((prev) => ({
      ...prev,
      recipientType: recipientId,
      recipientRelation: recipientId === 'family' ? prev.recipientRelation || '' : '',
      templateId: nextDesign?.templateId || prev.templateId,
      themeSlug: nextDesign?.slug || prev.themeSlug,
    }));
  }

  function handleApplyYearRewindSuggestions() {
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
    setNotice('Suggested wording added — edit any line to make it yours.');
  }

  function handleSelectDesign(design) {
    setDraft((prev) => ({
      ...prev,
      templateId: design.templateId,
      themeSlug: design.slug,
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
          photoRole: 'standard',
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
    const nextPhotos = photos.map((item) => {
      if (item.id === photoId) {
        return { ...item, [field]: value };
      }
      if (field === 'photoRole' && value !== 'standard' && item.photoRole === value) {
        return { ...item, photoRole: 'standard' };
      }
      return item;
    });
    setPhotos(nextPhotos);

    for (const item of nextPhotos) {
      if (!item.uploaded && item.blob) {
        await saveDraftPhoto({
          id: item.id,
          blob: item.blob,
          fileName: item.fileName,
          mimeType: item.mimeType,
          width: item.width,
          height: item.height,
          bytes: item.bytes,
          caption: item.caption,
          milestoneDate: item.milestoneDate,
          photoRole: item.photoRole || 'standard',
          order: item.order,
        }).catch(() => {});
      }
    }
  }

  async function handleRemovePhoto(photoId) {
    const target = photos.find((item) => item.id === photoId);
    if (target?.previewUrl?.startsWith('blob:')) {
      URL.revokeObjectURL(target.previewUrl);
    }
    const next = photos
      .filter((item) => item.id !== photoId)
      .map((item, idx) => ({ ...item, order: idx }));
    setPhotos(next);
    await deleteDraftPhoto(photoId);
    for (const item of next) {
      if (!item.uploaded && item.blob) {
        await saveDraftPhoto({
          id: item.id,
          blob: item.blob,
          fileName: item.fileName,
          mimeType: item.mimeType,
          width: item.width,
          height: item.height,
          bytes: item.bytes,
          caption: item.caption,
          milestoneDate: item.milestoneDate,
          photoRole: item.photoRole || 'standard',
          order: item.order,
        });
      }
    }
  }

  async function handleMovePhoto(index, direction) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= photos.length) return;
    const reordered = [...photos];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    const updated = reordered.map((item, idx) => ({ ...item, order: idx }));
    setPhotos(updated);
    for (const item of updated) {
      if (!item.uploaded && item.blob) {
        await saveDraftPhoto({
          id: item.id,
          blob: item.blob,
          fileName: item.fileName,
          mimeType: item.mimeType,
          width: item.width,
          height: item.height,
          bytes: item.bytes,
          caption: item.caption,
          milestoneDate: item.milestoneDate,
          photoRole: item.photoRole || 'standard',
          order: item.order,
        });
      }
    }
  }

  async function handleReplaceDraftPhoto(photoId, event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setError('');
    setCompressing(true);
    try {
      const compressed = await compressImageFile(file);
      const existing = photos.find((item) => item.id === photoId);
      if (!existing) return;

      if (existing.previewUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(existing.previewUrl);
      }

      const replacement = {
        ...existing,
        blob: compressed.blob,
        fileName: compressed.fileName,
        mimeType: compressed.mimeType,
        width: compressed.width,
        height: compressed.height,
        bytes: compressed.bytes,
        previewUrl: URL.createObjectURL(compressed.blob),
        uploaded: false,
      };

      await saveDraftPhoto({
        id: replacement.id,
        blob: replacement.blob,
        fileName: replacement.fileName,
        mimeType: replacement.mimeType,
        width: replacement.width,
        height: replacement.height,
        bytes: replacement.bytes,
        caption: replacement.caption,
        milestoneDate: replacement.milestoneDate,
        photoRole: replacement.photoRole || 'standard',
        order: replacement.order,
      });

      setPhotos((prev) =>
        prev.map((item) => (item.id === photoId ? replacement : item))
      );
      setNotice('Photo replaced.');
    } catch (err) {
      setError(err?.message || 'Could not replace photo.');
    } finally {
      setCompressing(false);
    }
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
            recipientRelation:
              draft.recipientType === 'family' ? draft.recipientRelation || '' : '',
            templateId: draft.templateId,
            themeSlug: selectedTheme.slug,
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
                    ...DEFAULT_DRAFT.herNight,
                    ...(draft.herNight || {}),
                    promises: (draft.herNight?.promises || [])
                      .map((p) => p.trim())
                      .filter(Boolean)
                      .slice(0, LIMITS.MAX_PROMISES_PER_PAGE),
                  }
                : undefined,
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
        formData.append('photoRole', photo.photoRole || 'standard');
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
                {availableOccasions.map((occasion) => {
                  const active = draft.occasion === occasion.id;
                  return (
                    <button
                      key={occasion.id}
                      type="button"
                      onClick={() => handleOccasionChange(occasion.id)}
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

            {availableRecipients.length > 0 ? (
              <div className="border-t border-[var(--border)] pt-4">
                <p className="text-xs font-medium text-[var(--muted)]">Who is it for?</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {availableRecipients.map((person) => {
                    const active = (draft.recipientType || 'partner') === person.id;
                    return (
                      <button
                        key={person.id}
                        type="button"
                        onClick={() => handleRecipientChange(person.id)}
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
            ) : null}
          </section>

          {/* Step B: Unified "Choose a design" picker */}
          <section className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-2xl font-semibold">2. Choose a design</h2>
                <p className="mt-0.5 text-xs text-[var(--muted)]">
                  Showing designs made for your occasion and recipient.
                </p>
              </div>
              <Link
                href="/designs"
                className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-elevated)]"
              >
                See designs
              </Link>
            </div>

            <DesignPicker
              designs={matchingDesigns}
              selectedSlug={selectedTheme?.slug}
              onSelectDesign={handleSelectDesign}
            />
          </section>

          {/* Step C: Details */}
          <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-semibold">3. Write your story</h2>
              {draft.templateId === 'year_rewind' ? (
                <button
                  type="button"
                  onClick={handleApplyYearRewindSuggestions}
                  className="rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-elevated)]"
                >
                  Use suggested wording
                </button>
              ) : null}
            </div>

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

            {(() => {
              const atLimit = photos.length >= LIMITS.MAX_PHOTOS_PER_PAGE;
              const uploadDisabled = compressing || atLimit || publishing;
              return (
                <label
                  aria-disabled={uploadDisabled}
                  className={`flex flex-col items-center justify-center rounded-xl border border-dashed px-4 py-6 text-center transition-colors ${
                    uploadDisabled
                      ? 'cursor-not-allowed border-[var(--border)] bg-[var(--surface-elevated)]/55 opacity-60'
                      : 'cursor-pointer border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--surface-elevated)]'
                  }`}
                >
                  {compressing ? (
                    <Loader2 className="h-6 w-6 animate-spin text-[var(--accent)]" aria-hidden="true" />
                  ) : (
                    <ImagePlus className="h-6 w-6 text-[var(--accent)]" aria-hidden="true" />
                  )}
                  <span className="mt-2 text-sm font-medium">
                    {compressing
                      ? 'Preparing photos…'
                      : atLimit
                        ? `Photo limit reached (${photos.length} / ${LIMITS.MAX_PHOTOS_PER_PAGE})`
                        : 'Choose JPEG, PNG, or WebP photos'}
                  </span>
                  <span className="mt-0.5 text-xs text-[var(--muted)]">
                    {atLimit
                      ? 'Remove or replace an existing photo to swap it out'
                      : 'Saved in your browser while you edit, even before sign-in'}
                  </span>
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
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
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
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              disabled={publishing || index === 0}
                              onClick={() => handleMovePhoto(index, -1)}
                              aria-label={`Move photo ${index + 1} up`}
                              className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-1 text-[var(--text)] hover:bg-[var(--surface-elevated)] disabled:opacity-35"
                            >
                              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              disabled={publishing || index === photos.length - 1}
                              onClick={() => handleMovePhoto(index, 1)}
                              aria-label={`Move photo ${index + 1} down`}
                              className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-1 text-[var(--text)] hover:bg-[var(--surface-elevated)] disabled:opacity-35"
                            >
                              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <label
                              className={`inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[var(--text)] ${
                                publishing || compressing
                                  ? 'cursor-not-allowed opacity-40'
                                  : 'cursor-pointer hover:bg-[var(--surface-elevated)]'
                              }`}
                            >
                              <RefreshCw className="h-3 w-3" aria-hidden="true" />
                              Replace
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                disabled={publishing || compressing}
                                onChange={(e) => handleReplaceDraftPhoto(photo.id, e)}
                                className="sr-only"
                              />
                            </label>
                            <button
                              type="button"
                              disabled={publishing}
                              onClick={() => handleRemovePhoto(photo.id)}
                              className="inline-flex items-center gap-1 text-rose-700 hover:underline disabled:opacity-40"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Remove
                            </button>
                          </div>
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

                      {draft.templateId === 'her_night' ? (
                        <select
                          aria-label={`Scene role for photo ${index + 1}`}
                          value={photo.photoRole || 'standard'}
                          disabled={photo.uploaded || publishing}
                          onChange={(e) =>
                            handlePhotoMetaChange(photo.id, 'photoRole', e.target.value)
                          }
                          className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--text)]"
                        >
                          <option value="standard">Story photo</option>
                          <option value="first">The day I knew (polaroid develop)</option>
                          <option value="secret">Secret photo (scratch game)</option>
                          <option value="puzzle">Puzzle photo (3×3 game)</option>
                        </select>
                      ) : null}

                      {draft.templateId === 'story_timeline' || draft.templateId === 'year_rewind' ? (
                        <input
                          type="text"
                          maxLength={40}
                          value={photo.milestoneDate}
                          disabled={photo.uploaded || publishing}
                          onChange={(e) =>
                            handlePhotoMetaChange(photo.id, 'milestoneDate', e.target.value)
                          }
                          placeholder={
                            draft.templateId === 'year_rewind'
                              ? 'Month or moment (e.g. Aug 2026)'
                              : 'Year or date label (e.g. Oct 2022)'
                          }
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
