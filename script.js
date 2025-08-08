// Bundle Builder JavaScript
class BundleBuilder {
    constructor() {
        // Initialize bundle state
        this.selectedProducts = [];
        this.minItemsForDiscount = 3;
        this.discountPercentage = 30;
        
        // DOM elements
        this.addToBundleButtons = document.querySelectorAll('.add-to-bundle-btn');
        this.selectedProductsContainer = document.getElementById('selected-products');
        this.progressFill = document.getElementById('progress-fill');
        this.discountAmount = document.getElementById('discount-amount');
        this.subtotal = document.getElementById('subtotal');
        this.bundleCta = document.getElementById('bundle-cta');
        this.ctaText = document.getElementById('cta-text');
        
        // Bind events
        this.bindEvents();
        
        // Initial render
        this.updateUI();
    }
    
    /**
     * Bind event listeners to DOM elements
     */
    bindEvents() {
        // Add to bundle button clicks
        this.addToBundleButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const productData = JSON.parse(e.currentTarget.getAttribute('data-product'));
                this.toggleProduct(productData, e.currentTarget);
            });
        });
        
        // Bundle CTA click
        this.bundleCta.addEventListener('click', () => {
            this.proceedWithBundle();
        });
    }
    
    /**
     * Toggle product in/out of bundle
     */
    toggleProduct(product, buttonElement) {
        const productIndex = this.selectedProducts.findIndex(p => p.id === product.id);
        
        if (productIndex === -1) {
            // Add product to bundle
            this.selectedProducts.push({ ...product, quantity: 1 });
            buttonElement.classList.add('added');
            
            // Animation effect
            buttonElement.style.transform = 'scale(0.95)';
            setTimeout(() => {
                buttonElement.style.transform = 'scale(1)';
            }, 150);
        } else {
            // Remove product from bundle
            this.selectedProducts.splice(productIndex, 1);
            buttonElement.classList.remove('added');
        }
        
        this.updateUI();
    }
    
    /**
     * Update quantity of a selected product
     */
    updateQuantity(productId, newQuantity) {
        if (newQuantity <= 0) {
            this.removeProduct(productId);
            return;
        }
        
        const product = this.selectedProducts.find(p => p.id === productId);
        if (product) {
            product.quantity = Math.max(1, Math.min(10, newQuantity)); // Min 1, Max 10
            this.updateUI();
        }
    }
    
    /**
     * Remove product from bundle
     */
    removeProduct(productId) {
        this.selectedProducts = this.selectedProducts.filter(p => p.id !== productId);
        
        // Update button state
        const button = document.querySelector(`[data-product-id="${productId}"] .add-to-bundle-btn`);
        if (button) {
            button.classList.remove('added');
        }
        
        this.updateUI();
    }
    
    /**
     * Calculate bundle totals
     */
    calculateTotals() {
        const originalTotal = this.selectedProducts.reduce((sum, product) => {
            return sum + (product.price * product.quantity);
        }, 0);
        
        const totalItems = this.selectedProducts.length;

        
        const qualifiesForDiscount = totalItems >= this.minItemsForDiscount;
        const discountAmount =  originalTotal * this.discountPercentage / 100;
        const finalTotal = originalTotal - discountAmount;
        
        return {
            originalTotal,
            discountAmount,
            finalTotal,
            totalItems,
            qualifiesForDiscount
        };
    }
    
    /**
     * Update progress bar
     */
    updateProgressBar() {
        const totals = this.calculateTotals();
        const progress = Math.min((totals.totalItems / this.minItemsForDiscount) * 100, 100);
        this.progressFill.style.width = `${progress}%`;
    }
    
    /**
     * Render selected products list
     */
    renderSelectedProducts() {
        if (this.selectedProducts.length === 0) {
            this.selectedProductsContainer.innerHTML = `
                <div style="text-align: center; padding: 40px 20px; color: #999;">
                    <p>No products selected yet</p>
                    <p style="font-size: 0.9rem; margin-top: 8px;">Choose at least 3 products to unlock your discount!</p>
                </div>
            `;
            return;
        }
        
        const productsHTML = this.selectedProducts.map(product => `
            <div class="selected-product-item" data-product-id="${product.id}">
                <div class="selected-product-image">
                    <img src="${product.image}" alt="${product.title}" />
                </div>
                <div class="selected-product-info">
                    <div class="selected-product-title">${product.title}</div>
                    <div class="selected-product-price">$${product.price.toFixed(2)}</div>
                </div>
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="bundleBuilder.updateQuantity(${product.id}, ${product.quantity - 1})">−</button>
                    <input type="number" class="quantity-input" value="${product.quantity}" min="1" max="10" 
                           onchange="bundleBuilder.updateQuantity(${product.id}, parseInt(this.value))">
                    <button class="quantity-btn" onclick="bundleBuilder.updateQuantity(${product.id}, ${product.quantity + 1})">+</button>
                    <span class="remove-btn" onclick="bundleBuilder.removeProduct(${product.id})" title="Remove item">🗑</span>
                </div>
            </div>
        `).join('');
        
        this.selectedProductsContainer.innerHTML = productsHTML;
    }
    
    /**
     * Update bundle summary
     */
    updateSummary() {
        const totals = this.calculateTotals();
        
        this.discountAmount.textContent = `- $${totals.discountAmount.toFixed(2)} (${this.discountPercentage}%)`
            
        this.subtotal.textContent = `$${totals.finalTotal.toFixed(2)}`;
    }
    
    /**
     * Update CTA button
     */
    updateCTA() {
        // const totals = this.calculateTotals();
        const canProceed = this.selectedProducts.length >= this.minItemsForDiscount;
        
        this.bundleCta.disabled = !canProceed;
        
        if (canProceed) {
            this.ctaText.textContent = `Add ${this.selectedProducts.length} Items to Cart`;
        } else {
            const remaining = this.minItemsForDiscount - this.selectedProducts.length;
            this.ctaText.textContent = remaining === this.minItemsForDiscount 
                ? 'Add 3 Items to Proceed'
                : `Add ${remaining} Item${remaining > 1 ? 's' : ''} to Proceed`;
            this.addToBundleButtons.forEach(btn => {
                if (!btn.classList.contains('added')) {
                    btn.disabled = false;
                }
            });

        const ctaArrow = document.querySelector('#bundle-cta .cta-arrow');
        ctaArrow.src = 'assets/icons/CaretRight.svg';
        ctaArrow.alt = 'Enable State Icon';
        }
    }
    
    /**
     * Update entire UI
     */
    updateUI() {
        this.updateProgressBar();
        this.renderSelectedProducts();
        this.updateSummary();
        this.updateCTA();
    }
    
    /**
     * Handle bundle proceed action
     */
    proceedWithBundle() {
        if (this.selectedProducts.length < this.minItemsForDiscount) {
            alert('Please add at least 3 products to your bundle!');
            return;
        }
        
        const totals = this.calculateTotals();
        
        // Log bundle details (in real app, this would add to cart)
        console.log('🛒 Bundle Details:', {
            products: this.selectedProducts,
            totals: totals,
            savings: `$${totals.discountAmount.toFixed(2)} (${this.discountPercentage}%)`
        });
        
        // Show success message
        const originalText = this.ctaText.textContent;
        this.ctaText.textContent = 'Added to Cart';
        // this.bundleCta.disabled = true;
        
        this.addToBundleButtons.forEach(btn => {
            if (!btn.classList.contains('added')) {
                btn.disabled = true;
            }
        });

        const ctaArrow = document.querySelector('#bundle-cta .cta-arrow');
        ctaArrow.src = 'assets/icons/Check.svg';
        ctaArrow.alt = 'Disabled State Icon';
    }
    

}

// Initialize the bundle builder when DOM is loaded
let bundleBuilder;

document.addEventListener('DOMContentLoaded', function() {
    bundleBuilder = new BundleBuilder();
    
    // Add some nice loading animation
    const productCards = document.querySelectorAll('.product-card');
    productCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });
});

// Utility function for currency formatting
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Add smooth scroll behavior for mobile
if (window.innerWidth <= 768) {
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('add-to-bundle-btn') || e.target.closest('.add-to-bundle-btn')) {
            setTimeout(() => {
                document.querySelector('.bundle-sidebar').scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'start' 
                });
            }, 300);
        }
    });
}