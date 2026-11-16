import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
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
import { StatusPage } from './pages/StatusPage'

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
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppProvider>
          <Routes>
            <Route path="/" element={<WelcomePage />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/register" element={<AuthPage mode="register" />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/status" element={<StatusPage />} />
            <Route element={<PrivateLayout />}>
              <Route path="/home" element={<HomePage />} />
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/explore" element={<ExplorePage />} />
              <Route path="/my-events" element={<MyEventsPage />} />
              <Route path="/friends" element={<FriendsPage />} />
              <Route path="/messages" element={<MessagesPage />} />
              <Route path="/messages/:chatId" element={<MessagesPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/profile/:id" element={<PublicProfilePage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
