// ==================== PWA INSTALL PROMOTION POPUP ====================

(function() {
    'use strict';

    let installPrompt = null;
    let isAppInstalled = false;
    let hasSeenPrompt = false;

    // Listen for beforeinstallprompt event
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        installPrompt = e;
        hasSeenPrompt = localStorage.getItem('qoffa_pwa_prompt_shown') === 'true';
        console.log('✅ Install prompt captured - ready to show');
        
        // Auto-show on first visit if on mobile
        if (!hasSeenPrompt && isMobileDevice()) {
            setTimeout(() => showInstallPrompt(), 2000);
        }
    });

    // Listen for app installation
    window.addEventListener('appinstalled', () => {
        isAppInstalled = true;
        installPrompt = null;
        localStorage.setItem('qoffa_pwa_installed', 'true');
        console.log('✅ App installed successfully');
    });

    // Check if PWA is already in standalone mode
    function checkIfPWAInstalled() {
        return window.matchMedia('(display-mode: standalone)').matches || 
               window.navigator.standalone === true ||
               localStorage.getItem('qoffa_pwa_installed') === 'true';
    }

    // Check if device is mobile
    function isMobileDevice() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    }

    // Main: Show Install Prompt
    window.showInstallPrompt = function() {
        if (isAppInstalled || checkIfPWAInstalled()) {
            console.log('📱 App already installed');
            return;
        }

        if (!installPrompt && !isSafari()) {
            console.log('⚠️ Install prompt not available yet');
            return;
        }

        // Remove any existing popup
        const existingOverlay = document.querySelector('.pwa-install-overlay');
        if (existingOverlay) {
            existingOverlay.remove();
        }

        // Create overlay
        const overlay = document.createElement('div');
        overlay.className = 'pwa-install-overlay';
        overlay.id = 'pwa-install-overlay';

        // Create popup
        const popup = document.createElement('div');
        popup.className = 'pwa-install-popup';
        popup.id = 'pwa-install-popup';

        popup.innerHTML = `
            <div class="pwa-popup-header">
                <button class="pwa-popup-close" id="pwa-close-btn" aria-label="إغلاق">
                    <i class="fas fa-times"></i>
                </button>
            </div>

            <div class="pwa-popup-content">
                <!-- Header Section -->
                <div class="pwa-popup-title-section">
                    <div class="pwa-popup-icon">
                        <i class="fas fa-mobile-alt"></i>
                    </div>
                    <h2 class="pwa-popup-title">📲 تثبيت تطبيق Qoffa Smart</h2>
                    <p class="pwa-popup-subtitle">احصل على تجربة أسرع وأفضل</p>
                </div>

                <!-- Features Section -->
                <div class="pwa-features-list">
                    <div class="pwa-feature-item">
                        <span class="pwa-feature-icon">✓</span>
                        <span class="pwa-feature-text">تصفح بدون إنترنت</span>
                    </div>
                    <div class="pwa-feature-item">
                        <span class="pwa-feature-icon">✓</span>
                        <span class="pwa-feature-text">طلب أسرع بضغطة واحدة</span>
                    </div>
                    <div class="pwa-feature-item">
                        <span class="pwa-feature-icon">✓</span>
                        <span class="pwa-feature-text">إشعارات العروض والتخفيضات</span>
                    </div>
                </div>

                <!-- Buttons Section -->
                <div class="pwa-popup-buttons">
                    <button class="pwa-popup-btn pwa-btn-install" id="pwa-install-btn">
                        <i class="fas fa-download"></i>
                        تثبيت التطبيق الآن 🚀
                    </button>
                    <button class="pwa-popup-btn pwa-btn-later" id="pwa-later-btn">
                        <i class="fas fa-clock"></i>
                        لاحقاً
                    </button>
                </div>

                <!-- Info Text -->
                <p class="pwa-popup-info">
                    التطبيق آمن 100% ولا يتطلب مساحة كبيرة على جهازك
                </p>
            </div>
        `;

        // Add to overlay
        overlay.appendChild(popup);
        document.body.appendChild(overlay);

        // Add event listeners
        setupInstallPromptEvents(overlay, popup);

        // Mark as shown
        localStorage.setItem('qoffa_pwa_prompt_shown', 'true');
    };

    // Setup event listeners
    function setupInstallPromptEvents(overlay, popup) {
        // Close button
        const closeBtn = popup.querySelector('#pwa-close-btn');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => closeInstallPrompt(overlay));
        }

        // Install button
        const installBtn = popup.querySelector('#pwa-install-btn');
        if (installBtn) {
            installBtn.addEventListener('click', () => triggerPWAInstall(overlay));
        }

        // Later button
        const laterBtn = popup.querySelector('#pwa-later-btn');
        if (laterBtn) {
            laterBtn.addEventListener('click', () => closeInstallPrompt(overlay));
        }

        // Close on overlay click
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                closeInstallPrompt(overlay);
            }
        });

        // Prevent body scroll
        document.body.style.overflow = 'hidden';
    }

    // Trigger PWA install
    function triggerPWAInstall(overlay) {
        if (installPrompt) {
            // Android/Chrome/Edge
            installPrompt.prompt();
            installPrompt.userChoice.then((choiceResult) => {
                if (choiceResult.outcome === 'accepted') {
                    console.log('✅ User accepted install prompt');
                    isAppInstalled = true;
                } else {
                    console.log('❌ User dismissed install prompt');
                }
                installPrompt = null;
                closeInstallPrompt(overlay);
            }).catch(err => {
                console.error('Install prompt error:', err);
                closeInstallPrompt(overlay);
            });
        } else if (isSafari()) {
            // iOS Safari fallback
            closeInstallPrompt(overlay);
            showiOSInstallGuide();
        }
    }

    // Check if Safari
    function isSafari() {
        return /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    }

    // Show iOS installation guide
    function showiOSInstallGuide() {
        const existingModal = document.querySelector('.pwa-ios-guide-modal');
        if (existingModal) existingModal.remove();

        const modal = document.createElement('div');
        modal.className = 'pwa-ios-guide-modal';
        modal.innerHTML = `
            <div class="pwa-guide-content">
                <button class="pwa-guide-close" onclick="this.closest('.pwa-ios-guide-modal').remove(); document.body.style.overflow='auto';">
                    <i class="fas fa-times"></i>
                </button>
                <h3 class="pwa-guide-title">📱 إضافة التطبيق على iPhone</h3>
                <div class="pwa-guide-steps">
                    <div class="pwa-step">
                        <div class="pwa-step-number">1</div>
                        <div class="pwa-step-text">
                            <strong>افتح قائمة المشاركة</strong>
                            <p>اضغط على أيقونة المشاركة في أسفل الشاشة</p>
                        </div>
                    </div>
                    <div class="pwa-step">
                        <div class="pwa-step-number">2</div>
                        <div class="pwa-step-text">
                            <strong>اختر "أضف إلى الشاشة الرئيسية"</strong>
                            <p>ابحث عن هذا الخيار في القائمة</p>
                        </div>
                    </div>
                    <div class="pwa-step">
                        <div class="pwa-step-number">3</div>
                        <div class="pwa-step-text">
                            <strong>أكد الإضافة</strong>
                            <p>اضغط "إضافة" في أعلى يمين الشاشة</p>
                        </div>
                    </div>
                </div>
                <button class="pwa-guide-btn" onclick="this.closest('.pwa-ios-guide-modal').remove(); document.body.style.overflow='auto';">
                    حسناً، فهمت
                </button>
            </div>
        `;
        document.body.appendChild(modal);
    }

    // Close install prompt
    function closeInstallPrompt(overlay) {
        if (!overlay) return;
        overlay.style.animation = 'pwaFadeOut 0.3s ease forwards';
        setTimeout(() => {
            overlay.remove();
            document.body.style.overflow = 'auto';
        }, 300);
    }

    // Expose function globally
    window.closeInstallPrompt = function() {
        const overlay = document.querySelector('.pwa-install-overlay');
        if (overlay) closeInstallPrompt(overlay);
    };

})();

