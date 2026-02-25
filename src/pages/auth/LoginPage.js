// ============================================
// Login Page
// ============================================
import { el } from '../../utils/dom.js';
import { showToast } from '../../components/ui/Toast.js';
import store from '../../state/store.js';
import { navigate } from '../../router/index.js';
import api from '../../services/api.js';
import { createCertGlobe } from '../../three/CertGlobe.js';

export default async function LoginPage(container) {
    let globeCleanup = null;

    const heroCanvas = el('div', { className: 'login-page__hero-canvas' });

    const page = el('div', { className: 'login-page' },
        // Left — 3D Globe
        el('div', { className: 'login-page__hero' },
            heroCanvas,
            el('div', { className: 'login-page__hero-overlay' },
                el('h1', { className: 'login-page__hero-title' }, 'CertifyPro'),
                el('p', { className: 'login-page__hero-subtitle' }, 'Track, verify, and showcase your professional certifications with confidence.')
            )
        ),
        // Right — Form
        el('div', { className: 'login-page__form-section' },
            el('div', { className: 'login-page__form-header' },
                el('h2', { className: 'login-page__form-title' }, 'Welcome back'),
                el('p', { className: 'login-page__form-subtitle' }, 'Sign in to your CertifyPro account')
            ),
            // Login form
            el('form', { id: 'login-form', onSubmit: handleLogin },
                el('div', { className: 'form-group' },
                    el('label', { className: 'form-label' }, 'Email'),
                    el('input', { className: 'form-input', type: 'email', id: 'login-email', placeholder: 'you@example.com', value: 'alice@example.com' })
                ),
                el('div', { className: 'form-group' },
                    el('label', { className: 'form-label' }, 'Password'),
                    el('input', { className: 'form-input', type: 'password', id: 'login-password', placeholder: '••••••••', value: 'demo' })
                ),
                el('button', { className: 'btn btn--primary btn--lg', type: 'submit', style: { width: '100%' } }, 'Sign In')
            ),
            // Demo buttons
            el('div', { className: 'login-page__demo-btns' },
                el('span', { className: 'login-page__demo-label' }, 'Quick Demo Access'),
                el('button', {
                    className: 'login-page__demo-btn',
                    onClick: () => demoLogin('admin'),
                },
                    el('div', { className: 'login-page__demo-btn-icon', style: { background: 'rgba(99,102,241,0.15)', color: '#818cf8' } }, '👑'),
                    el('div', {},
                        el('div', { style: { fontWeight: 600, fontSize: '14px' } }, 'Admin Dashboard'),
                        el('div', { style: { fontSize: '12px', color: 'var(--text-tertiary)' } }, 'Full management access')
                    )
                ),
                el('button', {
                    className: 'login-page__demo-btn',
                    onClick: () => demoLogin('user'),
                },
                    el('div', { className: 'login-page__demo-btn-icon', style: { background: 'rgba(6,182,212,0.15)', color: '#22d3ee' } }, '🎓'),
                    el('div', {},
                        el('div', { style: { fontWeight: 600, fontSize: '14px' } }, 'User Dashboard'),
                        el('div', { style: { fontSize: '12px', color: 'var(--text-tertiary)' } }, 'Certificate management')
                    )
                )
            )
        )
    );

    container.appendChild(page);

    // Init 3D globe after DOM is attached
    setTimeout(() => {
        try {
            globeCleanup = createCertGlobe(heroCanvas);
        } catch (e) {
            console.warn('3D globe initialization failed:', e);
        }
    }, 100);

    async function handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const btn = e.target.querySelector('button[type="submit"]');
        btn.innerHTML = '<span class="spinner"></span> Signing in...';
        btn.disabled = true;

        try {
            const user = await api.login(email);
            store.set('user', user);
            showToast({ title: 'Welcome!', message: `Logged in as ${user.name}`, type: 'success' });
            navigate(user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard');
        } catch (err) {
            showToast({ title: 'Error', message: 'Login failed', type: 'error' });
            btn.innerHTML = 'Sign In';
            btn.disabled = false;
        }
    }

    async function demoLogin(role) {
        const email = role === 'admin' ? 'admin@certifypro.com' : 'alice@example.com';
        const user = await api.login(email);
        store.set('user', user);
        showToast({ title: 'Demo Mode', message: `Logged in as ${user.name} (${role})`, type: 'success' });
        navigate(role === 'admin' ? '/admin/dashboard' : '/user/dashboard');
    }

    // Return cleanup function
    return () => {
        if (globeCleanup) globeCleanup();
    };
}
