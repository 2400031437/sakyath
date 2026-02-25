// ============================================
// Hash-based SPA Router with Role Guards
// ============================================
import store from '../state/store.js';

const routes = {};
let currentCleanup = null;

export function registerRoute(path, handler, options = {}) {
    routes[path] = { handler, ...options };
}

export function navigate(path) {
    window.location.hash = '#' + path;
}

export function getCurrentPath() {
    return window.location.hash.slice(1) || '/';
}

function matchRoute(path) {
    // Exact match
    if (routes[path]) return { route: routes[path], params: {} };
    // Parameterized match
    for (const pattern of Object.keys(routes)) {
        const regex = new RegExp('^' + pattern.replace(/:([^/]+)/g, '([^/]+)') + '$');
        const match = path.match(regex);
        if (match) {
            const paramNames = (pattern.match(/:([^/]+)/g) || []).map(p => p.slice(1));
            const params = {};
            paramNames.forEach((name, i) => { params[name] = match[i + 1]; });
            return { route: routes[pattern], params };
        }
    }
    return null;
}

async function handleRouteChange() {
    const path = getCurrentPath();
    store.set('currentRoute', path);

    const matched = matchRoute(path);

    if (!matched) {
        navigate('/login');
        return;
    }

    const { route, params } = matched;
    const user = store.get('user');

    // Auth guard
    if (route.requiresAuth && !user) {
        navigate('/login');
        return;
    }

    // Role guard
    if (route.role && user && user.role !== route.role) {
        navigate(user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard');
        return;
    }

    // Cleanup previous page
    if (currentCleanup && typeof currentCleanup === 'function') {
        currentCleanup();
    }

    const content = document.getElementById('page-content');
    if (content) {
        content.innerHTML = '';
        content.className = 'app-shell__content';
        currentCleanup = await route.handler(content, params);
    } else {
        // No shell yet (login page)
        const app = document.getElementById('app');
        app.innerHTML = '';
        currentCleanup = await route.handler(app, params);
    }
}

export function initRouter() {
    window.addEventListener('hashchange', handleRouteChange);
    // Initial route
    if (!window.location.hash) {
        window.location.hash = '#/login';
    } else {
        handleRouteChange();
    }
}

export function destroyRouter() {
    window.removeEventListener('hashchange', handleRouteChange);
}
