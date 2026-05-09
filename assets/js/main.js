// ==================== BASEROW CONFIGURATION ====================
console.log('✅ main.js loading...');
const BASEROW_TOKEN = 'OIEan8aAjLjoCoTXKO6Evd4cifbtqRf8';
const BASEROW_TABLE_ID = '882093';
const BASEROW_URL = `https://api.baserow.io/api/database/rows/table/${BASEROW_TABLE_ID}/?user_field_names=true&size=200`;

// ==================== IMAGE OPTIMIZATION (Fallback) ====================
const IMAGE_CDN = 'https://images.weserv.nl/';

// Only define if not already defined by image-optimizer.js
if (typeof window.getOptimizedImage === 'undefined') {
    window.getOptimizedImage = function(url, options = {}) {
        if (!url || url.includes('undefined') || url.includes('null')) {
            return 'https://via.placeholder.com/400/2E8B57/ffffff?text=Qoffa+Smart';
        }

        // إذا كان الرابط محلي أو CDN بالفعل
        if (url.includes('images.weserv.nl') || url.includes('assets/') || url.includes('placeholder')) {
            return url;
        }

        const {
            width = 400,
            height = 0,
            quality = 80,
            format = 'webp'
        } = options;

        let cdnUrl = `${IMAGE_CDN}?url=${encodeURIComponent(url)}`;
        cdnUrl += `&w=${width}`;
        if (height) cdnUrl += `&h=${height}`;
        cdnUrl += `&q=${quality}`;
        cdnUrl += `&output=${format}`;
        cdnUrl += `&l=9`;
        cdnUrl += `&a=smart`;

        return cdnUrl;
    };
}

function getOptimizedImage(url, options = {}) {
    return window.getOptimizedImage(url, options);
}

/**
 * Generate responsive image srcset for multiple screen sizes
 * @param {string} url - Original image URL
 * @param {array} widths - Array of widths to generate (e.g., [150, 250, 400])
 * @returns {string} srcset string for use in img tag
 */
if (typeof window.generateSrcSet === 'undefined') {
    window.generateSrcSet = function(url, widths = [150, 250, 400]) {
        if (!url || url.includes('undefined') || url.includes('null') || url.includes('placeholder')) {
            return '';
        }
        
        return widths.map(width => {
            const optimized = window.getOptimizedImage(url, { width, quality: 80 });
            return `${optimized} ${width}w`;
        }).join(', ');
    };
}

function generateSrcSet(url, widths = [150, 250, 400]) {
    return window.generateSrcSet(url, widths);
}

if (typeof window.handleImageError === 'undefined') {
    window.handleImageError = function(img) {
        const productName = img.alt || 'Qoffa Smart';
        const shortName = productName.substring(0, 20);
        img.src = `https://via.placeholder.com/400/2E8B57/ffffff?text=${encodeURIComponent(shortName)}`;
        img.classList.add('placeholder-image');
        img.onerror = null;
    };
}

function handleImageError(img) {
    return window.handleImageError(img);
}

console.log('🖼️ getOptimizedImage available:', typeof window.getOptimizedImage !== 'undefined');
console.log('🖼️ handleImageError available:', typeof window.handleImageError !== 'undefined');

// ==================== GLOBAL VARIABLES ====================
let allProducts = {
    fruits: [],
    vegetables: [],
    herbs: [],
    bundles: []
};
let cart = JSON.parse(localStorage.getItem('qoffaCart')) || [];

// ==================== HELPER FUNCTIONS ====================
function showLoader(show = true) {
    const loader = document.getElementById('loader');
    if (loader) {
        loader.classList.toggle('active', show);
    }
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    
    const existingToasts = container.querySelectorAll('.toast');
    existingToasts.forEach(toast => toast.remove());
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === 'success' ? 'fa-check-circle' : 
                 type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle';
    
    toast.innerHTML = `
        <div class="toast-icon"><i class="fas ${icon}"></i></div>
        <div class="toast-content">${message}</div>
        <button class="toast-close" onclick="this.parentElement.remove()"><i class="fas fa-times"></i></button>
    `;
    container.appendChild(toast);
    
    setTimeout(() => {
        if (toast.parentElement) toast.remove();
    }, 3000);
}

