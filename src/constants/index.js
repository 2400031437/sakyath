// ============================================
// Constants & Enums
// ============================================

export const ROLES = {
    ADMIN: 'admin',
    USER: 'user',
};

export const CERT_STATUS = {
    ACTIVE: 'active',
    PENDING: 'pending',
    EXPIRED: 'expired',
    REJECTED: 'rejected',
    UNDER_REVIEW: 'under_review',
    RENEWED: 'renewed',
};

export const STATUS_BADGE_MAP = {
    [CERT_STATUS.ACTIVE]: 'success',
    [CERT_STATUS.PENDING]: 'warning',
    [CERT_STATUS.EXPIRED]: 'danger',
    [CERT_STATUS.REJECTED]: 'danger',
    [CERT_STATUS.UNDER_REVIEW]: 'info',
    [CERT_STATUS.RENEWED]: 'primary',
};

export const NAV_ITEMS = {
    [ROLES.USER]: [
        { section: 'Main' },
        { id: 'user-dashboard', label: 'Dashboard', icon: '📊', path: '/user/dashboard' },
        { id: 'user-certifications', label: 'My Certifications', icon: '🎓', path: '/user/certifications' },
        { id: 'user-upload', label: 'Upload Certificate', icon: '📤', path: '/user/upload' },
        { section: 'Tools' },
        { id: 'user-wallet', label: 'Digital Wallet', icon: '💳', path: '/user/wallet' },
        { id: 'user-timeline', label: 'Expiration Timeline', icon: '📅', path: '/user/timeline' },
        { section: 'Account' },
        { id: 'user-notifications', label: 'Notifications', icon: '🔔', path: '/user/notifications', badge: 3 },
        { id: 'user-profile', label: 'My Profile', icon: '👤', path: '/user/profile' },
    ],
    [ROLES.ADMIN]: [
        { section: 'Overview' },
        { id: 'admin-dashboard', label: 'Dashboard', icon: '📊', path: '/admin/dashboard' },
        { id: 'admin-analytics', label: 'Analytics', icon: '📈', path: '/admin/analytics' },
        { section: 'Management' },
        { id: 'admin-certifications', label: 'Certifications', icon: '🎓', path: '/admin/certifications' },
        { id: 'admin-users', label: 'User Management', icon: '👥', path: '/admin/users' },
        { id: 'admin-approvals', label: 'Approvals', icon: '✅', path: '/admin/approvals', badge: 5 },
        { section: 'Operations' },
        { id: 'admin-expiration', label: 'Expiration Tracker', icon: '⏰', path: '/admin/expiration' },
        { id: 'admin-verification', label: 'Verification', icon: '🔐', path: '/admin/verification' },
        { id: 'admin-documents', label: 'Document Validation', icon: '📋', path: '/admin/documents' },
        { section: 'System' },
        { id: 'admin-audit', label: 'Audit Logs', icon: '📝', path: '/admin/audit' },
    ],
};

export const CERT_CATEGORIES = [
    'Cloud Computing', 'Cybersecurity', 'Data Science', 'DevOps',
    'Project Management', 'Software Development', 'AI & Machine Learning',
    'Networking', 'Database', 'Agile & Scrum',
];

export const ISSUERS = [
    'Amazon Web Services', 'Microsoft', 'Google Cloud', 'CompTIA',
    'Cisco', 'PMI', 'Scrum Alliance', 'Oracle', 'Salesforce', 'IBM',
];