// ==================== INSTALL PROMPT STYLES ====================

// Add styles dynamically
const pwaStyles = document.createElement('style');
pwaStyles.textContent = `
    /* Install Overlay */
    .pwa-install-overlay {
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        width: 100% !important;
        height: 100% !important;
        background: rgba(0, 0, 0, 0.7) !important;
        backdrop-filter: blur(8px) !important;
        z-index: 99999 !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        animation: pwaFadeIn 0.4s ease !important;
    }

    @keyframes pwaFadeIn {
        from {
            background: rgba(0, 0, 0, 0) !important;
            backdrop-filter: blur(0px) !important;
        }
        to {
            background: rgba(0, 0, 0, 0.7) !important;
            backdrop-filter: blur(8px) !important;
        }
    }

    @keyframes pwaFadeOut {
        from {
            background: rgba(0, 0, 0, 0.7) !important;
            backdrop-filter: blur(8px) !important;
        }
        to {
            background: rgba(0, 0, 0, 0) !important;
            backdrop-filter: blur(0px) !important;
        }
    }

    /* Install Popup */
    .pwa-install-popup {
        background: #ffffff !important;
        border-radius: 20px !important;
        width: 360px !important;
        max-width: 90vw !important;
        box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3) !important;
        position: relative !important;
        z-index: 100000 !important;
        animation: pwaSlideUp 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) !important;
        direction: rtl !important;
        font-family: 'Cairo', sans-serif !important;
        overflow: hidden !important;
    }

    @keyframes pwaSlideUp {
        from {
            transform: scale(0.7) translateY(50px) !important;
            opacity: 0 !important;
        }
        to {
            transform: scale(1) translateY(0) !important;
            opacity: 1 !important;
        }
    }

    /* Popup Header */
    .pwa-popup-header {
        display: flex !important;
        justify-content: flex-end !important;
        padding: 16px 20px !important;
        background: transparent !important;
        border-bottom: none !important;
    }

    .pwa-popup-close {
        background: none !important;
        border: none !important;
        font-size: 24px !important;
        color: #999 !important;
        cursor: pointer !important;
        padding: 0 !important;
        width: 32px !important;
        height: 32px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        transition: all 0.3s ease !important;
        border-radius: 8px !important;
    }

    .pwa-popup-close:hover {
        background: #f0f0f0 !important;
        color: #333 !important;
        transform: rotate(90deg) !important;
    }

    /* Popup Content */
    .pwa-popup-content {
        padding: 0 24px 24px 24px !important;
        text-align: center !important;
    }

    /* Title Section */
    .pwa-popup-title-section {
        margin-bottom: 24px !important;
    }

    .pwa-popup-icon {
        width: 80px !important;
        height: 80px !important;
        background: linear-gradient(135deg, #2E8B57, #3CB371) !important;
        border-radius: 50% !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        font-size: 40px !important;
        color: white !important;
        margin: 0 auto 16px !important;
        animation: pwaIconBounce 2s ease-in-out infinite !important;
    }

    @keyframes pwaIconBounce {
        0%, 100% {
            transform: translateY(0) !important;
        }
        50% {
            transform: translateY(-8px) !important;
        }
    }

    .pwa-popup-title {
        font-size: 1.5rem !important;
        font-weight: 800 !important;
        color: #1a1a2e !important;
        margin: 12px 0 8px 0 !important;
        line-height: 1.3 !important;
    }

    .pwa-popup-subtitle {
        font-size: 0.95rem !important;
        color: #666 !important;
        margin: 0 !important;
        font-weight: 500 !important;
    }

    /* Features List */
    .pwa-features-list {
        background: #f8f9fa !important;
        border-radius: 16px !important;
        padding: 16px !important;
        margin: 20px 0 !important;
        display: flex !important;
        flex-direction: column !important;
        gap: 12px !important;
    }

    .pwa-feature-item {
        display: flex !important;
        align-items: center !important;
        gap: 12px !important;
        padding: 8px 0 !important;
        text-align: right !important;
    }

    .pwa-feature-icon {
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: 24px !important;
        height: 24px !important;
        background: linear-gradient(135deg, #2E8B57, #3CB371) !important;
        color: white !important;
        border-radius: 50% !important;
        font-size: 14px !important;
        font-weight: bold !important;
        flex-shrink: 0 !important;
    }

    .pwa-feature-text {
        font-size: 0.9rem !important;
        color: #333 !important;
        font-weight: 600 !important;
    }

    /* Buttons */
    .pwa-popup-buttons {
        display: flex !important;
        flex-direction: column !important;
        gap: 12px !important;
        margin: 20px 0 !important;
    }

    .pwa-popup-btn {
        padding: 14px 20px !important;
        border: none !important;
        border-radius: 12px !important;
        font-family: 'Cairo', sans-serif !important;
        font-weight: 700 !important;
        font-size: 0.95rem !important;
        cursor: pointer !important;
        transition: all 0.3s ease !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 8px !important;
        text-decoration: none !important;
    }

    .pwa-btn-install {
        background: linear-gradient(135deg, #2E8B57, #3CB371) !important;
        color: white !important;
        box-shadow: 0 4px 15px rgba(46, 139, 87, 0.3) !important;
    }

    .pwa-btn-install:hover {
        transform: translateY(-2px) !important;
        box-shadow: 0 6px 20px rgba(46, 139, 87, 0.4) !important;
    }

    .pwa-btn-install:active {
        transform: translateY(0) !important;
    }

    .pwa-btn-later {
        background: #f0f0f0 !important;
        color: #666 !important;
        border: 2px solid #e0e0e0 !important;
    }

    .pwa-btn-later:hover {
        background: #e8e8e8 !important;
        color: #333 !important;
    }

    /* Info Text */
    .pwa-popup-info {
        font-size: 0.8rem !important;
        color: #999 !important;
        margin: 12px 0 0 0 !important;
        line-height: 1.4 !important;
    }

    /* iOS Guide Modal */
    .pwa-ios-guide-modal {
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        width: 100% !important;
        height: 100% !important;
        background: rgba(0, 0, 0, 0.8) !important;
        z-index: 100001 !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        animation: pwaFadeIn 0.3s ease !important;
    }

    .pwa-guide-content {
        background: white !important;
        border-radius: 20px !important;
        width: 360px !important;
        max-width: 90vw !important;
        padding: 24px !important;
        position: relative !important;
        direction: rtl !important;
        font-family: 'Cairo', sans-serif !important;
    }

    .pwa-guide-close {
        position: absolute !important;
        top: 12px !important;
        right: 12px !important;
        background: none !important;
        border: none !important;
        font-size: 24px !important;
        color: #999 !important;
        cursor: pointer !important;
        width: 32px !important;
        height: 32px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
    }

    .pwa-guide-title {
        text-align: center !important;
        font-size: 1.3rem !important;
        font-weight: 700 !important;
        color: #1a1a2e !important;
        margin: 0 0 20px 0 !important;
    }

    .pwa-guide-steps {
        display: flex !important;
        flex-direction: column !important;
        gap: 16px !important;
        margin-bottom: 20px !important;
    }

    .pwa-step {
        display: flex !important;
        gap: 12px !important;
        text-align: right !important;
    }

    .pwa-step-number {
        width: 36px !important;
        height: 36px !important;
        background: linear-gradient(135deg, #2E8B57, #3CB371) !important;
        color: white !important;
        border-radius: 50% !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        font-weight: 700 !important;
        flex-shrink: 0 !important;
    }

    .pwa-step-text strong {
        color: #1a1a2e !important;
        font-weight: 700 !important;
        display: block !important;
        margin-bottom: 4px !important;
    }

    .pwa-step-text p {
        color: #666 !important;
        font-size: 0.9rem !important;
        margin: 0 !important;
        line-height: 1.4 !important;
    }

    .pwa-guide-btn {
        width: 100% !important;
        padding: 12px 20px !important;
        background: linear-gradient(135deg, #2E8B57, #3CB371) !important;
        color: white !important;
        border: none !important;
        border-radius: 12px !important;
        font-family: 'Cairo', sans-serif !important;
        font-weight: 700 !important;
        cursor: pointer !important;
        font-size: 0.95rem !important;
        transition: all 0.3s ease !important;
    }

    .pwa-guide-btn:hover {
        transform: translateY(-2px) !important;
        box-shadow: 0 4px 12px rgba(46, 139, 87, 0.3) !important;
    }

    /* Responsive */
    @media (max-width: 480px) {
        .pwa-install-popup {
            width: 95vw !important;
            max-width: 320px !important;
        }

        .pwa-popup-content {
            padding: 0 16px 16px 16px !important;
        }

        .pwa-popup-title {
            font-size: 1.3rem !important;
        }

        .pwa-popup-btn {
            font-size: 0.9rem !important;
            padding: 12px 16px !important;
        }

        .pwa-feature-text {
            font-size: 0.85rem !important;
        }

        .pwa-guide-content {
            width: 95vw !important;
            max-width: 320px !important;
            padding: 20px !important;
        }
    }

    @media (max-width: 360px) {
        .pwa-popup-title {
            font-size: 1.1rem !important;
        }

        .pwa-popup-btn {
            font-size: 0.85rem !important;
            padding: 10px 14px !important;
        }

        .pwa-feature-item {
            gap: 8px !important;
        }

        .pwa-feature-text {
            font-size: 0.8rem !important;
        }
    }
`;

document.head.appendChild(pwaStyles);
