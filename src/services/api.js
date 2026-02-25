// ============================================
// Mock API Service Layer
// ============================================

const delay = (ms = 400) => new Promise(resolve => setTimeout(resolve, ms));

// ---- Mock Data ----
const mockUsers = [
    { id: 'u1', name: 'Alice Johnson', email: 'alice@example.com', role: 'user', status: 'active', avatar: 'AJ', certCount: 8, joined: '2024-03-15' },
    { id: 'u2', name: 'Bob Martinez', email: 'bob@example.com', role: 'user', status: 'active', avatar: 'BM', certCount: 5, joined: '2024-05-22' },
    { id: 'u3', name: 'Carol Chen', email: 'carol@example.com', role: 'user', status: 'active', avatar: 'CC', certCount: 12, joined: '2024-01-10' },
    { id: 'u4', name: 'David Kim', email: 'david@example.com', role: 'user', status: 'suspended', avatar: 'DK', certCount: 3, joined: '2024-07-03' },
    { id: 'u5', name: 'Eva Patel', email: 'eva@example.com', role: 'user', status: 'active', avatar: 'EP', certCount: 7, joined: '2024-02-28' },
    { id: 'u6', name: 'Frank Liu', email: 'frank@example.com', role: 'admin', status: 'active', avatar: 'FL', certCount: 0, joined: '2023-11-01' },
    { id: 'u7', name: 'Grace Okafor', email: 'grace@example.com', role: 'user', status: 'active', avatar: 'GO', certCount: 9, joined: '2024-04-12' },
    { id: 'u8', name: 'Henry Nakamura', email: 'henry@example.com', role: 'user', status: 'active', avatar: 'HN', certCount: 6, joined: '2024-06-18' },
];

const mockCertifications = [
    { id: 'c1', name: 'AWS Solutions Architect', issuer: 'Amazon Web Services', category: 'Cloud Computing', userId: 'u1', userName: 'Alice Johnson', status: 'active', issuedDate: '2024-06-15', expiryDate: '2027-06-15', credentialId: 'AWS-SA-2024-001' },
    { id: 'c2', name: 'Azure Administrator', issuer: 'Microsoft', category: 'Cloud Computing', userId: 'u1', userName: 'Alice Johnson', status: 'active', issuedDate: '2024-03-20', expiryDate: '2026-03-20', credentialId: 'MS-AZ104-2024-002' },
    { id: 'c3', name: 'CompTIA Security+', issuer: 'CompTIA', category: 'Cybersecurity', userId: 'u2', userName: 'Bob Martinez', status: 'expired', issuedDate: '2022-01-10', expiryDate: '2025-01-10', credentialId: 'CT-SEC-2022-003' },
    { id: 'c4', name: 'PMP Certification', issuer: 'PMI', category: 'Project Management', userId: 'u3', userName: 'Carol Chen', status: 'active', issuedDate: '2024-09-01', expiryDate: '2027-09-01', credentialId: 'PMI-PMP-2024-004' },
    { id: 'c5', name: 'Google Cloud Professional', issuer: 'Google Cloud', category: 'Cloud Computing', userId: 'u5', userName: 'Eva Patel', status: 'pending', issuedDate: '2025-01-15', expiryDate: '2028-01-15', credentialId: 'GCP-PRO-2025-005' },
    { id: 'c6', name: 'CISSP', issuer: 'ISC²', category: 'Cybersecurity', userId: 'u3', userName: 'Carol Chen', status: 'under_review', issuedDate: '2025-02-01', expiryDate: '2028-02-01', credentialId: 'ISC-CISSP-2025-006' },
    { id: 'c7', name: 'Kubernetes Administrator', issuer: 'CNCF', category: 'DevOps', userId: 'u7', userName: 'Grace Okafor', status: 'active', issuedDate: '2024-11-20', expiryDate: '2026-11-20', credentialId: 'CNCF-CKA-2024-007' },
    { id: 'c8', name: 'Scrum Master (CSM)', issuer: 'Scrum Alliance', category: 'Agile & Scrum', userId: 'u2', userName: 'Bob Martinez', status: 'active', issuedDate: '2024-07-10', expiryDate: '2026-07-10', credentialId: 'SA-CSM-2024-008' },
    { id: 'c9', name: 'TensorFlow Developer', issuer: 'Google', category: 'AI & Machine Learning', userId: 'u1', userName: 'Alice Johnson', status: 'pending', issuedDate: '2025-02-10', expiryDate: '2028-02-10', credentialId: 'GGL-TF-2025-009' },
    { id: 'c10', name: 'Oracle Database SQL', issuer: 'Oracle', category: 'Database', userId: 'u8', userName: 'Henry Nakamura', status: 'active', issuedDate: '2024-04-05', expiryDate: '2026-04-05', credentialId: 'ORA-SQL-2024-010' },
    { id: 'c11', name: 'Cisco CCNA', issuer: 'Cisco', category: 'Networking', userId: 'u5', userName: 'Eva Patel', status: 'expired', issuedDate: '2022-08-15', expiryDate: '2025-08-15', credentialId: 'CISCO-CCNA-2022-011' },
    { id: 'c12', name: 'Salesforce Administrator', issuer: 'Salesforce', category: 'Software Development', userId: 'u7', userName: 'Grace Okafor', status: 'active', issuedDate: '2024-10-01', expiryDate: '2026-10-01', credentialId: 'SF-ADM-2024-012' },
];

