// ============================================
// App Shell — Route Registration & Init
// ============================================
import { registerRoute, initRouter, navigate } from './router/index.js';
import { renderAppShell } from './layouts/AppShell.js';
import store from './state/store.js';

// Page imports
import LoginPage from './pages/auth/LoginPage.js';
import UserDashboard from './pages/user/UserDashboard.js';
import UserCertifications from './pages/user/UserCertifications.js';
import CertUpload from './pages/user/CertUpload.js';
import DigitalWallet from './pages/user/DigitalWallet.js';
import ExpirationTimeline from './pages/user/ExpirationTimeline.js';
import ProfilePage from './pages/user/ProfilePage.js';
import NotificationCenter from './pages/user/NotificationCenter.js';
import AdminDashboard from './pages/admin/AdminDashboard.js';
import CertManagement from './pages/admin/CertManagement.js';
import UserManagement from './pages/admin/UserManagement.js';
import ApprovalWorkflow from './pages/admin/ApprovalWorkflow.js';
import AnalyticsPage from './pages/admin/AnalyticsPage.js';
import AuditLogs from './pages/admin/AuditLogs.js';
import VerificationPanel from './pages/admin/VerificationPanel.js';
import ExpirationDashboard from './pages/admin/ExpirationDashboard.js';
import DocumentValidation from './pages/admin/DocumentValidation.js';

let shellInitialized = false;

function ensureShell() {
    if (!shellInitialized) {
        const app = document.getElementById('app');
        renderAppShell(app);
        shellInitialized = true;
    }
}

// Helper to wrap page handlers that require the shell
function withShell(pageHandler, options = {}) {
    return async (container, params) => {
        // If shell is on app root (login page), we need to setup the shell first
        const user = store.get('user');
        if (!user) {
            navigate('/login');
            return;
        }
        ensureShell();
        const content = document.getElementById('page-content');
        if (content) {
            content.innerHTML = '';
            return await pageHandler(content, params);
        }
    };
}

export function initApp() {
    // Apply saved theme
    document.documentElement.setAttribute('data-theme', store.get('theme'));

    // ---- Auth routes ----
    registerRoute('/login', async (container) => {
        shellInitialized = false;
        return await LoginPage(container);
    });

    registerRoute('/', async () => {
        const user = store.get('user');
        if (user) {
            navigate(user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard');
        } else {
            navigate('/login');
        }
    });

    // ---- User routes ----
    registerRoute('/user/dashboard', withShell(UserDashboard), { requiresAuth: true, role: 'user' });
    registerRoute('/user/certifications', withShell(UserCertifications), { requiresAuth: true, role: 'user' });
    registerRoute('/user/upload', withShell(CertUpload), { requiresAuth: true, role: 'user' });
    registerRoute('/user/wallet', withShell(DigitalWallet), { requiresAuth: true, role: 'user' });
    registerRoute('/user/timeline', withShell(ExpirationTimeline), { requiresAuth: true, role: 'user' });
    registerRoute('/user/profile', withShell(ProfilePage), { requiresAuth: true, role: 'user' });
    registerRoute('/user/notifications', withShell(NotificationCenter), { requiresAuth: true, role: 'user' });

    // ---- Admin routes ----
    registerRoute('/admin/dashboard', withShell(AdminDashboard), { requiresAuth: true, role: 'admin' });
    registerRoute('/admin/certifications', withShell(CertManagement), { requiresAuth: true, role: 'admin' });
    registerRoute('/admin/users', withShell(UserManagement), { requiresAuth: true, role: 'admin' });
    registerRoute('/admin/approvals', withShell(ApprovalWorkflow), { requiresAuth: true, role: 'admin' });
    registerRoute('/admin/analytics', withShell(AnalyticsPage), { requiresAuth: true, role: 'admin' });
    registerRoute('/admin/audit', withShell(AuditLogs), { requiresAuth: true, role: 'admin' });
    registerRoute('/admin/verification', withShell(VerificationPanel), { requiresAuth: true, role: 'admin' });
    registerRoute('/admin/expiration', withShell(ExpirationDashboard), { requiresAuth: true, role: 'admin' });
    registerRoute('/admin/documents', withShell(DocumentValidation), { requiresAuth: true, role: 'admin' });

    // Initialize router
    initRouter();
}