function showConfirmDialog(title, message, onConfirm, onCancel) {
    const existingOverlay = document.getElementById('confirmDialogOverlay');
    if (existingOverlay) existingOverlay.remove();

    const overlay = document.createElement('div');
    overlay.id = 'confirmDialogOverlay';
    overlay.className = 'confirm-dialog-overlay';
    overlay.innerHTML = `
        <div class="confirm-dialog-modal">
            <div class="confirm-dialog-header">
                <h3 class="confirm-dialog-title">
                    <i class="fas fa-exclamation-triangle"></i>
                    ${title}
                </h3>
            </div>
            <div class="confirm-dialog-body">
                <p class="confirm-dialog-message">${message}</p>
            </div>
            <div class="confirm-dialog-footer">
                <button class="confirm-dialog-btn confirm-dialog-cancel">
                    <i class="fas fa-times"></i> إلغاء
                </button>
                <button class="confirm-dialog-btn confirm-dialog-confirm">
                    <i class="fas fa-check"></i> تأكيد
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);

    overlay.querySelector('.confirm-dialog-cancel').addEventListener('click', () => {
        overlay.classList.add('closing');
        setTimeout(() => {
            overlay.remove();
            if (onCancel) onCancel();
        }, 300);
    });

    overlay.querySelector('.confirm-dialog-confirm').addEventListener('click', () => {
        overlay.classList.add('closing');
        setTimeout(() => {
            overlay.remove();
            if (onConfirm) onConfirm();
        }, 300);
    });

    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            overlay.classList.add('closing');
            setTimeout(() => {
                overlay.remove();
                if (onCancel) onCancel();
            }, 300);
        }
    });

    setTimeout(() => overlay.classList.add('active'), 10);
}

function formatPrice(price) {
    return parseFloat(price).toFixed(2) + ' درهم';
}

// ==================== FETCH PRODUCTS FROM BASEROW ====================
async function fetchProductsFromBaserow() {
    showLoader(true);
    try {
        console.log('🔄 جاري جلب البيانات من Baserow...');
        const response = await fetch(BASEROW_URL, {
            headers: {
                'Authorization': `Token ${BASEROW_TOKEN}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error(`فشل في جلب البيانات: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('✅ تم جلب البيانات بنجاح:', data.results.length, 'منتج');
        
        allProducts = {
            fruits: [],
            vegetables: [],
            herbs: [],
            bundles: []
        };
        
        data.results.forEach(product => {
            // استخراج الصورة الأصلية
            let originalImageUrl = null;
            if (product.product_image && product.product_image.length > 0) {
                originalImageUrl = product.product_image[0].url;
            }
            
            // تحسين الصورة للعرض
            const displayImage = originalImageUrl 
                ? getOptimizedImage(originalImageUrl, { width: 300, quality: 80 })
                : 'assets/images/default-product.png';
            
            const formattedProduct = {
                id: product.id,
                name: product.name || '',
                name_fr: product.name_fr || '',
                name_ar: product.name_ar || product.name || '',
                price: parseFloat(product.price) || 0,
                originalPrice: product.original_price ? parseFloat(product.original_price) : null,
                image: displayImage,
                imageOriginal: originalImageUrl,
                category: product.category || '',
                subcategory: product.subcategory || '',
                unit: product.unit || product.Unit || '',
                description: product.description || '',
                product_type: product.product_type || 'single',
                inStock: product.availability !== 'out_of_stock'
            };
            
            const category = product.category ? product.category.toLowerCase() : '';
            if (category === 'fruits') {
                allProducts.fruits.push(formattedProduct);
            } else if (category === 'vegetables') {
                allProducts.vegetables.push(formattedProduct);
            } else if (category === 'herbs') {
                allProducts.herbs.push(formattedProduct);
            } else if (category === 'bundles') {
                allProducts.bundles.push(formattedProduct);
            }
        });
        
        console.log('📊 تنظيم المنتجات:', {
            fruits: allProducts.fruits.length,
            vegetables: allProducts.vegetables.length,
            herbs: allProducts.herbs.length,
            bundles: allProducts.bundles.length
        });
        
        renderAllCategories();
        renderFeaturedProducts();
        renderRecommendedProducts();
        
        document.dispatchEvent(new Event('productsLoaded'));
        
    } catch (error) {
        console.error('❌ خطأ في جلب المنتجات:', error);
        showToast('حدث خطأ في تحميل المنتجات. يرجى تحديث الصفحة', 'error');
    } finally {
        showLoader(false);
    }
}

// ==================== RENDER FUNCTIONS ====================
function renderProductCard(product, index = 0, options = {}) {
    const isBundle = product.category === 'bundles';
    const discount = product.originalPrice 
        ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) 
        : 0;
    
    const productType = typeof product.product_type === 'object' 
        ? (product.product_type.value || 'all') 
        : (product.product_type || 'all');
    
    const contextWidth = options.width || 300;
    
    // استخدام الصورة المحسنة
    const displayImage = product.image || 'assets/images/default-product.png';
    
    // استراتيجية التحميل
    const loading = index < 8 ? 'eager' : 'lazy';
    
    return `
        <div class="product-card ${isBundle ? 'bundle-card' : ''}" 
             data-id="${product.id}" 
             data-category="${product.category}" 
             data-subcategory="${product.subcategory}" 
             data-type="${productType}" 
             onclick="window.location.href='product-detail.html?id=${product.id}'" 
             style="cursor: pointer;">
            ${isBundle ? '<div class="bundle-badge"><i class="fas fa-gift"></i> باقة</div>' : ''}
            ${discount > 0 ? `<div class="discount-badge">-${discount}%</div>` : ''}
            <div class="product-image">
                <img src="${displayImage}" 
                     alt="${product.name_fr || product.name}" 
                     loading="${loading}" 
                     decoding="async"
                     data-original-url="${product.imageOriginal || ''}"
                     onerror="handleImageError(this)">
            </div>
            <div class="card-content">
                <div class="brand">Qoffa Smart</div>
                <div class="product-name">
                    <div class="product-fr">
                        ${product.name_fr || product.name}
                        <span class="unit-badge">${product.unit}</span>
                    </div>
                    <div class="product-ar">${product.name_ar || product.name}</div>
                </div>
                <div class="price">
                    ${product.price.toFixed(2)} <span>درهم</span>
                    ${product.originalPrice ? `<del>${product.originalPrice.toFixed(2)}</del>` : ''}
                </div>
                <button class="add-to-cart" data-product-id="${product.id}" onclick="event.stopPropagation(); handleAddToCart(event)">
                    <i class="fas fa-shopping-cart"></i>
                    أضف إلى السلة
                </button>
            </div>
        </div>
    `;
}

function renderCategory(category, filter = 'all') {
    const container = document.getElementById(`${category}Products`);
    if (!container) return;
    
    const products = allProducts[category] || [];
    const filtered = filter === 'all' ? products : products.filter(p => p.subcategory === filter);
    
    if (filtered.length === 0) {
        container.innerHTML = `<div class="no-products" style="grid-column: 1/-1; text-align: center; padding: 50px; color: #999;">لا توجد منتجات في هذا التصنيف</div>`;
        return;
    }
    
    container.innerHTML = filtered.map((product, index) => renderProductCard(product, index)).join('');
}

function renderAllCategories() {
    renderCategory('fruits', 'all');
    renderCategory('vegetables', 'all');
    renderCategory('herbs', 'all');
    renderCategory('bundles', 'all');
}

function renderFeaturedProducts() {
    const container = document.getElementById('productsGrid');
    if (!container) return;
    
    const allProductsList = [
        ...allProducts.fruits,
        ...allProducts.vegetables,
        ...allProducts.herbs,
        ...allProducts.bundles
    ];
    
    const featured = allProductsList.slice(0, 8);
    
    if (featured.length === 0) {
        container.innerHTML = `<div class="no-products" style="grid-column: 1/-1; text-align: center; padding: 50px;">جاري تحميل المنتجات...</div>`;
        return;
    }
    
    container.innerHTML = featured.map((product, index) => 
        renderProductCard(product, index, { width: 350 })
    ).join('');
    
    if (typeof AOS !== 'undefined') {
        AOS.refresh();
    }
}

function getRecommendedProducts(limit = 6) {
    const cartProductIds = new Set(cart.map(item => item.id));
    
    const allProductsList = [
        ...allProducts.fruits,
        ...allProducts.vegetables,
        ...allProducts.herbs,
        ...allProducts.bundles
    ];
    
    const recommendedProducts = allProductsList.filter(product => !cartProductIds.has(product.id));
    const shuffled = recommendedProducts.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, limit);
}

function renderRecommendedProducts() {
    const container = document.getElementById('suggestedProductsGrid') || 
                      document.getElementById('recommendedProductsContainer');
    if (!container) return;
    
    const recommendedProducts = getRecommendedProducts(6);
    
    if (recommendedProducts.length === 0) {
        container.innerHTML = `<div class="no-products" style="grid-column: 1/-1; text-align: center; padding: 50px;">لا توجد منتجات مقترحة</div>`;
        return;
    }
    
    container.innerHTML = recommendedProducts.map((product, index) => renderProductCard(product, index)).join('');
    
    if (typeof AOS !== 'undefined') {
        AOS.refresh();
    }
}

// ==================== CART FUNCTIONS ====================
function calculateCartTotal() {
    return cart.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    document.querySelectorAll('.cart-count').forEach(el => {
        el.textContent = count;
        el.style.display = count > 0 ? 'flex' : 'none';
    });
    localStorage.setItem('qoffaCart', JSON.stringify(cart));
    updateCartSidebar();
    renderRecommendedProducts();
}

function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;
    
    let newQuantity;
    if (item.unit === 'كيلو' || item.unit === 'kg' || item.unit === 'كجم') {
        newQuantity = (item.quantity || 1) + (change * 0.5);
        newQuantity = Math.max(0.5, Math.round(newQuantity * 2) / 2);
    } else {
        newQuantity = (item.quantity || 1) + change;
        newQuantity = Math.max(1, newQuantity);
    }
    
    item.quantity = newQuantity;
    localStorage.setItem('qoffaCart', JSON.stringify(cart));
    updateCartCount();
    updateCartSidebar();
    updateCartTotalIndicator();
}

function removeFromCart(productId) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;
    
    // Show confirmation modal
    showConfirmationModal(item.id, item.name_fr || item.name);
}

// Delete product from cart (called from confirmation modal)
window.deleteProductFromCart = function(productId, productName) {
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('qoffaCart', JSON.stringify(cart));
    updateCartCount();
    updateCartSidebar();
    const cartSidebar = document.getElementById('cartSidebar');
    if (cartSidebar && !cartSidebar.classList.contains('active')) {
        cartSidebar.classList.add('active');
    }
    showToast(productName ? `✅ تم إزالة ${productName} من السلة` : 'تم إزالة المنتج من السلة', 'success');
};

function clearCart() {
    if (cart.length === 0) {
        showToast('السلة فارغة بالفعل', 'info');
        return;
    }
    
    showConfirmDialog(
        `حذف ${cart.length} منتج من السلة؟`,
        'هل أنت متأكد من حذف جميع المنتجات؟ لا يمكن التراجع عن هذا الإجراء!',
        () => {
            cart = [];
            localStorage.setItem('qoffaCart', JSON.stringify(cart));
            updateCartCount();
            updateCartSidebar();
            showToast('✅ تم حذف جميع المنتجات من السلة', 'success');
        },
        () => {
            showToast('❌ تم إلغاء الحذف', 'info');
        }
    );
}

function handleAddToCart(event) {
    event.preventDefault();
    const btn = event.target.closest('button');
    const productId = parseInt(btn.getAttribute('data-product-id'));
    
    let product = null;
    for (const category of Object.values(allProducts)) {
        product = category.find(p => p.id === productId);
        if (product) break;
    }
    
    if (!product) {
        showToast('لم يتم العثور على المنتج', 'error');
        return;
    }
    
    addToCart(product);
}

function addToCart(product) {
    const existing = cart.find(item => item.id === product.id);
    
    // تجهيز صورة محسنة للسلة
    let cartImage = product.image;
    
    // إذا كانت الصورة من Baserow، نحسنها بحجم مناسب للسلة (80px)
    if (product.imageOriginal && !product.imageOriginal.includes('assets/')) {
        cartImage = getOptimizedImage(product.imageOriginal, { 
            width: 80, 
            height: 80, 
            quality: 80 
        });
    }
    
    if (existing) {
        existing.quantity = (existing.quantity || 1) + 1;
        showToast(`تم زيادة كمية ${product.name_fr || product.name}`, 'success');
    } else {
        cart.push({ 
            id: product.id,
            name: product.name,
            name_fr: product.name_fr,
            name_ar: product.name_ar,
            price: product.price,
            quantity: 1,
            unit: product.unit || product.Unit || '',
            image: cartImage,
            imageOriginal: product.imageOriginal,
            category: product.category
        });
        showToast(`✅ تم إضافة ${product.name_fr || product.name} إلى السلة`, 'success');
    }
    
    localStorage.setItem('qoffaCart', JSON.stringify(cart));
    updateCartCount();
}

function increaseQuantity(productId) {
    updateQuantity(productId, 1);
}

function decreaseQuantity(productId) {
    updateQuantity(productId, -1);
}

function updateCartTotalIndicator() {
    const cartTotal = calculateCartTotal();
    const totalText = document.getElementById('sidebarTotalText');
    const minOrderMsg = document.getElementById('sidebarMinOrderMsg');
    const checkoutBtn = document.getElementById('cartCheckout');
    
    if (totalText) {
        totalText.textContent = `💰 المجموع الإجمالي: ${cartTotal.toFixed(2)} درهم`;
    }
    
    if (cartTotal >= 150) {
        if (totalText) totalText.style.color = '#2E8B57';
        if (minOrderMsg) minOrderMsg.style.display = 'none';
        if (checkoutBtn) {
            checkoutBtn.disabled = false;
            checkoutBtn.style.opacity = '1';
            checkoutBtn.style.cursor = 'pointer';
        }
    } else {
        if (totalText) totalText.style.color = '#dc3545';
        if (minOrderMsg) minOrderMsg.style.display = 'flex';
        if (checkoutBtn) {
            checkoutBtn.disabled = true;
            checkoutBtn.style.opacity = '0.5';
            checkoutBtn.style.cursor = 'not-allowed';
        }
    }
}

function updateCartSidebar() {
    const sidebar = document.getElementById('cartItems');
    const totalEl = document.getElementById('cartTotalPrice');
    
    if (!sidebar) return;
    
    if (cart.length === 0) {
        sidebar.innerHTML = `
            <div class="cart-empty">
                <i class="fas fa-shopping-cart fa-3x"></i>
                <p>السلة فارغة</p>
                <a href="products.html" class="btn btn-primary">تصفح المنتجات</a>
            </div>
        `;
        if (totalEl) totalEl.textContent = '0.00 درهم';
        updateCartTotalIndicator();
        return;
    }
    
    let html = '';
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * (item.quantity || 1);
        total += itemTotal;
        
        let quantityDisplay;
        if (item.unit === 'كيلو' || item.unit === 'kg' || item.unit === 'كجم') {
            quantityDisplay = item.quantity.toFixed(1) + ' كيلو';
        } else {
            quantityDisplay = item.quantity + ' ' + (item.unit || 'وحدة');
        }
        
        // استخدام الصورة المحسنة للسلة
        const itemImage = item.image || 'assets/images/default-product.png';
        
        html += `
            <div class="cart-item" data-id="${item.id}" style="position: relative;">
                <button class="cart-item-remove" onclick="removeFromCart(${item.id})" title="حذف المنتج">
                    <i class="fas fa-trash"></i>
                </button>
                <img src="${itemImage}" 
                     alt="${item.name_fr || item.name}" 
                     class="cart-item-img" 
                     loading="lazy" 
                     decoding="async" 
                     onerror="this.src='https://via.placeholder.com/80/2E8B57/ffffff?text=${encodeURIComponent((item.name_fr || item.name).substring(0, 10))}'">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name_fr || item.name}</div>
                    <div class="cart-item-price">${formatPrice(item.price)}</div>
                    <div class="cart-item-quantity">
                        <button class="qty-btn-sm" onclick="decreaseQuantity(${item.id})">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="quantity-display">${quantityDisplay}</span>
                        <button class="qty-btn-sm" onclick="increaseQuantity(${item.id})">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
    
    sidebar.innerHTML = html;
    if (totalEl) totalEl.textContent = formatPrice(total);
    updateCartTotalIndicator();
}

