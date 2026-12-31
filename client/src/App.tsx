import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth/AuthContext.tsx';
import { ChatPage } from './pages/ChatPage.tsx';
import { LoginPage } from './pages/LoginPage.tsx';
import { RegisterPage } from './pages/RegisterPage.tsx';
import { SavedMessagesPage } from './pages/SavedMessagesPage.tsx';
import NotFoundPage from './pages/NotFoundPage.tsx';

function ProtectedChat() {
  const { user, loading } = useAuth();
  if (loading) return <main className="grid min-h-screen place-items-center text-muted">Loading…</main>;
  return user ? <ChatPage /> : <Navigate to="/login" replace />;
}

function ProtectedSavedMessages() {
  const { user, loading } = useAuth();
  if (loading) return <main className="grid min-h-screen place-items-center text-muted">Loading…</main>;
  return user ? <SavedMessagesPage /> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/chats" element={<ProtectedChat />} />
        <Route path="/chats/:chatId" element={<ProtectedChat />} />
        <Route path="/saved-messages" element={
          <ProtectedSavedMessages />
        } />
        <Route path="/chats/saved" element={
          <Navigate to="/saved-messages" replace />
        } />
        <Route path="/" element={<Navigate to="/chats" replace />} />
        <Route path='*' element={<NotFoundPage/>}/>
      </Routes>
    </BrowserRouter>
  );
}
