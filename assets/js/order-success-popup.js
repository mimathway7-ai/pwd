// ==================== POST-ORDER SUCCESS POPUP ====================

(function() {
    'use strict';

    let installPrompt = null;
    let isAppInstalled = false;

    // Listen for beforeinstallprompt event
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        installPrompt = e;
        console.log('Install prompt captured');
    });

    // Listen for app installation
    window.addEventListener('appinstalled', () => {
        isAppInstalled = true;
        installPrompt = null;
        console.log('App installed successfully');
    });

    // Check if PWA is already in standalone mode
    function checkIfPWAInstalled() {
        return window.matchMedia('(display-mode: standalone)').matches || 
               window.navigator.standalone === true;
    }

    // Show order success popup
    window.showOrderSuccessPopup = function(orderId, orderData, cartItems) {
        // Remove any existing popup
        const existingOverlay = document.querySelector('.qoffa-success-overlay');
        if (existingOverlay) {
            existingOverlay.remove();
        }

        // Create overlay
        const overlay = document.createElement('div');
        overlay.className = 'qoffa-success-overlay';
        overlay.id = 'qoffa-success-overlay';

        // Create popup
        const popup = document.createElement('div');
        popup.className = 'qoffa-success-popup';
        popup.id = 'qoffa-success-popup';

        // Add popup content (success view by default)
        popup.innerHTML = createSuccessView(orderId, orderData, cartItems);

        // Add to overlay
        overlay.appendChild(popup);
        document.body.appendChild(overlay);

        // Add event listeners
        setupPopupEvents(orderId, orderData, cartItems, overlay, popup);

        // Prevent body scroll
        document.body.style.overflow = 'hidden';
    };

    // Create success view
    function createSuccessView(orderId, orderData, cartItems) {
        const installBtnText = isAppInstalled ? '✓ التطبيق مثبت بالفعل' : '📲 تثبيت التطبيق';
        const installDisabled = isAppInstalled || !installPrompt ? 'disabled' : '';

        return `
            <div class="qoffa-popup-header">
                <span></span>
                <button class="qoffa-popup-close" id="qoffa-close-btn">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="qoffa-popup-content">
                <div class="qoffa-success-view">
                    <div class="qoffa-success-icon">
                        <i class="fas fa-check"></i>
                    </div>
                    <div class="qoffa-success-title">تم بنجاح! ✅</div>
                    <div class="qoffa-success-subtitle">رقم التتبع: #${orderId}</div>
                    <div class="qoffa-popup-buttons">
                        <button class="qoffa-popup-btn qoffa-popup-btn-details" id="qoffa-details-btn">
                            <i class="fas fa-clipboard-list"></i>
                            عرض التفاصيل
                        </button>
                        <button class="qoffa-popup-btn qoffa-popup-btn-close" id="qoffa-close-order-btn">
                            <i class="fas fa-times"></i>
                            إغلاق
                        </button>
                        <button class="qoffa-popup-btn qoffa-popup-btn-install" id="qoffa-install-btn" ${installDisabled}>
                            ${installBtnText}
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    // Create details view
    function createDetailsView(orderId, orderData, cartItems) {
        const subtotal = orderData.subtotal || 0;
        const deliveryFee = orderData.deliveryFee || 0;
        const total = orderData.total || (subtotal + deliveryFee);

        const productsHTML = cartItems.map(item => {
            const qty = item.quantity || 1;
            const unit = item.unit || 'كجم';
            return `
                <div class="qoffa-product-item">
                    <span>${item.name} ${qty}${unit}</span>
                    <span>${(item.price * qty).toFixed(0)} درهم</span>
                </div>
            `;
        }).join('');

        return `
            <div class="qoffa-popup-header">
                <button class="qoffa-details-header" id="qoffa-back-btn">
                    <i class="fas fa-arrow-left"></i>
                    <span>رجوع</span>
                </button>
                <button class="qoffa-popup-close" id="qoffa-close-btn">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="qoffa-popup-content">
                <div class="qoffa-details-view">
                    <div class="qoffa-info-section">
                        <div class="qoffa-section-title">📋 معلومات العميل</div>
                        <div class="qoffa-info-row">
                            <span class="qoffa-info-label">الاسم:</span>
                            <span class="qoffa-info-value">${orderData.fullName || 'N/A'}</span>
                        </div>
                        <div class="qoffa-info-row">
                            <span class="qoffa-info-label">الهاتف:</span>
                            <span class="qoffa-info-value">${orderData.phone || 'N/A'}</span>
                        </div>
                        <div class="qoffa-info-row">
                            <span class="qoffa-info-label">العنوان:</span>
                            <span class="qoffa-info-value">${orderData.address || 'N/A'}</span>
                        </div>
                        <div class="qoffa-info-row">
                            <span class="qoffa-info-label">الحي:</span>
                            <span class="qoffa-info-value">${orderData.neighborhood || 'N/A'}</span>
                        </div>
                        <div class="qoffa-info-row">
                            <span class="qoffa-info-label">وقت التوصيل:</span>
                            <span class="qoffa-info-value">${orderData.deliveryTime || 'N/A'}</span>
                        </div>
                    </div>

                    <div class="qoffa-info-section">
                        <div class="qoffa-section-title">🛒 المنتجات المطلوبة</div>
                        <div class="qoffa-products-list">
                            ${productsHTML}
                        </div>
                    </div>

                    <div class="qoffa-totals-section">
                        <div class="qoffa-total-row">
                            <span>المجموع الفرعي:</span>
                            <span>${subtotal.toFixed(2)} درهم</span>
                        </div>
                        <div class="qoffa-total-row">
                            <span>رسوم التوصيل:</span>
                            <span>${deliveryFee === 0 ? 'مجاني' : deliveryFee.toFixed(2) + ' درهم'}</span>
                        </div>
                        <div class="qoffa-total-row final">
                            <span>المجموع الكلي:</span>
                            <span>${total.toFixed(2)} درهم</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // Setup event listeners
    function setupPopupEvents(orderId, orderData, cartItems, overlay, popup) {
        // Close button
        const closeBtn = popup.querySelector('#qoffa-close-btn');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => closeSuccessPopup());
        }

        // Details button
        const detailsBtn = popup.querySelector('#qoffa-details-btn');
        if (detailsBtn) {
            detailsBtn.addEventListener('click', () => {
                popup.innerHTML = createDetailsView(orderId, orderData, cartItems);
                setupPopupEvents(orderId, orderData, cartItems, overlay, popup);
            });
        }

        // Close order button
        const closeOrderBtn = popup.querySelector('#qoffa-close-order-btn');
        if (closeOrderBtn) {
            closeOrderBtn.addEventListener('click', () => closeSuccessPopup());
        }

        // Back button
        const backBtn = popup.querySelector('#qoffa-back-btn');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                popup.innerHTML = createSuccessView(orderId, orderData, cartItems);
                setupPopupEvents(orderId, orderData, cartItems, overlay, popup);
            });
        }

        // Install button
        const installBtn = popup.querySelector('#qoffa-install-btn');
        if (installBtn) {
            installBtn.addEventListener('click', triggerPWAInstall);
        }

        // Close on overlay click (optional)
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                closeSuccessPopup();
            }
        });
    }

    // Trigger PWA install
    function triggerPWAInstall() {
        if (installPrompt) {
            installPrompt.prompt();
            installPrompt.userChoice.then((choiceResult) => {
                if (choiceResult.outcome === 'accepted') {
                    console.log('User accepted the install prompt');
                } else {
                    console.log('User dismissed the install prompt');
                }
                installPrompt = null;
            });
        } else {
            // iOS or app already installed
            const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
            if (isSafari) {
                alert('لإضافة التطبيق: انقر على الزر المشاركة ثم اختر "أضف إلى الشاشة الرئيسية"');
            }
        }
    }

    // Close popup
    window.closeSuccessPopup = function(redirectUrl = 'products.html') {
        const overlay = document.getElementById('qoffa-success-overlay');
        if (overlay) {
            // Animate out
            overlay.style.animation = 'popupFadeOut 0.3s ease';
            setTimeout(() => {
                overlay.remove();
                document.body.style.overflow = 'auto';
                
                // Clear cart and redirect
                if (window.cart) {
                    window.cart = [];
                    localStorage.removeItem('qoffaCart');
                    if (typeof updateCartCount === 'function') {
                        updateCartCount();
                    }
                }
                
                // Redirect
                window.location.href = redirectUrl;
            }, 300);
        } else {
            document.body.style.overflow = 'auto';
            window.location.href = redirectUrl;
        }
    };

    // Add fade out animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes popupFadeOut {
            from {
                background: rgba(0, 0, 0, 0.75) !important;
                backdrop-filter: blur(5px) !important;
            }
            to {
                background: rgba(0, 0, 0, 0) !important;
                backdrop-filter: blur(0px) !important;
            }
        }
    `;
    document.head.appendChild(style);

})();