function toggleCart() {
    const sidebar = document.getElementById('cartSidebar');
    if (sidebar) {
        sidebar.classList.toggle('active');
    }
}

function toggleMobileMenu() {
    const navMenu = document.getElementById('navMenu');
    if (navMenu) {
        navMenu.classList.toggle('active');
    }
}

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 تهيئة التطبيق...');
    
    fetchProductsFromBaserow();
    updateCartCount();
    updateCartTotalIndicator();
    
    // Header scroll effect
    const header = document.getElementById('mainHeader');
    window.addEventListener('scroll', function() {
        if (header) {
            header.classList.toggle('scrolled', window.scrollY > 50);
        }
        
        const backToTop = document.getElementById('backToTop');
        if (backToTop) {
            backToTop.classList.toggle('visible', window.scrollY > 300);
        }
    });
    
    // Back to top
    document.getElementById('backToTop')?.addEventListener('click', function(e) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    
    // Mobile menu
    document.getElementById('mobileMenuBtn')?.addEventListener('click', toggleMobileMenu);
    
    // Cart
    document.getElementById('cartBtn')?.addEventListener('click', toggleCart);
    document.getElementById('cartClose')?.addEventListener('click', toggleCart);
    
    // Checkout
    document.getElementById('cartCheckout')?.addEventListener('click', function() {
        if (cart.length === 0) {
            showToast('السلة فارغة! أضف منتجات قبل إتمام الطلب', 'error');
            return;
        }
        if (calculateCartTotal() < 150) {
            showToast('الحد الأدنى للطلب هو 150 درهم', 'error');
            return;
        }
        window.location.href = 'order.html';
    });
    
    // Close on Escape
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            document.getElementById('navMenu')?.classList.remove('active');
            document.getElementById('cartSidebar')?.classList.remove('active');
        }
    });
    
    // Filters
    document.querySelectorAll('.products-filter').forEach(filterContainer => {
        filterContainer.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const parent = this.closest('.products-filter');
                parent.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                
                const category = parent.id.replace('Filter', '');
                const filter = this.dataset.filter;
                renderCategory(category, filter);
                
                const categorySection = document.getElementById(category);
                if (categorySection) {
                    categorySection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });
    });
    
    // Quick links
    document.querySelectorAll('.quick-link').forEach(link => {
        link.addEventListener('click', function(e) {
            document.querySelectorAll('.quick-link').forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    // AOS
    if (typeof AOS !== 'undefined') {
        AOS.init({ duration: 800, once: true });
    }
    
    console.log('✅ التطبيق جاهز!');
});

// ==================== EXPOSE GLOBALLY ====================
window.getOptimizedImage = getOptimizedImage;
window.handleImageError = handleImageError;
window.showConfirmDialog = showConfirmDialog;
window.renderFeaturedProducts = renderFeaturedProducts;
window.renderRecommendedProducts = renderRecommendedProducts;
window.getRecommendedProducts = getRecommendedProducts;
window.increaseQuantity = increaseQuantity;
window.decreaseQuantity = decreaseQuantity;
window.removeFromCart = removeFromCart;
window.clearCart = clearCart;
window.handleAddToCart = handleAddToCart;
window.addToCart = addToCart;
window.toggleCart = toggleCart;
window.formatPrice = formatPrice;
window.calculateCartTotal = calculateCartTotal;