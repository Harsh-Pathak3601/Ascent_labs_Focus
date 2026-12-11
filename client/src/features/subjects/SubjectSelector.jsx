import { useState } from 'react';
import { BookOpen, Plus } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Dropdown } from '../../components/ui/Dropdown';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';

export function SubjectSelector({
  subjects,
  selectedSubjectId,
  onSelectSubject,
  onAddSubject,
  allowCreate = true,
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const options = subjects.map((s) => ({
    value: s.id,
    label: s.code ? `${s.name} (${s.code})` : s.name,
  }));

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Subject name is required.');
      return;
    }
    try {
      setSubmitting(true);
      setError('');
      const created = await onAddSubject({ name: name.trim(), code: code.trim() });
      onSelectSubject(created.id);
      setName('');
      setCode('');
      setModalOpen(false);
    } catch (err) {
      setError(err.message || 'Could not create subject.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="flex items-end gap-2">
        <div className="flex-1 min-w-[200px]">
          <Dropdown
            aria-label="Select study subject"
            value={selectedSubjectId}
            onChange={(e) => onSelectSubject(e.target.value)}
            options={options}
            placeholder="General Study"
          />
        </div>
        {allowCreate && onAddSubject && (
          <Button
            variant="secondary"
            size="md"
            onClick={() => setModalOpen(true)}
            title="Add new subject"
            aria-label="Add new subject"
            className="h-[42px] px-3"
          >
            <Plus className="w-4 h-4" />
          </Button>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="New Study Subject"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="flex items-center gap-2 text-xs text-[var(--text-olive)]">
            <BookOpen className="w-4 h-4" />
            <span>Add a subject to organize your sessions and tasks.</span>
          </div>
          <Input
            label="Subject Name"
            placeholder="e.g. Microeconomics"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={error}
            autoFocus
          />
          <Input
            label="Course Code (Optional)"
            placeholder="e.g. ECON 101"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Adding...' : 'Add Subject'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
