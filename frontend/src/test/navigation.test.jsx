import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, expect, test, vi } from 'vitest';
import App from '../App';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
const page = { items: [], pagination: { page: 1, pageSize: 10, total: 0, totalPages: 1 } };

// A tiny pretend backend
function startBackend(role) {
  let user = role && { id: '1', name: 'Asha Rao', email: 'asha@test.com', role };
  vi.stubGlobal('scrollTo', () => {});
  vi.stubGlobal('fetch', async (url, { method }) => {
    if (url.endsWith('/auth/me')) return json({ user: user || null });
    if (url.endsWith('/auth/logout')) { user = null; return new Response(null, { status: 204 }); }
    if (url.endsWith('/auth/login') && method === 'POST') return json({ error: { message: 'The email or password is not correct.' } }, 401);
    return json(page);
  });
}

const openApp = (path) => render(
  <MemoryRouter initialEntries={[path]}><AuthProvider><ToastProvider><App /></ToastProvider></AuthProvider></MemoryRouter>
);

afterEach(() => vi.unstubAllGlobals());

test('UI-01 a guest sees "Sign in" and no "Sign out"', async () => {
  startBackend(null);
  openApp('/');
  expect(await screen.findByRole('link', { name: 'Sign in' })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument();
});

test('UI-02 a signed in user sees "Dashboard" and "Sign out" instead of "Sign in"', async () => {
  startBackend('admin');
  openApp('/');
  expect(await screen.findByRole('link', { name: 'Dashboard' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: /sign in/i })).not.toBeInTheDocument();
});

test('UI-03 after signing out the "Sign in" button is back', async () => {
  startBackend('admin');
  openApp('/history');
  await userEvent.click(await screen.findByRole('button', { name: 'Sign out' }));
  expect(await screen.findByRole('link', { name: 'Sign in' })).toBeInTheDocument();
});

test('UI-04 a guest who opens a protected page is sent to sign in', async () => {
  startBackend(null);
  openApp('/history');
  expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
});

test('UI-05 a signed in user cannot open the sign in page', async () => {
  startBackend('content_manager');
  openApp('/login');
  expect(await screen.findByRole('navigation', { name: 'Main' })).toBeInTheDocument();
  expect(screen.queryByLabelText('Password')).not.toBeInTheDocument();
});

test('UI-06 a content manager does not see administrator pages in the menu', async () => {
  startBackend('content_manager');
  openApp('/history');
  expect(await screen.findByRole('link', { name: 'Review' })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Users' })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Errors' })).not.toBeInTheDocument();
});

test('UI-07 a wrong password shows the reason', async () => {
  startBackend(null);
  openApp('/login');
  await userEvent.type(await screen.findByLabelText('Email'), 'asha@test.com');
  await userEvent.type(screen.getByLabelText('Password'), 'wrong');
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('not correct');
});
