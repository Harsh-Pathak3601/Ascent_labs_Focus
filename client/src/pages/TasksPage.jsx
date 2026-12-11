import { useMemo, useState } from 'react';
import { CheckSquare, Plus } from 'lucide-react';
import { EmptyState } from '../components/common/EmptyState';
import { PageHeader } from '../components/common/PageHeader';
import { AppLayout } from '../components/layout/AppLayout';
import { Button } from '../components/ui/Button';
import { TaskFormModal } from '../features/tasks/TaskFormModal';
import { TaskItem } from '../features/tasks/TaskItem';
import { useSubjects } from '../hooks/useSubjects';
import { useTasks } from '../hooks/useTasks';
import { useToast } from '../hooks/useToast';

export function TasksPage() {
  const { tasks, loading, error, addTask, updateTask, toggleTaskComplete, deleteTask } =
    useTasks();
  const { subjects } = useSubjects();
  const { showToast } = useToast();

  const [filter, setFilter] = useState('pending');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  const pendingCount = useMemo(
    () => tasks.filter((t) => !t.completed).length,
    [tasks]
  );
  const completedCount = tasks.length - pendingCount;

  const filteredTasks = useMemo(
    () =>
      tasks.filter((task) =>
        filter === 'completed' ? task.completed : !task.completed
      ),
    [tasks, filter]
  );

  const handleOpenCreate = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleSubmitForm = async (values) => {
    if (editingTask) {
      await updateTask(editingTask.id, values);
      showToast('Task updated.');
    } else {
      await addTask(values);
      showToast('Task added to your desk.');
    }
  };

  const handleDelete = async (task) => {
    await deleteTask(task.id);
    showToast('Task removed.');
  };

  const handleToggle = async (task) => {
    await toggleTaskComplete(task);
    showToast(task.completed ? 'Task moved to pending.' : 'Task completed.', 'accent');
  };

  return (
    <AppLayout>
      <PageHeader
        title="Study Tasks"
        subtitle="Organize your readings, problem sets, and revision items."
        action={
          <Button onClick={handleOpenCreate}>
            <Plus className="w-4 h-4" />
            <span>Add Task</span>
          </Button>
        }
      />

      {/* Editorial Filter Tabs */}
      <div className="mb-6 flex items-center gap-6 border-b border-[var(--border-subtle)]">
        <button
          type="button"
          onClick={() => setFilter('pending')}
          className={`relative pb-3 text-sm font-medium transition-colors cursor-pointer ${
            filter === 'pending'
              ? 'text-[var(--text-graphite)]'
              : 'text-[var(--text-olive)] hover:text-[var(--text-graphite)]'
          }`}
        >
          <span>Pending</span>
          <span className="ml-2 font-mono-timer text-xs text-[var(--text-olive)]">
            {pendingCount}
          </span>
          {filter === 'pending' && (
            <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--text-graphite)]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setFilter('completed')}
          className={`relative pb-3 text-sm font-medium transition-colors cursor-pointer ${
            filter === 'completed'
              ? 'text-[var(--text-graphite)]'
              : 'text-[var(--text-olive)] hover:text-[var(--text-graphite)]'
          }`}
        >
          <span>Completed</span>
          <span className="ml-2 font-mono-timer text-xs text-[var(--text-olive)]">
            {completedCount}
          </span>
          {filter === 'completed' && (
            <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--text-graphite)]" />
          )}
        </button>
      </div>

      {error && (
        <div className="mb-6 rounded-md border border-[var(--accent-pink)] px-4 py-3 text-sm text-[var(--text-graphite)]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-sm text-[var(--text-olive)]">
          Loading tasks...
        </div>
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title={
            filter === 'pending'
              ? 'All pending tasks are cleared'
              : 'No completed tasks yet'
          }
          description={
            filter === 'pending'
              ? 'Add a new study task when you are ready for your next block.'
              : 'Completed tasks will appear here as you finish them.'
          }
          action={
            filter === 'pending' && (
              <Button variant="secondary" onClick={handleOpenCreate}>
                <Plus className="w-4 h-4" />
                <span>Add Task</span>
              </Button>
            )
          }
        />
      ) : (
        <div className="rounded-2xl atelier-surface divide-y divide-[var(--border-subtle)] overflow-hidden">
          {filteredTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              subjectName={subjectMap.get(task.subjectId)?.name}
              onToggleComplete={handleToggle}
              onEdit={handleOpenEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <TaskFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmitForm}
        initialTask={editingTask}
        subjects={subjects}
      />
    </AppLayout>
  );
}
