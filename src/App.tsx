import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { CustomerDashboard } from './components/CustomerDashboard';
import { MerchantDashboard } from './components/MerchantDashboard';
import { StorePageModal } from './components/StorePageModal';
import { PackageDetailModal } from './components/PackageDetailModal';
import { ReservationQRModal } from './components/ReservationQRModal';
import { AuthModals } from './components/AuthModals';
import { Footer } from './components/Footer';
import { HanoiMap } from './components/HanoiMap';
import { StoreCard } from './components/StoreCard';
import { translations } from './i18n/translations';
import { HANOI_DISTRICTS } from './data/hanoiData';
import type { DistrictName, FoodCategory } from './types';
import { MapPin, Search, Store as StoreIcon } from 'lucide-react';

const MainContent: React.FC = () => {
  const { 
    user,
    activeTab, 
    setActiveTab,
    selectedStore, 
    setSelectedStore, 
    selectedPackage, 
    setSelectedPackage, 
    activeReservation, 
    setActiveReservation,
    stores,
    selectedDistrict,
    setSelectedDistrict,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    language,
    setAuthRole,
    setAuthMode,
    setAuthModalOpen
  } = useApp();

  const t = translations[language];

  // Filter stores by district, category, and search query
  const filteredBrowseStores = stores.filter((store) => {
    const matchesDistrict = selectedDistrict === 'All' || store.district === selectedDistrict;
    const matchesCategory = selectedCategory === 'All' || (store.categories && store.categories.includes(selectedCategory as FoodCategory)) || store.business_category === selectedCategory;
    const matchesQuery = !searchQuery || 
      store.store_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      store.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
      store.address.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDistrict && matchesCategory && matchesQuery;
  });

  // Route Protection & Unauthorized Access Enforcement
  useEffect(() => {
    if (activeTab === 'customer-dashboard') {
      if (!user) {
        setAuthRole('customer');
        setAuthMode('login');
        setAuthModalOpen(true);
        setActiveTab('home');
      } else if (user.role !== 'customer') {
        setActiveTab('merchant-dashboard');
      }
    } else if (activeTab === 'merchant-dashboard') {
      if (!user) {
        setAuthRole('merchant');
        setAuthMode('login');
        setAuthModalOpen(true);
        setActiveTab('home');
      } else if (user.role !== 'merchant') {
        setActiveTab('customer-dashboard');
      }
    }
  }, [activeTab, user, setActiveTab, setAuthRole, setAuthMode, setAuthModalOpen]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] text-slate-900 font-sans antialiased">
      {/* Main Navbar */}
      <Navbar />

      {/* Main View Router */}
      <main className="flex-1">
        {activeTab === 'home' && <LandingPage />}

        {activeTab === 'customer-dashboard' && <CustomerDashboard />}

        {activeTab === 'merchant-dashboard' && <MerchantDashboard />}

        {activeTab === 'map' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
            <div>
              <h1 className="text-3xl font-black text-slate-900">{t.hanoiMapTitle}</h1>
              <p className="text-xs text-slate-500">{t.hanoiMapSub}</p>
            </div>
            <HanoiMap />
          </div>
        )}

        {activeTab === 'browse' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl font-black text-slate-900">{t.navBrowse}</h1>
                <p className="text-xs text-slate-500">{t.browseSub}</p>
              </div>

              {/* District & Search Filter Controls */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center bg-white px-3.5 py-2 rounded-2xl border border-slate-200 shadow-sm">
                  <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-36 sm:w-48 bg-transparent text-xs font-semibold text-slate-800 focus:outline-none"
                  />
                </div>

                <div className="flex items-center bg-white px-3.5 py-2 rounded-2xl border border-slate-200 shadow-sm">
                  <MapPin className="w-4 h-4 text-[#2E7D32] mr-1.5 shrink-0" />
                  <select
                    value={selectedDistrict}
                    onChange={(e) => setSelectedDistrict(e.target.value as DistrictName | 'All')}
                    className="bg-transparent text-xs font-bold text-slate-800 cursor-pointer focus:outline-none"
                  >
                    <option value="All">📍 {t.allDistricts}</option>
                    {HANOI_DISTRICTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {filteredBrowseStores.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-3xl border border-slate-100 shadow-sm">
                <StoreIcon className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-600">{t.noStoresFound}</p>
                <button
                  onClick={() => { setSelectedDistrict('All'); setSearchQuery(''); setSelectedCategory('All'); }}
                  className="mt-3 text-xs font-bold text-[#2E7D32] hover:underline"
                >
                  {t.viewAllStores}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredBrowseStores.map((store) => (
                  <StoreCard
                    key={store.id}
                    store={store}
                    onSelect={(s) => setSelectedStore(s)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modals & Overlays */}
      {selectedStore && (
        <StorePageModal
          store={selectedStore}
          onClose={() => setSelectedStore(null)}
        />
      )}

      {selectedPackage && (
        <PackageDetailModal
          pkg={selectedPackage}
          onClose={() => setSelectedPackage(null)}
        />
      )}

      {activeReservation && (
        <ReservationQRModal
          reservation={activeReservation}
          onClose={() => setActiveReservation(null)}
        />
      )}

      <AuthModals />

      {/* Footer */}
      <Footer />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}

export default App;