const mockAuditLogs = [
    { id: 'a1', action: 'Certificate Approved', user: 'Frank Liu', target: 'AWS Solutions Architect', timestamp: '2025-02-24T10:30:00', type: 'approval' },
    { id: 'a2', action: 'User Suspended', user: 'Frank Liu', target: 'David Kim', timestamp: '2025-02-23T14:15:00', type: 'user_management' },
    { id: 'a3', action: 'Certificate Uploaded', user: 'Alice Johnson', target: 'TensorFlow Developer', timestamp: '2025-02-22T09:45:00', type: 'upload' },
    { id: 'a4', action: 'Bulk Renewal Sent', user: 'System', target: '5 certificates', timestamp: '2025-02-21T00:00:00', type: 'system' },
    { id: 'a5', action: 'Document Validated', user: 'Frank Liu', target: 'PMP Certification', timestamp: '2025-02-20T16:20:00', type: 'validation' },
    { id: 'a6', action: 'Certificate Rejected', user: 'Frank Liu', target: 'Fake Cert XYZ', timestamp: '2025-02-19T11:00:00', type: 'approval' },
    { id: 'a7', action: 'New User Registered', user: 'System', target: 'Henry Nakamura', timestamp: '2025-02-18T08:30:00', type: 'system' },
    { id: 'a8', action: 'Settings Updated', user: 'Frank Liu', target: 'Notification preferences', timestamp: '2025-02-17T13:45:00', type: 'settings' },
];

const mockNotifications = [
    { id: 'n1', title: 'Certificate Expiring Soon', message: 'Your CompTIA Security+ expires in 30 days.', type: 'warning', read: false, time: '2025-02-24T10:00:00' },
    { id: 'n2', title: 'Certificate Approved', message: 'Your AWS Solutions Architect has been verified.', type: 'success', read: false, time: '2025-02-23T15:30:00' },
    { id: 'n3', title: 'Renewal Reminder', message: 'Azure Administrator renewal deadline approaching.', type: 'info', read: true, time: '2025-02-22T09:00:00' },
    { id: 'n4', title: 'Upload Complete', message: 'TensorFlow Developer certificate uploaded successfully.', type: 'success', read: true, time: '2025-02-21T14:20:00' },
    { id: 'n5', title: 'System Maintenance', message: 'Scheduled maintenance on Feb 28, 2-4 AM UTC.', type: 'info', read: false, time: '2025-02-20T12:00:00' },
];

