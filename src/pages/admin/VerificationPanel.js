// ============================================
// Admin Verification Panel
// ============================================
import { el } from '../../utils/dom.js';
import { showToast } from '../../components/ui/Toast.js';
import { formatDate } from '../../utils/formatters.js';
import api from '../../services/api.js';

export default async function VerificationPanel(container) {
    container.innerHTML = '';

    const header = el('div', { className: 'page-header' },
        el('div', { className: 'page-header__left' },
            el('h1', { className: 'page-header__title' }, '🔐 Certificate Verification'),
            el('p', { className: 'page-header__subtitle' }, 'Verify certificate authenticity using credential ID')
        )
    );

    const searchCard = el('div', { className: 'card', style: { padding: '32px', textAlign: 'center' } },
        el('div', { style: { maxWidth: '500px', margin: '0 auto' } },
            el('div', { style: { fontSize: '48px', marginBottom: '16px' } }, '🔐'),
            el('h3', { style: { marginBottom: '8px' } }, 'Blockchain-style Verification'),
            el('p', { style: { marginBottom: '24px', fontSize: '14px' } }, 'Enter a credential ID to verify its authenticity through our multi-step verification chain'),
            el('div', { style: { display: 'flex', gap: '8px' } },
                el('input', { className: 'form-input', id: 'verify-input', placeholder: 'Enter Credential ID (e.g., AWS-SA-2024-001)', style: { flex: 1 } }),
                el('button', { className: 'btn btn--primary', id: 'verify-btn', onClick: runVerification }, '🔍 Verify')
            )
        )
    );

    const chainContainer = el('div', { id: 'verify-chain-wrapper' });
    const resultContainer = el('div', { id: 'verify-result' });

    container.appendChild(header);
    container.appendChild(searchCard);
    container.appendChild(chainContainer);
    container.appendChild(resultContainer);

    async function runVerification() {
        const credentialId = document.getElementById('verify-input').value.trim();
        if (!credentialId) { showToast({ title: 'Required', message: 'Enter a credential ID', type: 'warning' }); return; }

        const btn = document.getElementById('verify-btn');
        btn.innerHTML = '<span class="spinner"></span> Verifying...';
        btn.disabled = true;

        // Show chain animation
        const chainEl = document.getElementById('verify-chain-wrapper');
        chainEl.innerHTML = '';
        const steps = ['🔍 Lookup', '📄 Document', '🏢 Issuer', '✅ Result'];
        const chain = el('div', { className: 'verify-chain' });

        for (let i = 0; i < steps.length; i++) {
            if (i > 0) {
                const link = el('div', { className: 'verify-chain__link', style: { animationDelay: `${i * 0.5}s` } });
                chain.appendChild(link);
                setTimeout(() => link.classList.add('verify-chain__link--active'), i * 500);
            }
            const block = el('div', {
                className: 'verify-chain__block verify-chain__block--pending',
                style: { animationDelay: `${i * 0.5}s` },
            }, steps[i].split(' ')[0]);
            chain.appendChild(block);

            // Animate block
            setTimeout(() => {
                block.classList.remove('verify-chain__block--pending');
                block.classList.add('verify-chain__block--active');
            }, i * 500);
        }
        chainEl.appendChild(chain);

        const result = await api.verifyCertificate(credentialId);

        // Final animation
        const blocks = chain.querySelectorAll('.verify-chain__block');
        blocks.forEach(b => {
            b.classList.remove('verify-chain__block--active');
            b.classList.add(result.verified ? 'verify-chain__block--verified' : 'verify-chain__block--pending');
        });

        const resultEl = document.getElementById('verify-result');
        resultEl.innerHTML = '';

        if (result.verified) {
            const cert = result.certificate;
            resultEl.appendChild(el('div', { className: 'card', style: { marginTop: '24px', borderColor: 'var(--success-500)', borderWidth: '2px' } },
                el('div', { style: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' } },
                    el('div', { style: { width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(34,197,94,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' } }, '✅'),
                    el('div', {},
                        el('h3', { style: { color: 'var(--success-500)' } }, 'Certificate Verified!'),
                        el('p', { style: { fontSize: '13px' } }, 'This certificate is authentic and valid')
                    )
                ),
                el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' } },
                    createField('Certificate', cert.name),
                    createField('Issuer', cert.issuer),
                    createField('Holder', cert.userName),
                    createField('Category', cert.category),
                    createField('Issued', formatDate(cert.issuedDate)),
                    createField('Expires', formatDate(cert.expiryDate)),
                    createField('Credential ID', cert.credentialId),
                    createField('Status', cert.status)
                )
            ));
        } else {
            resultEl.appendChild(el('div', { className: 'card', style: { marginTop: '24px', borderColor: 'var(--danger-500)', borderWidth: '2px', textAlign: 'center', padding: '40px' } },
                el('div', { style: { fontSize: '48px', marginBottom: '12px' } }, '❌'),
                el('h3', { style: { color: 'var(--danger-500)', marginBottom: '8px' } }, 'Certificate Not Found'),
                el('p', { style: { fontSize: '14px' } }, 'No certificate matching this credential ID was found in our system')
            ));
        }

        btn.innerHTML = '🔍 Verify';
        btn.disabled = false;
    }
}

function createField(label, value) {
    return el('div', {},
        el('div', { style: { fontSize: '12px', color: 'var(--text-tertiary)', marginBottom: '2px' } }, label),
        el('div', { style: { fontWeight: 500, fontSize: '14px' } }, value || '—')
    );
}
