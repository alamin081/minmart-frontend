/**
 * CategoryFormModal — 5-tab modal for create/edit
 * Focus trap, Escape close, dirty state warning, field-level errors
 */
'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Loader2, AlertCircle } from 'lucide-react';
import { BasicInfoTab } from './tabs/BasicInfoTab';
import { DisplayTab } from './tabs/DisplayTab';
import { VisibilityTab } from './tabs/VisibilityTab';
import { SeoTab } from './tabs/SeoTab';
import { InfoTab } from './tabs/InfoTab';
import { useCreateCategory, useUpdateCategory, useDeleteCategory, useUploadCategoryImage } from '../../hooks/useCategoryMutations';
import { findNodeById, categoryToFormValues, formValuesToCreateDto, formValuesToUpdateDto } from '../../utils/category.utils';
import { DEFAULT_FORM_VALUES, SLUG_REGEX } from '../../constants/category.constants';
import type { CategoryFormValues, CategoryModalMode, CategoryTreeNode } from '../../types/category.types';
import toast from 'react-hot-toast';

// ── Zod Schema ───────────────────────────────────────────

const categoryFormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name too long'),
  slug: z
    .string()
    .max(100)
    .regex(/^[a-z0-9][a-z0-9-]*[a-z0-9]$/, 'Slug must be lowercase, start/end with letter or number, hyphens only')
    .optional()
    .or(z.literal('')),
  description: z.string().max(500, 'Description too long').optional().or(z.literal('')),
  parentId: z.number().nullable().optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().min(0).default(0),
  icon: z.string().optional().or(z.literal('')),
  imageUrl: z.string().optional().or(z.literal('')),
  bannerImage: z.string().optional().or(z.literal('')),
  themeColor: z
    .string()
    .regex(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/, 'Theme color must be a valid hex color (e.g., #4CAF50)')
    .optional()
    .or(z.literal('')),
  isFeatured: z.boolean().default(false),
  showInHomepage: z.boolean().default(false),
  showInMenu: z.boolean().default(true),
  seoTitle: z.string().max(60, 'SEO title too long').optional().or(z.literal('')),
  seoDescription: z.string().max(160, 'SEO description too long').optional().or(z.literal('')),
  seoKeywords: z.string().optional().or(z.literal('')),
});

// ── Tab Definitions ──────────────────────────────────────

type TabId = 'basic' | 'display' | 'visibility' | 'seo' | 'info';

const TABS: { id: TabId; label: string; editOnly?: boolean }[] = [
  { id: 'basic', label: 'Basic Info' },
  { id: 'display', label: 'Display' },
  { id: 'visibility', label: 'Visibility' },
  { id: 'seo', label: 'SEO' },
  { id: 'info', label: 'Info', editOnly: true },
];

// ── Props ────────────────────────────────────────────────

interface CategoryFormModalProps {
  mode: CategoryModalMode | null;
  tree: CategoryTreeNode[];
  onClose: () => void;
  onSuccess: (id: number) => void;
}