// ---- API Methods ----
const api = {
    // Auth
    async login(email, password) {
        await delay(800);
        if (email === 'admin@certifypro.com' || email === 'admin') {
            return { id: 'u6', name: 'Frank Liu', email: 'admin@certifypro.com', role: 'admin', avatar: 'FL' };
        }
        return { id: 'u1', name: 'Alice Johnson', email: 'alice@example.com', role: 'user', avatar: 'AJ' };
    },

    // Certifications
    async getCertifications(filters = {}) {
        await delay();
        let data = [...mockCertifications];
        if (filters.status) data = data.filter(c => c.status === filters.status);
        if (filters.category) data = data.filter(c => c.category === filters.category);
        if (filters.userId) data = data.filter(c => c.userId === filters.userId);
        if (filters.search) {
            const s = filters.search.toLowerCase();
            data = data.filter(c => c.name.toLowerCase().includes(s) || c.issuer.toLowerCase().includes(s));
        }
        return { data, total: data.length };
    },

    async getCertification(id) {
        await delay(200);
        return mockCertifications.find(c => c.id === id) || null;
    },

    async createCertification(cert) {
        await delay(600);
        const newCert = { ...cert, id: 'c' + (mockCertifications.length + 1), status: 'pending' };
        mockCertifications.push(newCert);
        return newCert;
    },

    async updateCertification(id, updates) {
        await delay(400);
        const idx = mockCertifications.findIndex(c => c.id === id);
        if (idx >= 0) { Object.assign(mockCertifications[idx], updates); return mockCertifications[idx]; }
        return null;
    },

    async deleteCertification(id) {
        await delay(300);
        const idx = mockCertifications.findIndex(c => c.id === id);
        if (idx >= 0) { mockCertifications.splice(idx, 1); return true; }
        return false;
    },

    // Users
    async getUsers(filters = {}) {
        await delay();
        let data = [...mockUsers];
        if (filters.role) data = data.filter(u => u.role === filters.role);
        if (filters.status) data = data.filter(u => u.status === filters.status);
        if (filters.search) {
            const s = filters.search.toLowerCase();
            data = data.filter(u => u.name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s));
        }
        return { data, total: data.length };
    },

    async updateUser(id, updates) {
        await delay(400);
        const idx = mockUsers.findIndex(u => u.id === id);
        if (idx >= 0) { Object.assign(mockUsers[idx], updates); return mockUsers[idx]; }
        return null;
    },

    // Analytics
    async getAnalytics() {
        await delay(500);
        return {
            totalCerts: mockCertifications.length,
            activeCerts: mockCertifications.filter(c => c.status === 'active').length,
            pendingCerts: mockCertifications.filter(c => c.status === 'pending' || c.status === 'under_review').length,
            expiredCerts: mockCertifications.filter(c => c.status === 'expired').length,
            totalUsers: mockUsers.filter(u => u.role === 'user').length,
            activeUsers: mockUsers.filter(u => u.status === 'active' && u.role === 'user').length,
            categoryBreakdown: getCategoryBreakdown(),
            monthlyTrend: getMonthlyTrend(),
            issuerBreakdown: getIssuerBreakdown(),
        };
    },

    // Audit Logs
    async getAuditLogs(filters = {}) {
        await delay();
        let data = [...mockAuditLogs];
        if (filters.type) data = data.filter(l => l.type === filters.type);
        if (filters.search) {
            const s = filters.search.toLowerCase();
            data = data.filter(l => l.action.toLowerCase().includes(s) || l.target.toLowerCase().includes(s));
        }
        return { data, total: data.length };
    },

    // Notifications
    async getNotifications() {
        await delay(200);
        return [...mockNotifications];
    },

    async markNotificationRead(id) {
        await delay(100);
        const n = mockNotifications.find(n => n.id === id);
        if (n) n.read = true;
        return n;
    },

    // Verification
    async verifyCertificate(credentialId) {
        await delay(2000);
        const cert = mockCertifications.find(c => c.credentialId === credentialId);
        if (cert) {
            return { verified: true, certificate: cert };
        }
        return { verified: false, certificate: null };
    },

    // Document Validation
    async validateDocument(file) {
        await delay(3000);
        return {
            valid: Math.random() > 0.3,
            confidence: Math.floor(Math.random() * 20 + 80),
            details: {
                format: 'Valid PDF/Image',
                authenticity: Math.random() > 0.3 ? 'Passed' : 'Suspicious',
                issuerMatch: 'Confirmed',
                expiryCheck: 'Within valid range',
            },
        };
    },

    // User-specific stats
    async getUserStats(userId) {
        await delay(300);
        const userCerts = mockCertifications.filter(c => c.userId === userId);
        return {
            total: userCerts.length,
            active: userCerts.filter(c => c.status === 'active').length,
            pending: userCerts.filter(c => c.status === 'pending' || c.status === 'under_review').length,
            expired: userCerts.filter(c => c.status === 'expired').length,
            expiringIn30: userCerts.filter(c => {
                const days = (new Date(c.expiryDate) - new Date()) / (1000 * 60 * 60 * 24);
                return days > 0 && days <= 30;
            }).length,
            skills: getSkillRadar(userCerts),
        };
    },
};

function getCategoryBreakdown() {
    const map = {};
    mockCertifications.forEach(c => { map[c.category] = (map[c.category] || 0) + 1; });
    return Object.entries(map).map(([name, count]) => ({ name, count }));
}

function getMonthlyTrend() {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map(m => ({ month: m, issued: Math.floor(Math.random() * 15 + 3), expired: Math.floor(Math.random() * 5) }));
}

function getIssuerBreakdown() {
    const map = {};
    mockCertifications.forEach(c => { map[c.issuer] = (map[c.issuer] || 0) + 1; });
    return Object.entries(map).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
}

function getSkillRadar(certs) {
    const categories = ['Cloud Computing', 'Cybersecurity', 'DevOps', 'Project Management', 'AI & Machine Learning', 'Database'];
    return categories.map(cat => ({
        label: cat.length > 15 ? cat.substring(0, 12) + '...' : cat,
        value: certs.filter(c => c.category === cat).length * 25,
    }));
}

export default api;
