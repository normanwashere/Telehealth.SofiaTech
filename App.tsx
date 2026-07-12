import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Layout from './components/Layout';
import VisionSection from './views/VisionSection';
import GapSection from './views/GapSection';
import SolutionSection from './views/SolutionSection';
import ProposalSection from './views/ProposalSection';
import JustificationSection from './views/JustificationSection';
import RoadmapSection from './views/RoadmapSection';
import WinSection from './views/WinSection';
import ScrollToTop from './components/ScrollToTop';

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
            <Routes>
                <Route element={<Layout />}>
                    <Route path="/" element={<VisionRoute />} />
                    <Route path="/gap" element={<GapSection />} />
                    <Route path="/solution" element={<SolutionSection />} />
                    <Route path="/impact" element={<ImpactRoute />} />
                    <Route path="/proposal" element={<ProposalSection />} />
                    <Route path="/funding" element={<JustificationSection />} />
                    <Route path="/roadmap" element={<RoadmapSection />} />
                    {/* Redirect unknown routes to home */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
            </Routes>
        </Router>
    );
};

export default App;
