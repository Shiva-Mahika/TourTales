import { Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.tsx';
import { Layout } from './components/Layout.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ExploreVaranasiPage } from './pages/ExploreVaranasiPage.tsx';
import { AttractionsPage } from './pages/AttractionsPage.tsx';
import { PlanTripPage } from './pages/PlanTripPage.tsx';
import { ItineraryPage } from './pages/ItineraryPage.tsx';
import { AttractionDetailPage } from './pages/AttractionDetailPage.tsx';
import { InteractiveGuidePage } from './pages/InteractiveGuidePage.tsx';
import { LoginPage } from './pages/LoginPage.tsx';
import { RegisterPage } from './pages/RegisterPage.tsx';
import { TouristDashboardPage } from './pages/TouristDashboardPage.tsx';
import { BusinessDashboardPage } from './pages/BusinessDashboardPage.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';
import { SharedItineraryPage } from './pages/SharedItineraryPage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';

export default function App() {
  return (
    <AuthProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExploreVaranasiPage />} />
          <Route path="/attractions" element={<AttractionsPage />} />
          <Route path="/attractions/:idOrSlug" element={<AttractionDetailPage />} />
          <Route path="/plan" element={<PlanTripPage />} />
          <Route path="/itinerary/:id" element={<ItineraryPage />} />
          <Route path="/guide" element={<InteractiveGuidePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/dashboard" element={<TouristDashboardPage />} />
          <Route path="/business" element={<BusinessDashboardPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/share/:token" element={<SharedItineraryPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </Layout>
    </AuthProvider>
  );
}
