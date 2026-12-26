import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { ToastProvider } from './components/Toast.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Layout from './components/Layout.jsx';
import AdminLayout from './components/AdminLayout.jsx';

import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import AdminLoginPage from './pages/AdminLoginPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import TestsListPage from './pages/TestsListPage.jsx';
import TestBuilderPage from './pages/TestBuilderPage.jsx';
import TakeTestPage from './pages/TakeTestPage.jsx';
import ResultDetailPage from './pages/ResultDetailPage.jsx';
import MyResultsPage from './pages/MyResultsPage.jsx';
import UsersManagementPage from './pages/UsersManagementPage.jsx';
import AllResultsPage from './pages/AllResultsPage.jsx';
import CertificatesListPage from './pages/CertificatesListPage.jsx';
import CertificateViewPage from './pages/CertificateViewPage.jsx';
import VerifyCertificatePage from './pages/VerifyCertificatePage.jsx';
import SecuritySettingsPage from './pages/SecuritySettingsPage.jsx';
import AiChatPage from './pages/AiChatPage.jsx';
import ClosedTestsPage from './pages/ClosedTestsPage.jsx';
import TakeClosedTestPage from './pages/TakeClosedTestPage.jsx';
import ClosedResultDetailPage from './pages/ClosedResultDetailPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import HandwritingPage from './pages/HandwritingPage.jsx';
import PresentationsPage from './pages/PresentationsPage.jsx';
import NewsPage from './pages/NewsPage.jsx';
import AdminNewsPage from './pages/AdminNewsPage.jsx';
import VoiceCompanionPage from './pages/VoiceCompanionPage.jsx';
import AuthVoiceGuide from './components/AuthVoiceGuide.jsx';
import DashboardVoiceGuide from './components/DashboardVoiceGuide.jsx';

function ContactRoute() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
      </div>
    );
  }
  if (user) {
    return (
      <Layout>
        <ContactPage />
      </Layout>
    );
  }
  return <ContactPage standalone />;
}

function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
      </div>
    );
  }
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

function AdminLoginRoute({ children }) {
  const { user, loading, isManager } = useAuth();
  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
      </div>
    );
  }
  if (user && isManager) {
    return <Navigate to="/admin" replace />;
  }
  return children;
}

function StudentPage({ children }) {
  return (
    <ProtectedRoute loginPath="/login">
      <Layout>{children}</Layout>
    </ProtectedRoute>
  );
}

