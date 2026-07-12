import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Layout from './components/Layout';
import ScrollToTop from './components/ScrollToTop';

const VisionSection = React.lazy(() => import('./views/VisionSection'));
const GapSection = React.lazy(() => import('./views/GapSection'));
const SolutionSection = React.lazy(() => import('./views/SolutionSection'));
const ProposalSection = React.lazy(() => import('./views/ProposalSection'));
const JustificationSection = React.lazy(() => import('./views/JustificationSection'));
const RoadmapSection = React.lazy(() => import('./views/RoadmapSection'));
const WinSection = React.lazy(() => import('./views/WinSection'));

const VisionRoute: React.FC = () => {
    const navigate = useNavigate();
    return <VisionSection onNavigate={() => navigate('/gap')} />;
};

const ImpactRoute: React.FC = () => {
    const navigate = useNavigate();
    return <WinSection onNavigate={() => navigate('/proposal')} />;
};

const App: React.FC = () => {
    return (
        <Router>
            <ScrollToTop />
            <React.Suspense fallback={<div className="min-h-screen bg-slate-900" aria-label="Loading page" />}>
                <Routes>
                    <Route element={<Layout />}>
                        <Route path="/" element={<VisionRoute />} />
                        <Route path="/gap" element={<GapSection />} />
                        <Route path="/solution" element={<SolutionSection />} />
                        <Route path="/impact" element={<ImpactRoute />} />
                        <Route path="/proposal" element={<ProposalSection />} />
                        <Route path="/funding" element={<JustificationSection />} />
                        <Route path="/roadmap" element={<RoadmapSection />} />
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Route>
                </Routes>
            </React.Suspense>
        </Router>
    );
};

export default App;
