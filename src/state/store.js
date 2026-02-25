// ============================================
// Centralized State Management (Observable Store)
// ============================================

const initialState = {
    user: null,
    theme: localStorage.getItem('certifypro-theme') || 'dark',
    sidebarCollapsed: false,
    currentRoute: '/',
    notifications: [],
    certifications: [],
    users: [],
    auditLogs: [],
    loading: {},
};

const listeners = {};

function createStore() {
    let state = { ...initialState };

    return {
        getState() {
            return { ...state };
        },

        get(key) {
            return state[key];
        },

        set(key, value) {
            const oldValue = state[key];
            state[key] = value;
            if (listeners[key]) {
                listeners[key].forEach(cb => cb(value, oldValue));
            }
            // Persist theme
            if (key === 'theme') {
                localStorage.setItem('certifypro-theme', value);
                document.documentElement.setAttribute('data-theme', value);
            }
        },

        subscribe(key, callback) {
            if (!listeners[key]) listeners[key] = [];
            listeners[key].push(callback);
            return () => {
                listeners[key] = listeners[key].filter(cb => cb !== callback);
            };
        },

        reset() {
            state = { ...initialState };
            Object.keys(listeners).forEach(key => {
                if (listeners[key]) {
                    listeners[key].forEach(cb => cb(state[key]));
                }
            });
        },
    };
}

const store = createStore();
export default store;
