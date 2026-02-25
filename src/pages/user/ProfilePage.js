// ============================================
// Profile Page
// ============================================
import { el } from '../../utils/dom.js';
import { showToast } from '../../components/ui/Toast.js';
import store from '../../state/store.js';

export default async function ProfilePage(container) {
    const user = store.get('user');

    const page = el('div', {},
        el('div', { className: 'page-header' },
            el('div', { className: 'page-header__left' },
                el('h1', { className: 'page-header__title' }, 'My Profile'),
                el('p', { className: 'page-header__subtitle' }, 'Manage your account settings')
            )
        ),
        el('div', { style: { display: 'grid', gridTemplateColumns: '300px 1fr', gap: '24px' } },
            // Avatar card
            el('div', { className: 'card', style: { textAlign: 'center', padding: '40px 24px' } },
                el('div', { className: 'avatar avatar--xl', style: { margin: '0 auto 16px' } }, user?.avatar || 'U'),
                el('h3', { style: { marginBottom: '4px' } }, user?.name || 'User'),
                el('p', { style: { fontSize: '14px' } }, user?.email || 'email@example.com'),
                el('span', { className: 'badge badge--primary', style: { marginTop: '12px' } }, user?.role === 'admin' ? '👑 Administrator' : '🎓 Professional'),
                el('div', { style: { marginTop: '24px', padding: '16px', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-lg)' } },
                    el('div', { style: { fontSize: '13px', color: 'var(--text-tertiary)', marginBottom: '8px' } }, 'Member since'),
                    el('div', { style: { fontWeight: 600 } }, 'March 2024')
                )
            ),
            // Settings
            el('div', {},
                el('div', { className: 'card', style: { marginBottom: '16px' } },
                    el('h3', { style: { marginBottom: '20px', fontSize: '16px' } }, 'Personal Information'),
                    el('form', { onSubmit: (e) => { e.preventDefault(); showToast({ title: 'Saved', message: 'Profile updated', type: 'success' }); } },
                        el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' } },
                            el('div', { className: 'form-group' },
                                el('label', { className: 'form-label' }, 'First Name'),
                                el('input', { className: 'form-input', value: user?.name?.split(' ')[0] || '' })
                            ),
                            el('div', { className: 'form-group' },
                                el('label', { className: 'form-label' }, 'Last Name'),
                                el('input', { className: 'form-input', value: user?.name?.split(' ')[1] || '' })
                            ),
                            el('div', { className: 'form-group' },
                                el('label', { className: 'form-label' }, 'Email'),
                                el('input', { className: 'form-input', type: 'email', value: user?.email || '' })
                            ),
                            el('div', { className: 'form-group' },
                                el('label', { className: 'form-label' }, 'Phone'),
                                el('input', { className: 'form-input', placeholder: '+1 (555) 000-0000' })
                            )
                        ),
                        el('div', { className: 'form-group' },
                            el('label', { className: 'form-label' }, 'Bio'),
                            el('textarea', { className: 'form-textarea', placeholder: 'Tell us about yourself...' })
                        ),
                        el('button', { className: 'btn btn--primary', type: 'submit' }, 'Save Changes')
                    )
                ),
                // Preferences
                el('div', { className: 'card' },
                    el('h3', { style: { marginBottom: '20px', fontSize: '16px' } }, 'Preferences'),
                    el('div', { style: { display: 'flex', flexDirection: 'column', gap: '16px' } },
                        createToggleRow('Email Notifications', 'Receive email alerts for expiring certifications', true),
                        createToggleRow('Renewal Reminders', 'Get reminded 30 days before expiry', true),
                        createToggleRow('Weekly Digest', 'Weekly summary of your certification status', false),
                        createToggleRow('Dark Mode', 'Use dark theme', store.get('theme') === 'dark', (checked) => {
                            store.set('theme', checked ? 'dark' : 'light');
                        })
                    )
                )
            )
        )
    );

    container.appendChild(page);
}

function createToggleRow(label, description, checked, onChange) {
    const input = el('input', { type: 'checkbox', checked: checked ? 'checked' : undefined });
    if (onChange) input.addEventListener('change', () => onChange(input.checked));

    return el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0' } },
        el('div', {},
            el('div', { style: { fontWeight: 500, fontSize: '14px', marginBottom: '2px' } }, label),
            el('div', { style: { fontSize: '13px', color: 'var(--text-tertiary)' } }, description)
        ),
        el('label', { className: 'toggle' },
            input,
            el('span', { className: 'toggle__slider' })
        )
    );
}
