// ============================================
// CertifyPro — Application Entry Point
// ============================================

// Styles
import './styles/variables.css';
import './styles/base.css';
import './styles/animations.css';
import './styles/layouts.css';
import './styles/components.css';
import './styles/pages.css';

// App init
import { initApp } from './app.js';

// Wait for DOM
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});