export function CategoryFormModal({ mode, tree, onClose, onSuccess }: CategoryFormModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<TabId>('basic');
  const [showDiscardDialog, setShowDiscardDialog] = useState(false);

  const isEdit = mode?.type === 'edit';
  const editingId = isEdit ? mode.categoryId : null;
  const editingNode = editingId ? findNodeById(tree, editingId) : null;

  // Determine initial form values
  const defaultValues: CategoryFormValues = editingNode
    ? categoryToFormValues(editingNode)
    : {
        ...DEFAULT_FORM_VALUES,
        parentId: mode?.type === 'create' ? (mode.parentId ?? undefined) : undefined,
      };

  const [pendingFiles, setPendingFiles] = useState<Record<string, File>>({});
  const [isUploadingPendingFiles, setIsUploadingPendingFiles] = useState(false);
  const uploadMut = useUploadCategoryImage();

  const handleCreateSuccess = async (newId: number) => {
    const fileEntries = Object.entries(pendingFiles);
    if (fileEntries.length > 0) {
      setIsUploadingPendingFiles(true);
      try {
        for (const [imageType, file] of fileEntries) {
          await uploadMut.mutateAsync({ id: newId, imageType, file });
        }
      } catch (err) {
        console.error('Failed to upload some pending files:', err);
      } finally {
        setIsUploadingPendingFiles(false);
      }
    }
    setPendingFiles({});
    onSuccess(newId);
  };

  const createMut = useCreateCategory({ onSuccess: handleCreateSuccess });
  const updateMut = useUpdateCategory({ onSuccess: (id) => onSuccess(id) });
  const deleteMut = useDeleteCategory();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isDirty, isSubmitting },
    reset,
    setError,
  } = useForm<CategoryFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Zod v4 input/output type mismatch with RHF resolver
    resolver: zodResolver(categoryFormSchema) as never,
    defaultValues,
    mode: 'onBlur',
  });

  const watchedParentId = watch('parentId');
  const resolvedCategoryLevel = useMemo(() => {
    if (editingNode) {
      return editingNode.level || 1;
    }
    if (watchedParentId) {
      const parentNode = findNodeById(tree, watchedParentId);
      return parentNode ? (parentNode.level || 1) + 1 : 1;
    }
    return 1;
  }, [editingNode, watchedParentId, tree]);

  // Reset form when mode changes
  useEffect(() => {
    if (mode) {
      const vals = editingNode
        ? categoryToFormValues(editingNode)
        : { ...DEFAULT_FORM_VALUES, parentId: mode.type === 'create' ? (mode.parentId ?? undefined) : undefined };
      reset(vals);
      setPendingFiles({});
      setActiveTab('basic');
    }
  }, [mode, editingNode, reset]);

  // Focus trap + Escape
  useEffect(() => {
    if (!mode) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      }
      // Focus trap
      if (e.key === 'Tab' && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [mode, isDirty]);

  const handleClose = useCallback(() => {
    if (isDirty) {
      setShowDiscardDialog(true);
    } else {
      onClose();
    }
  }, [isDirty, onClose]);

  const handleApiErrors = useCallback(
    (err: any) => {
      const responseData = err?.data;
      const messages = responseData?.message;

      if (err?.status === 400 && messages) {
        const msgArray = Array.isArray(messages) ? messages : [messages];
        let hasFieldErrors = false;

        const fieldMapping: Record<string, keyof CategoryFormValues> = {
          name: 'name',
          slug: 'slug',
          description: 'description',
          parent_id: 'parentId',
          is_active: 'isActive',
          sort_order: 'sortOrder',
          image_url: 'imageUrl',
          banner_image: 'bannerImage',
          theme_color: 'themeColor',
          is_featured: 'isFeatured',
          show_in_homepage: 'showInHomepage',
          show_in_menu: 'showInMenu',
          seo_title: 'seoTitle',
          seo_description: 'seoDescription',
          seo_keywords: 'seoKeywords',
        };

        msgArray.forEach((msg: string) => {
          const word = msg.split(' ')[0];
          const cleanWord = word.replace(/['"`]/g, '');
          const mappedField = fieldMapping[cleanWord];

          if (mappedField) {
            setError(mappedField, {
              type: 'server',
              message: msg,
            });
            hasFieldErrors = true;
          }
        });

        if (!hasFieldErrors) {
          toast.error(err.message || 'Validation error occurred');
        }
      } else {
        toast.error(err.message || 'An error occurred');
      }
    },
    [setError],
  );

  const onSubmit = useCallback(
    (values: CategoryFormValues) => {
      const createDto = formValuesToCreateDto(values);
      const updateDto = formValuesToUpdateDto(values);

      // Fields that can be explicitly cleared (set to null) in the database.
      // When user clears these, we must send null — not omit the key.
      const NULLABLE_FIELDS = new Set([
        'icon', 'image_url', 'banner_image', 'theme_color',
        'seo_title', 'seo_description', 'seo_keywords', 'description',
      ]);

      const cleanPayload = (dto: any) => {
        // Build a map of original DB values for comparison during edits
        const originalValues: Record<string, any> = editingNode
          ? {
              icon: editingNode.icon,
              image_url: editingNode.image_url,
              banner_image: editingNode.banner_image,
              theme_color: editingNode.theme_color,
              seo_title: editingNode.seo_title,
              seo_description: editingNode.seo_description,
              seo_keywords: editingNode.seo_keywords,
              description: editingNode.description,
            }
          : {};

        return Object.entries(dto).reduce((acc, [key, val]) => {
          if (key === 'name') {
            acc[key] = val;
            return acc;
          }

          // SAFETY: Only send parent_id during edits if the user actually changed it.
          // Previously, sending parent_id=null for any edit would cause the backend
          // to move the category to root — even when the user only toggled a visibility flag.
          if (key === 'parent_id' && isEdit) {
            const originalParentId = editingNode?.parent_id ?? null;
            const newParentId = val === undefined || val === null ? null : Number(val);
            const originalNumeric = originalParentId === null ? null : Number(originalParentId);

            // Only include parent_id if it actually changed
            if (newParentId !== originalNumeric) {
              acc[key] = newParentId;
            }
            // If unchanged, omit it entirely — backend won't touch parent
            return acc;
          }

          // Handle nullable fields: if user cleared a previously-set value, send null
          if (NULLABLE_FIELDS.has(key)) {
            const isEmpty = val === undefined || val === null || val === '';
            if (isEmpty && isEdit) {
              // Only send null if the field previously had a value (to clear it)
              const originalVal = originalValues[key];
              if (originalVal !== null && originalVal !== undefined && originalVal !== '') {
                acc[key] = null;
              }
              // If it was already null/empty, omit — no change needed
            } else if (!isEmpty) {
              acc[key] = val;
            }
            return acc;
          }

          if (val !== undefined && val !== null && val !== '') {
            acc[key] = val;
          }
          return acc;
        }, {} as any);
      };


      if (isEdit && editingId) {
        updateMut.mutate(
          { id: editingId, data: cleanPayload(updateDto) },
          {
            onError: (err) => handleApiErrors(err),
          },
        );
      } else {
        createMut.mutate(
          cleanPayload(createDto),
          {
            onError: (err) => handleApiErrors(err),
          },
        );
      }
    },
    [isEdit, editingId, editingNode, createMut, updateMut, handleApiErrors],
  );

  const handleDelete = useCallback(() => {
    if (editingId) {
      deleteMut.mutate(editingId, {
        onSuccess: () => onClose(),
      });
    }
  }, [editingId, deleteMut, onClose]);

  const isMutating = createMut.isPending || updateMut.isPending || isUploadingPendingFiles;
  const slug = watch('slug');

  if (!mode) return null;

  const visibleTabs = TABS.filter((t) => !t.editOnly || isEdit);

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" onClick={handleClose} aria-hidden="true" />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={isEdit ? `Edit ${editingNode?.name}` : 'New Category'}>
        <div ref={modalRef} className="bg-white rounded-2xl shadow-2xl w-full max-w-[720px] max-h-[80vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between shrink-0">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {isEdit ? editingNode?.name || 'Edit Category' : 'New Category'}
              </h2>
              {editingNode?.path && (
                <p className="text-xs text-gray-400 font-mono mt-0.5">{editingNode.path}</p>
              )}
              {mode.type === 'create' && mode.parentId && (
                <p className="text-xs text-gray-400 mt-0.5">
                  Parent: {findNodeById(tree, mode.parentId)?.name || 'Unknown'}
                </p>
              )}
            </div>
            <button onClick={handleClose} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors" aria-label="Close modal">
              <X size={20} />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-100 px-6 overflow-x-auto shrink-0">
            {visibleTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-violet-600 text-violet-700'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Body */}
          <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto">
            <div className="p-6">
              {/* Mutation error banner */}
              {(createMut.error || updateMut.error) && (
                <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3 mb-4">
                  <AlertCircle size={16} className="text-red-500 mt-0.5 shrink-0" />
                  <p className="text-xs text-red-600">
                    {(createMut.error as { message?: string })?.message || (updateMut.error as { message?: string })?.message || 'An error occurred'}
                  </p>
                </div>
              )}

              {activeTab === 'basic' && (
                <BasicInfoTab register={register} setValue={setValue} watch={watch} errors={errors} tree={tree} editingId={editingId} />
              )}
              {activeTab === 'display' && (
                <DisplayTab
                  register={register}
                  setValue={setValue}
                  watch={watch}
                  categoryLevel={resolvedCategoryLevel}
                  categoryId={editingId}
                  categoryNode={editingNode}
                  pendingFiles={pendingFiles}
                  setPendingFiles={setPendingFiles}
                />
              )}
              {activeTab === 'visibility' && (
                <VisibilityTab register={register} watch={watch} />
              )}
              {activeTab === 'seo' && (
                <SeoTab register={register} setValue={setValue} watch={watch} slug={slug} />
              )}
              {activeTab === 'info' && editingNode && (
                <InfoTab category={editingNode} onDelete={handleDelete} isDeleting={deleteMut.isPending} />
              )}
            </div>
          </form>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between shrink-0">
            <div>
              {isDirty && (
                <p className="text-xs text-amber-600 font-medium" aria-live="polite">
                  ● Unsaved changes
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmit(onSubmit)}
                disabled={isMutating}
                className="flex items-center gap-1.5 px-5 py-2.5 bg-violet-600 text-white rounded-xl text-sm font-bold hover:bg-violet-700 transition-colors disabled:opacity-50 shadow-sm"
              >
                {isMutating ? (
                  <><Loader2 size={14} className="animate-spin" /> Saving...</>
                ) : (
                  isEdit ? 'Save Changes' : 'Create Category'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Discard Changes Dialog */}
      {showDiscardDialog && (
        <>
          <div className="fixed inset-0 z-[60] bg-black/30" />
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="alertdialog" aria-modal="true" aria-label="Unsaved changes">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
              <h3 className="text-base font-bold text-gray-900">Unsaved Changes</h3>
              <p className="text-sm text-gray-500 mt-2">You have unsaved changes. Are you sure you want to close?</p>
              <div className="flex justify-end gap-2 mt-5">
                <button
                  onClick={() => setShowDiscardDialog(false)}
                  className="px-4 py-2 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Keep Editing
                </button>
                <button
                  onClick={() => { setShowDiscardDialog(false); onClose(); }}
                  className="px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-bold hover:bg-red-700"
                >
                  Discard Changes
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
