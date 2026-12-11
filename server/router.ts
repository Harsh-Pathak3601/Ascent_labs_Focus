import type { VercelRequest, VercelResponse } from '@vercel/node';
import analyticsSubjectsHandler from './routes/analytics/subjects';
import analyticsSummaryHandler from './routes/analytics/summary';
import analyticsWeeklyHandler from './routes/analytics/weekly';
import authLoginHandler from './routes/auth/login';
import authLogoutHandler from './routes/auth/logout';
import authMeHandler from './routes/auth/me';
import authRegisterHandler from './routes/auth/register';
import sessionsHandler from './routes/sessions/index';
import sessionsTodayHandler from './routes/sessions/today';
import settingsHandler from './routes/settings/index';
import subjectByIdHandler from './routes/subjects/[id]';
import subjectsHandler from './routes/subjects/index';
import taskCompleteHandler from './routes/tasks/[id]/complete';
import taskByIdHandler from './routes/tasks/[id]';
import tasksHandler from './routes/tasks/index';

export async function routeApiRequest(
  req: VercelRequest,
  res: VercelResponse,
  pathname: string
): Promise<void> {
  if (pathname === '/api/auth/register') {
    await authRegisterHandler(req, res);
    return;
  }
  if (pathname === '/api/auth/login') {
    await authLoginHandler(req, res);
    return;
  }
  if (pathname === '/api/auth/logout') {
    await authLogoutHandler(req, res);
    return;
  }
  if (pathname === '/api/auth/me') {
    await authMeHandler(req, res);
    return;
  }
  if (pathname === '/api/tasks') {
    await tasksHandler(req, res);
    return;
  }
  const taskCompleteMatch = pathname.match(/^\/api\/tasks\/([^/]+)\/complete$/);
  if (taskCompleteMatch) {
    req.query.id = taskCompleteMatch[1];
    await taskCompleteHandler(req, res);
    return;
  }
  const taskIdMatch = pathname.match(/^\/api\/tasks\/([^/]+)$/);
  if (taskIdMatch) {
    req.query.id = taskIdMatch[1];
    await taskByIdHandler(req, res);
    return;
  }
  if (pathname === '/api/subjects') {
    await subjectsHandler(req, res);
    return;
  }
  const subjectIdMatch = pathname.match(/^\/api\/subjects\/([^/]+)$/);
  if (subjectIdMatch) {
    req.query.id = subjectIdMatch[1];
    await subjectByIdHandler(req, res);
    return;
  }
  if (pathname === '/api/sessions') {
    await sessionsHandler(req, res);
    return;
  }
  if (pathname === '/api/sessions/today') {
    await sessionsTodayHandler(req, res);
    return;
  }
  if (pathname === '/api/analytics/summary') {
    await analyticsSummaryHandler(req, res);
    return;
  }
  if (pathname === '/api/analytics/weekly') {
    await analyticsWeeklyHandler(req, res);
    return;
  }
  if (pathname === '/api/analytics/subjects') {
    await analyticsSubjectsHandler(req, res);
    return;
  }
  if (pathname === '/api/settings') {
    await settingsHandler(req, res);
    return;
  }

  res.status(404).json({ error: 'API route not found.' });
}
