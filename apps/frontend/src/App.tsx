import { ChatProvider } from "./app/ChatProvider";
import { NotificationsPage } from "./pages/NotificationsPage";
import { LocaleProvider } from "./i18n/LocaleProvider";
import type { ReactNode } from "react";
import { StatusPage } from "./pages/StatusPage";
import { GroupsPage } from "./pages/GroupsPage";
import { AvailabilityPage } from "./pages/AvailabilityPage";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ToastProvider } from "./app/ToastProvider";
import { RealtimeProvider } from "./app/RealtimeProvider";
import { AppProvider } from "./app/AppProvider";
import { AuthProvider, useAuth } from "./app/AuthProvider";
import { AppLayout } from "./app/AppLayout";
import { HomePage } from "./pages/HomePage";
import { WelcomePage } from "./pages/WelcomePage";
import { AuthPage } from "./pages/AuthPage";
import { ProfilePage } from "./pages/ProfilePage";
import { CalendarPage } from "./pages/CalendarPage";
import { ExplorePage } from "./pages/ExplorePage";
import { MyEventsPage } from "./pages/MyEventsPage";
import { FriendsPage } from "./pages/FriendsPage";
import { MessagesPage } from "./pages/MessagesPage";
import { PublicProfilePage } from "./pages/PublicProfilePage";
import { PrivacyPage } from "./pages/PrivacyPage";
import { TermsPage } from "./pages/TermsPage";
import { ConfirmProvider } from "./app/ConfirmProvider";
function PrivateLayout() {
  const { user, loading } = useAuth();
  if (loading)
    return (
      <div className="grid min-h-screen place-items-center bg-slate-950 text-white">
        Cargando tu calendario…
      </div>
    );
  if (!user) return <Navigate to="/login" replace />;
  return <AppLayout />;
}
function SessionProviders({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  return (
    <AppProvider key={user?.id ?? "anonymous"}>
      <RealtimeProvider>
        <ChatProvider>{children}</ChatProvider>
      </RealtimeProvider>
    </AppProvider>
  );
}
export default function App() {
  return (
    <LocaleProvider>
      <BrowserRouter>
        <ToastProvider>
          <ConfirmProvider>
            <AuthProvider>
              <SessionProviders>
                <Routes>
                  <Route path="/" element={<WelcomePage />} />
                  <Route path="/login" element={<AuthPage mode="login" />} />
                  <Route
                    path="/register"
                    element={<AuthPage mode="register" />}
                  />
                  <Route path="/status" element={<StatusPage />} />
                  <Route path="/privacy" element={<PrivacyPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route element={<PrivateLayout />}>
                    <Route path="/home" element={<HomePage />} />
                    <Route path="/calendar" element={<CalendarPage />} />
                    <Route path="/explore" element={<ExplorePage />} />
                    <Route path="/my-events" element={<MyEventsPage />} />
                    <Route path="/groups" element={<GroupsPage />} />
                    <Route path="/availability" element={<AvailabilityPage />} />
                    <Route path="/friends" element={<FriendsPage />} />
                    <Route
                      path="/notifications"
                      element={<NotificationsPage />}
                    />
                    <Route path="/messages" element={<MessagesPage />} />
                    <Route path="/messages/:chatId" element={<MessagesPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/profile/:id" element={<PublicProfilePage />} />
                  </Route>
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </SessionProviders>
            </AuthProvider>
          </ConfirmProvider>
        </ToastProvider>
      </BrowserRouter>
    </LocaleProvider>
  );
}
