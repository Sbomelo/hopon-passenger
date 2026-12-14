import { lazy, Suspense, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { AUTH_FAILURE_EVENT, getPassengerProfile } from './api/hoponApi.js';
import { useNotificationCount } from './hooks/useNotificationCount.js';
import ChangeNumberPage from './pages/ChangeNumberPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import EmergencyContactPage from './pages/EmergencyContactPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import NotificationsPage from './pages/NotificationsPage.jsx';
import TripHistoryPage from './pages/TripHistoryPage.jsx';
import LoadingStatus from './components/LoadingStatus.jsx';

const TripMapPage = lazy(() => import('./pages/TripMapPage.jsx'));

export default function App() {
    const [token, setToken] = useState(() => localStorage.getItem('hopon_token'));
    const [profile, setProfile] = useState(null);
    const [currentPage, setCurrentPage] = useState('dashboard');
    const [returnPage, setReturnPage] = useState('dashboard');
    const [selectedTripId, setSelectedTripId] = useState(null);
    const [notice, setNotice] = useState('');
    const unreadCount = useNotificationCount(token, currentPage === 'dashboard' || currentPage === 'map');

    function handleLogin(session, message = '') {
        localStorage.setItem('hopon_token', session.token);
        changePage(() => {
            setToken(session.token);
            setProfile({ fullName: session.fullName, phoneNumber: session.phoneNumber });
            setCurrentPage('dashboard');
            setSelectedTripId(null);
            setNotice(message);
        });
    }

    function handleLogout() {
        localStorage.removeItem('hopon_token');
        changePage(() => {
            setToken(null);
            setProfile(null);
            setCurrentPage('dashboard');
            setSelectedTripId(null);
            setNotice('');
        });
    }

    function navigate(page, tripId = selectedTripId) {
        if (page === currentPage && tripId === selectedTripId) return;
        changePage(() => {
            if (page === 'emergency-contact' || page === 'change-number') setReturnPage(currentPage);
            setNotice('');
            setSelectedTripId(tripId);
            setCurrentPage(page);
        });
    }

    useEffect(() => {
        function handleAuthFailure(event) {
            if (event.detail.token === localStorage.getItem('hopon_token')) handleLogout();
        }

        window.addEventListener(AUTH_FAILURE_EVENT, handleAuthFailure);
        return () => window.removeEventListener(AUTH_FAILURE_EVENT, handleAuthFailure);
    }, []);

    useEffect(() => {
        if (!token || profile) return;
        let cancelled = false;
        getPassengerProfile(token).then(data => {
            if (!cancelled) setProfile(data);
        }).catch(() => {
            // A network failure leaves trips and the profile actions independently usable.
        });
        return () => { cancelled = true; };
    }, [token, profile]);

    function renderPage() {
        if (!token) return <LoginPage onLogin={handleLogin} />;

        const pageProps = { token, profile, onLogout: handleLogout, onNavigate: navigate };

        switch (currentPage) {
            case 'history':
                return <TripHistoryPage {...pageProps} tripId={selectedTripId} />;
            case 'notifications':
                return <NotificationsPage {...pageProps} />;
            case 'emergency-contact':
                return <EmergencyContactPage token={token} onBack={() => navigate(returnPage)} />;
            case 'change-number':
                return <ChangeNumberPage token={token} currentNumber={profile?.phoneNumber}
                    onBack={() => navigate(returnPage)} onChanged={session =>
                        handleLogin(session, 'Phone number updated. Use your new number the next time you sign in.')} />;
            case 'map':
                return <TripMapPage {...pageProps} tripId={selectedTripId} unreadCount={unreadCount} />;
            default:
                return <DashboardPage {...pageProps} unreadCount={unreadCount} notice={notice}
                    onOpenTrip={tripId => navigate('map', tripId)} onOpenHistory={tripId => navigate('history', tripId)} />;
        }
    }

    return (
        <div className="hopon-page-enter" key={token ? `${currentPage}-${selectedTripId}` : 'login'}>
            <Suspense fallback={<LoadingStatus fullPage>Loading your trip…</LoadingStatus>}>
                {renderPage()}
            </Suspense>
        </div>
    );
}

function changePage(update) {
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.startViewTransition(() => flushSync(update));
    } else {
        update();
    }
}
