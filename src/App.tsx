import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import Home from '@/pages/Home';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Square from '@/pages/Square';
import Tags from '@/pages/Tags';
import QaList from '@/pages/QaList';
import QaDetail from '@/pages/QaDetail';
import Health from '@/pages/Health';
import City from '@/pages/City';
import PetProfile from '@/pages/PetProfile';
import UserProfile from '@/pages/UserProfile';
import Follow from '@/pages/Follow';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { currentUser } = useAppStore();
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/square" element={<ProtectedRoute><Square /></ProtectedRoute>} />
        <Route path="/tags" element={<ProtectedRoute><Tags /></ProtectedRoute>} />
        <Route path="/qa" element={<ProtectedRoute><QaList /></ProtectedRoute>} />
        <Route path="/qa/:id" element={<ProtectedRoute><QaDetail /></ProtectedRoute>} />
        <Route path="/health" element={<ProtectedRoute><Health /></ProtectedRoute>} />
        <Route path="/city" element={<ProtectedRoute><City /></ProtectedRoute>} />
        <Route path="/pet/:id" element={<ProtectedRoute><PetProfile /></ProtectedRoute>} />
        <Route path="/user/:id" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
        <Route path="/follow" element={<ProtectedRoute><Follow /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
