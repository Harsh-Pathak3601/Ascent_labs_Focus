import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '../hooks/useTheme';
import { ToastProvider } from '../hooks/useToast';
import { TasksPage } from '../pages/TasksPage';
import { subjectService } from '../services/subjectService';
import { taskService } from '../services/taskService';

vi.mock('../hooks/useAuth', () => ({
  IS_CLERK_ENABLED: false,
  useAuth: () => ({
    user: { id: 'usr_1', name: 'Test Student', avatarInitials: 'TS' },
    loading: false,
    logout: vi.fn(),
  }),
}));

vi.mock('../services/taskService', () => ({
  taskService: {
    getTasks: vi.fn(),
    createTask: vi.fn(),
    updateTask: vi.fn(),
    toggleTaskComplete: vi.fn(),
    deleteTask: vi.fn(),
  },
}));

vi.mock('../services/subjectService', () => ({
  subjectService: {
    getSubjects: vi.fn(),
    createSubject: vi.fn(),
  },
}));

function renderTasksPage() {
  return render(
    <ThemeProvider>
      <ToastProvider>
        <MemoryRouter>
          <TasksPage />
        </MemoryRouter>
      </ToastProvider>
    </ThemeProvider>
  );
}

describe('TasksPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    subjectService.getSubjects.mockResolvedValue([
      { id: 'subj_1', name: 'Algorithms', code: 'CS 301' },
    ]);
    taskService.getTasks.mockResolvedValue([
      {
        id: 'task_1',
        title: 'Read Chapter 3',
        description: 'Dynamic programming',
        subjectId: 'subj_1',
        priority: 'high',
        completed: false,
      },
      {
        id: 'task_2',
        title: 'Submit Lab 1',
        description: '',
        subjectId: 'subj_1',
        priority: 'low',
        completed: true,
      },
    ]);
  });

  it('renders pending tasks, filters to completed, and toggles completion', async () => {
    taskService.toggleTaskComplete.mockResolvedValue({
      id: 'task_1',
      title: 'Read Chapter 3',
      description: 'Dynamic programming',
      subjectId: 'subj_1',
      priority: 'high',
      completed: true,
    });

    renderTasksPage();

    expect(await screen.findByText('Read Chapter 3')).toBeInTheDocument();
    expect(screen.queryByText('Submit Lab 1')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Completed/i }));
    expect(await screen.findByText('Submit Lab 1')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Pending/i }));
    fireEvent.click(await screen.findByRole('button', { name: /Mark task complete/i }));

    await waitFor(() => {
      expect(taskService.toggleTaskComplete).toHaveBeenCalledWith('task_1');
    });
  });
});
