import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '../../components/ui/Button';
import { Dropdown } from '../../components/ui/Dropdown';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';

const taskSchema = z.object({
  title: z.string().trim().min(1, 'Task title is required.').max(120, 'Keep title under 120 characters.'),
  description: z.string().max(400, 'Keep description under 400 characters.').optional(),
  subjectId: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
});

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

export function TaskFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialTask = null,
  subjects = [],
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      subjectId: '',
      priority: 'medium',
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        title: initialTask?.title || '',
        description: initialTask?.description || '',
        subjectId: initialTask?.subjectId || '',
        priority: initialTask?.priority || 'medium',
      });
    }
  }, [isOpen, initialTask, reset]);

  const subjectOptions = subjects.map((s) => ({
    value: s.id,
    label: s.code ? `${s.name} (${s.code})` : s.name,
  }));

  const handleFormSubmit = async (values) => {
    await onSubmit(values);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialTask ? 'Edit Task' : 'New Study Task'}
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        <Input
          label="Title"
          placeholder="e.g. Summarize Chapter 5 notes"
          error={errors.title?.message}
          {...register('title')}
        />

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="task-description"
            className="text-xs font-medium uppercase tracking-wider text-[var(--text-olive)]"
          >
            Description (Optional)
          </label>
          <textarea
            id="task-description"
            rows={3}
            placeholder="Notes, page numbers, or key concepts to cover..."
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-graphite)] placeholder:text-[var(--text-olive)]/70 focus:outline-none focus:border-[var(--text-graphite)]"
            {...register('description')}
          />
          {errors.description && (
            <p className="text-xs text-[var(--accent-pink)] font-medium">
              {errors.description.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Dropdown
            label="Subject"
            placeholder="General Study"
            options={subjectOptions}
            {...register('subjectId')}
          />
          <Dropdown
            label="Priority"
            options={PRIORITY_OPTIONS}
            {...register('priority')}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? 'Saving...'
              : initialTask
                ? 'Save Changes'
                : 'Add Task'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