function AdminPage({ children, roles = ['superadmin', 'admin'] }) {
  return (
    <ProtectedRoute roles={roles} loginPath="/admin/login">
      <AdminLayout>{children}</AdminLayout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            {/* Public routes */}
            <Route
              path="/login"
              element={
                <PublicOnlyRoute>
                  <LoginPage />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicOnlyRoute>
                  <RegisterPage />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/admin/login"
              element={
                <AdminLoginRoute>
                  <AdminLoginPage />
                </AdminLoginRoute>
              }
            />
            <Route path="/verify" element={<VerifyCertificatePage />} />
            <Route path="/verify/:code" element={<VerifyCertificatePage />} />
            <Route path="/contact" element={<ContactRoute />} />

            {/* Student Portal */}
            <Route
              path="/dashboard"
              element={
                <StudentPage>
                  <DashboardPage mode="student" />
                </StudentPage>
              }
            />
            <Route
              path="/tests"
              element={
                <StudentPage>
                  <TestsListPage mode="student" />
                </StudentPage>
              }
            />
            <Route
              path="/tests/:id/take"
              element={
                <StudentPage>
                  <TakeTestPage />
                </StudentPage>
              }
            />
            <Route
              path="/my-results"
              element={
                <StudentPage>
                  <MyResultsPage />
                </StudentPage>
              }
            />
            <Route
              path="/results/:id"
              element={
                <StudentPage>
                  <ResultDetailPage />
                </StudentPage>
              }
            />
            <Route
              path="/certificates"
              element={
                <StudentPage>
                  <CertificatesListPage mode="student" />
                </StudentPage>
              }
            />
            <Route
              path="/certificates/:id"
              element={
                <StudentPage>
                  <CertificateViewPage />
                </StudentPage>
              }
            />
            <Route
              path="/ai-chat"
              element={
                <StudentPage>
                  <AiChatPage />
                </StudentPage>
              }
            />
            <Route
              path="/handwriting"
              element={
                <StudentPage>
                  <HandwritingPage />
                </StudentPage>
              }
            />
            <Route
              path="/presentations"
              element={
                <StudentPage>
                  <PresentationsPage />
                </StudentPage>
              }
            />
            <Route
              path="/news"
              element={
                <StudentPage>
                  <NewsPage />
                </StudentPage>
              }
            />
            <Route
              path="/companion"
              element={
                <StudentPage>
                  <VoiceCompanionPage />
                </StudentPage>
              }
            />
            <Route
              path="/closed-tests"
              element={
                <StudentPage>
                  <ClosedTestsPage />
                </StudentPage>
              }
            />
            <Route
              path="/closed-tests/:id/take"
              element={
                <StudentPage>
                  <TakeClosedTestPage />
                </StudentPage>
              }
            />
            <Route
              path="/closed-tests/results/:attemptId"
              element={
                <StudentPage>
                  <ClosedResultDetailPage />
                </StudentPage>
              }
            />

            {/* Separate Admin / Superadmin Panel */}
            <Route
              path="/admin"
              element={
                <AdminPage>
                  <DashboardPage mode="admin" />
                </AdminPage>
              }
            />
            <Route
              path="/admin/tests"
              element={
                <AdminPage>
                  <TestsListPage mode="admin" />
                </AdminPage>
              }
            />
            <Route
              path="/admin/tests/new"
              element={
                <AdminPage>
                  <TestBuilderPage />
                </AdminPage>
              }
            />
            <Route
              path="/admin/tests/:id/edit"
              element={
                <AdminPage>
                  <TestBuilderPage />
                </AdminPage>
              }
            />
            <Route
              path="/admin/results"
              element={
                <AdminPage>
                  <AllResultsPage />
                </AdminPage>
              }
            />
            <Route
              path="/admin/results/:id"
              element={
                <AdminPage>
                  <ResultDetailPage inAdmin />
                </AdminPage>
              }
            />
            <Route
              path="/admin/certificates"
              element={
                <AdminPage>
                  <CertificatesListPage mode="admin" />
                </AdminPage>
              }
            />
            <Route
              path="/admin/certificates/:id"
              element={
                <AdminPage>
                  <CertificateViewPage inAdmin />
                </AdminPage>
              }
            />
            <Route
              path="/admin/security"
              element={
                <AdminPage>
                  <SecuritySettingsPage />
                </AdminPage>
              }
            />
            <Route
              path="/admin/ai-chat"
              element={
                <AdminPage>
                  <AiChatPage inAdmin />
                </AdminPage>
              }
            />
            <Route
              path="/admin/handwriting"
              element={
                <AdminPage>
                  <HandwritingPage />
                </AdminPage>
              }
            />
            <Route
              path="/admin/presentations"
              element={
                <AdminPage>
                  <PresentationsPage />
                </AdminPage>
              }
            />
            <Route
              path="/admin/news"
              element={
                <AdminPage>
                  <AdminNewsPage />
                </AdminPage>
              }
            />
            <Route
              path="/admin/companion"
              element={
                <AdminPage>
                  <VoiceCompanionPage />
                </AdminPage>
              }
            />
            <Route
              path="/admin/closed-tests"
              element={
                <AdminPage>
                  <ClosedTestsPage inAdmin />
                </AdminPage>
              }
            />
            <Route
              path="/admin/closed-tests/results/:attemptId"
              element={
                <AdminPage>
                  <ClosedResultDetailPage inAdmin />
                </AdminPage>
              }
            />
            <Route
              path="/admin/contact"
              element={
                <AdminPage>
                  <ContactPage inAdmin />
                </AdminPage>
              }
            />
            <Route
              path="/admin/users"
              element={
                <AdminPage roles={['superadmin']}>
                  <UsersManagementPage />
                </AdminPage>
              }
            />

            {/* Compatibility redirects */}
            <Route path="/tests/new" element={<Navigate to="/admin/tests/new" replace />} />
            <Route path="/tests/:id/edit" element={<Navigate to="/admin/tests" replace />} />
            <Route path="/results" element={<Navigate to="/admin/results" replace />} />
            <Route path="/users" element={<Navigate to="/admin/users" replace />} />

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
          <AuthVoiceGuide />
          <DashboardVoiceGuide />
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
