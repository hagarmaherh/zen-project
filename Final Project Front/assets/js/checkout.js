document.addEventListener('DOMContentLoaded', () => {
    const CART_KEY = 'zen_cart';

    // 1. تحديث كود الدولة بناءً على الاختيار
    const countrySelect = document.getElementById('country-select');
    const countryCodeInput = document.getElementById('country-code');
    if (countrySelect) {
        countrySelect.addEventListener('change', (e) => {
            const selectedOption = e.target.options[e.target.selectedIndex];
            const code = selectedOption.getAttribute('data-code');
            countryCodeInput.value = code ? code : "+";
        });
    }

    // 2. تبديل حقول الدفع (فيزا، محفظة، إنستاباي)
    const paySelect = document.getElementById('paymentMethod');
    if (paySelect) {
        paySelect.addEventListener('change', (e) => {
            const val = e.target.value;
            document.querySelectorAll('.payment-fields').forEach(f => f.style.display = 'none');
            const target = document.getElementById(`fields-${val}`);
            if(target) target.style.display = 'block';
        });
    }

    // 3. منع كتابة الحروف في خانات الأرقام (موبايل، كارت، إلخ)
    document.addEventListener('input', (e) => {
        const input = e.target;
        const isNumberField = input.placeholder?.includes("Number") || 
                             input.placeholder?.includes("Phone") || 
                             input.type === "tel" || 
                             input.id === "phone-input";
        
        if (isNumberField) {
            input.value = input.value.replace(/[^0-9]/g, ''); 
        }
    });

    // 4. تحديث ملخص الطلب وحساب الإجمالي
    function updateTotals() {
        const cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
        const container = document.getElementById('summary-target');
        if (!container) return;

        if (cart.length === 0) {
            container.innerHTML = "<p style='text-align:center; padding:20px;'>Your cart is empty</p>";
            return;
        }

        const subtotal = cart.reduce((sum, item) => sum + (parseFloat(item.price) * item.qty), 0);
        const activeShipping = document.querySelector('.shipping-option--active');
        const shippingFee = activeShipping ? parseInt(activeShipping.dataset.fee) : 0;
        const total = subtotal + shippingFee;

        container.innerHTML = `
            <h2 class="checkout__title">Order Summary</h2>
            <div class="summary-items-list">
                ${cart.map(item => `
                    <div class="summary-item">
                        <img src="${item.image}" alt="${item.name}">
                        <div><p>${item.name}</p><span>$${item.price} x ${item.qty}</span></div>
                    </div>
                `).join('')}
            </div>
            <div class="summary-total">
                <div><span>Subtotal</span><span>$${subtotal.toFixed(2)}</span></div>
                <div><span>Shipping</span><span>$${shippingFee.toFixed(2)}</span></div>
                <div class="total"><span>Total</span><span>$${total.toFixed(2)}</span></div>
            </div>
            <button id="confirmBtn" class="checkout-btn" style="width:100%; height:50px; background:var(--clr-primary); color:white; border:none; border-radius:4px; cursor:pointer; margin-top:20px; font-weight:600;">
                Confirm Order
            </button>
        `;
        document.getElementById('confirmBtn').addEventListener('click', handleConfirmation);
    }
    
    // 
    function syncHeaderCart() {
        
        const checkHeaderInterval = setInterval(() => {
            const cartSpan = document.querySelector('.site-header__cart-btn span');
            
            if (cartSpan) {
                const cart = JSON.parse(localStorage.getItem('zen_cart') || '[]');
                const totalQty = cart.reduce((sum, item) => sum + (item.qty || 1), 0);
                cartSpan.textContent = `Cart (${totalQty})`;
                
                
                clearInterval(checkHeaderInterval);
            }
        }, 100);

        
        setTimeout(() => clearInterval(checkHeaderInterval), 5000);
    }

    syncHeaderCart();


    // 5. دالة التحقق من القيود عند الضغط على Confirm
    function handleConfirmation() {
        const inputs = document.querySelectorAll('.checkout__form .input');
        let isFormValid = true;

        document.querySelectorAll('.error-message').forEach(el => el.remove());

        inputs.forEach(input => {
            if (input.offsetParent === null) return; // تجاهل الحقول المخفية

            const value = input.value.trim();
            let errorText = "";

            if (input.hasAttribute('required') && value === "") {
                errorText = "This field is required";
            } 
            else if (input.type === "email" && value !== "") {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(value)) errorText = "Invalid email format";
            }
            else if (input.placeholder?.includes("Phone") || input.id === "phone-input") {
                const phoneRegex = /^1[0125][0-9]{8}$/;
                if (!phoneRegex.test(value)) errorText = "Must be 11 digits starting with 01";
            }
            else if (input.placeholder?.includes("Card Number")) {
                if (value.length !== 16) errorText = "Must be 16 digits";
            }
            else if (input.placeholder?.includes("Instapay")) {
                if (!value.includes('@')) errorText = "Must contain @";
            }

            if (errorText !== "") {
                isFormValid = false;
                showFieldError(input, errorText);
            }
        });

        if (!isFormValid) return;

        const cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
        if (cart.length === 0) return;

        localStorage.removeItem(CART_KEY);
        window.location.href = 'thank-you.html';
    }

    function showFieldError(input, msg) {
        input.style.borderColor = "#ff4d4d";
        input.style.backgroundColor = "#fff9f9";
        const err = document.createElement('span');
        err.className = 'error-message';
        err.innerText = msg;
        err.style.cssText = "color: #ff4d4d; font-size: 11px; display: block; margin-top: 4px;";
        input.parentNode.insertBefore(err, input.nextSibling);
    }

    // 6. مراقب الكتابة: إزالة الإطار الأحمر والرسالة فور البدء في الكتابة
    document.addEventListener('input', (e) => {
        const input = e.target;
        if (input.classList.contains('input')) {
            // إعادة الشكل الطبيعي
            input.style.borderColor = "var(--clr-border)";
            input.style.backgroundColor = "white";
            
            // إزالة رسالة الخطأ إذا وجدت تحت الحقل مباشرة
            const nextEl = input.nextSibling;
            if (nextEl && nextEl.className === 'error-message') {
                nextEl.remove();
            }
        }
    });
    

    // 7. خيارات الشحن
    const shippingOpts = document.querySelectorAll('.shipping-option');
    shippingOpts.forEach(opt => {
        opt.addEventListener('click', () => {
            shippingOpts.forEach(o => o.classList.remove('shipping-option--active'));
            opt.classList.add('shipping-option--active');
            updateTotals();
        });
    });

    updateTotals();
});