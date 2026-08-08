import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { TournamentProvider } from './context/TournamentContext';
import BackgroundEffects from './components/BackgroundEffects';
import Navbar from './components/Navbar';
import TournamentStatus from './components/TournamentStatus';
import Players from './pages/Players';
import Spin from './pages/Spin';
import GroupsResults from './pages/GroupsResults';
import Settings from './pages/Settings';

function AppRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/"         element={<Navigate to="/spin" replace />} />
        <Route path="/players"  element={<Players />} />
        <Route path="/spin"     element={<Spin />} />
        <Route path="/results"  element={<GroupsResults />} />

        <Route path="/settings" element={<Settings />} />
        <Route path="*"         element={<Navigate to="/spin" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <TournamentProvider>
      <BrowserRouter>
        <BackgroundEffects />
        <Navbar />
        <main style={{ position: 'relative', zIndex: 1, paddingTop: '60px', paddingBottom: '34px', minHeight: '100vh' }}>
          <AppRoutes />
        </main>
        <TournamentStatus />
      </BrowserRouter>
    </TournamentProvider>
  );
}
