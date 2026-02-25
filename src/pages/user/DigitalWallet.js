// ============================================
// Digital Wallet Page
// ============================================
import { el } from '../../utils/dom.js';
import { formatDate, daysUntil } from '../../utils/formatters.js';
import store from '../../state/store.js';
import api from '../../services/api.js';

export default async function DigitalWallet(container) {
    const user = store.get('user');
    container.innerHTML = '<div class="skeleton skeleton--card" style="height:300px"></div>';

    const result = await api.getCertifications({ userId: user.id });
    const certs = result.data.filter(c => c.status === 'active' || c.status === 'renewed');

    container.innerHTML = '';

    const header = el('div', { className: 'page-header' },
        el('div', { className: 'page-header__left' },
            el('h1', { className: 'page-header__title' }, '💳 Digital Wallet'),
            el('p', { className: 'page-header__subtitle' }, `${certs.length} active certifications in your wallet`)
        )
    );

    const gradients = [
        'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(6,182,212,0.05))',
        'linear-gradient(135deg, rgba(34,197,94,0.1), rgba(6,182,212,0.05))',
        'linear-gradient(135deg, rgba(139,92,246,0.1), rgba(236,72,153,0.05))',
        'linear-gradient(135deg, rgba(245,158,11,0.1), rgba(239,68,68,0.05))',
    ];

    const grid = el('div', { className: 'wallet-grid' },
        ...certs.map((cert, i) => {
            const days = daysUntil(cert.expiryDate);
            const qrSvg = generateQRPlaceholder(cert.credentialId);

            const card = el('div', {
                className: `wallet-card animate-fade-in-up stagger-${(i % 6) + 1}`,
                style: { opacity: 0 },
                onClick: () => card.classList.toggle('flipped'),
            },
                el('div', { className: 'wallet-card__inner' },
                    // Front
                    el('div', { className: 'wallet-card__front', style: { background: gradients[i % gradients.length] } },
                        el('div', { className: 'wallet-card__issuer' }, cert.issuer),
                        el('div', { className: 'wallet-card__name' }, cert.name),
                        el('div', { className: 'wallet-card__meta' },
                            el('div', {},
                                el('div', { style: { marginBottom: '4px' } }, 'Issued'),
                                el('div', { style: { fontWeight: 500, color: 'var(--text-primary)' } }, formatDate(cert.issuedDate))
                            ),
                            el('div', {},
                                el('div', { style: { marginBottom: '4px' } }, 'Expires'),
                                el('div', { style: { fontWeight: 500, color: days && days < 90 ? 'var(--warning-500)' : 'var(--text-primary)' } }, formatDate(cert.expiryDate))
                            ),
                            el('div', {},
                                el('div', { style: { marginBottom: '4px' } }, 'Status'),
                                el('span', { className: 'badge badge--success' }, '● Active')
                            )
                        )
                    ),
                    // Back
                    el('div', { className: 'wallet-card__back' },
                        el('div', { style: { fontSize: '12px', color: 'var(--text-tertiary)', marginBottom: '8px' } }, 'VERIFICATION QR'),
                        el('div', { className: 'wallet-card__qr', innerHTML: qrSvg }),
                        el('div', { style: { fontSize: '12px', color: 'var(--text-tertiary)' } }, cert.credentialId || 'N/A'),
                        el('button', {
                            className: 'btn btn--primary btn--sm',
                            onClick: (e) => { e.stopPropagation(); showToast({ title: 'Downloading...', type: 'info' }); },
                        }, '⬇ Download')
                    )
                )
            );

            return card;
        }),
        certs.length === 0 ? el('div', { className: 'empty-state', style: { gridColumn: '1/-1' } },
            el('div', { className: 'empty-state__icon' }, '💳'),
            el('h3', { className: 'empty-state__title' }, 'No certificates in wallet'),
            el('p', { className: 'empty-state__text' }, 'Upload and get your certificates approved to see them here')
        ) : ''
    );

    container.appendChild(header);
    container.appendChild(grid);
}

function generateQRPlaceholder(text) {
    // Simple SVG QR-like pattern
    const size = 80;
    let rects = '';
    const t = text || 'CERT';
    for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) {
            const fill = ((i + j + t.charCodeAt(i % t.length)) % 3 < 2) ? '#333' : '#fff';
            rects += `<rect x="${j * 10}" y="${i * 10}" width="9" height="9" fill="${fill}" rx="1"/>`;
        }
    }
    // Corner squares
    rects += `<rect x="0" y="0" width="22" height="22" fill="none" stroke="#333" stroke-width="3" rx="3"/>`;
    rects += `<rect x="58" y="0" width="22" height="22" fill="none" stroke="#333" stroke-width="3" rx="3"/>`;
    rects += `<rect x="0" y="58" width="22" height="22" fill="none" stroke="#333" stroke-width="3" rx="3"/>`;
    return `<svg viewBox="0 0 80 80" width="80" height="80">${rects}</svg>`;
}

import { showToast } from '../../components/ui/Toast.js';
