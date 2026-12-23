import { Route, Routes } from 'react-router';
import { AppLayout } from './components/layout/AppLayout';
import { GuestOnly, RequireAdmin, RequireLogin } from './components/auth/RouteGuards';
import CalendarPage from './pages/CalendarPage';
import DashboardPage from './pages/DashboardPage';
import DestinationsPage from './pages/DestinationsPage';
import HistoryPage from './pages/HistoryPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import PostsPage from './pages/PostsPage';
import ReviewDetailPage from './pages/ReviewDetailPage';
import ReviewListPage from './pages/ReviewListPage';
import SourcesPage from './pages/SourcesPage';
import UsersPage from './pages/UsersPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route element={<GuestOnly />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route element={<RequireLogin />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/sources" element={<SourcesPage />} />
          <Route path="/posts" element={<PostsPage />} />
          <Route path="/review" element={<ReviewListPage />} />
          <Route path="/review/:id" element={<ReviewDetailPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route element={<RequireAdmin />}>
            <Route path="/destinations" element={<DestinationsPage />} />
            <Route path="/users" element={<UsersPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
