import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore, collection, getDocs } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { getAuth, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDpsVSbqPUwXMgh4wPlsd6X5P8HmO6pvWc",
  authDomain: "kpfloweronline.firebaseapp.com",
  projectId: "kpfloweronline",
  storageBucket: "kpfloweronline.firebasestorage.app",
  messagingSenderId: "913696067846",
  appId: "1:913696067846:web:75423fbf4d3e5fa8328e87",
  measurementId: "G-BSM3BVWLP0"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// 🔑 Shop WhatsApp Business Number
const SHOP_WHATSAPP_NUMBER = "917092142022"; 

let all = [];
let cart = [];

window.addEventListener('DOMContentLoaded', () => {
    fetchLive();
});

// Fetch live from Firebase Firestore
async function fetchLive() {
    const grid = document.getElementById('product-grid');
    if (!grid) return;
    grid.innerHTML = '<div style="grid-column: 1/-1; text-align:center; padding: 2.5rem; color: #6b7280; font-weight:500;"><i class="fa-solid fa-spinner fa-spin"></i> Loading today’s available stock...</div>';
    
    try {
        // 🔥 FIX 1: Put your Firestore collection name here (e.g., 'products' or 'items')
        const querySnapshot = await getDocs(collection(db, 'products'));
        all = [];
        querySnapshot.forEach((doc) => {
            all.push({ id: doc.id, ...doc.data() });
        });
        display(all);
    } catch (error) {
        console.error("Error fetching live stock:", error);
        grid.innerHTML = '<div style="grid-column: 1/-1; text-align:center; padding: 2rem; color: #ef4444;">Failed to load stock. Check database connection.</div>';
    }
}

// 🔥 FIX 2: Added 'productsList' parameter so display function receives the data properly
function display(productsList) {
    const grid = document.getElementById('product-grid');
    if (!grid) return;
    grid.innerHTML = '';

    const listToDisplay = productsList || all;

    if (listToDisplay.length === 0) {
        grid.innerHTML = '<div style="grid-column: 1/-1; text-align:center; padding: 2rem; color: #6b7280;">No products available at the moment.</div>';
        return;
    }

    listToDisplay.forEach(prod => {
        const isPreBook = prod.category === 'Wedding Garlands';
        grid.innerHTML += `
            <div class="product-card" onclick="openProductDetail('${prod.name}', '${prod.price}', '${prod.image}', '${prod.category}', '${prod.stock || 10}', '${prod.id}')" style="cursor: pointer; background: #fff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); overflow: hidden;">
                <img src="${prod.image || 'images/logo.png'}" alt="${prod.name}" style="width: 100%; height: 180px; object-fit: cover;">
                <div style="padding: 12px;">
                    <span style="font-size: 0.7rem; color: #15803d; font-weight: 700; text-transform: uppercase;">${prod.category}</span>
                    <h3 style="font-size: 1rem; color: #111827; margin: 4px 0; font-weight: 700;">${prod.name}</h3>
                    <p style="font-size: 0.95rem; color: #16a34a; font-weight: 800; margin: 0 0 8px 0;">₹${prod.price}</p>
                    <div style="font-size: 0.75rem; font-weight: 600; margin-bottom: 8px; color: ${prod.stock > 0 ? '#16a34a' : '#dc2626'};">
                        ${isPreBook ? '🟡 Pre-Booking Only' : (prod.stock > 0 ? `🟢 Available: ${prod.stock}` : '🔴 Out of Stock')}
                    </div>
                    <button onclick="event.stopPropagation(); addToCart('${prod.id}')" style="width: 100%; padding: 7px; background: #15803d; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: pointer; font-size: 0.85rem;">Add to Cart</button>
                </div>
            </div>
        `;
    });
}



// Search filter
window.filter = () => {
    const searchInput = document.getElementById('search-input');
    if (!searchInput) return;
    const query = searchInput.value.toLowerCase();
    const filtered = all.filter(p => p.name.toLowerCase().includes(query) || p.category.toLowerCase().includes(query));
    display(filtered);
};

// Cart Management
window.addToCart = (productId) => {
    const product = all.find(p => p.id === productId);
    if (!product) return;
    const existing = cart.find(item => item.id === productId);

    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ ...product, qty: 1 });
    }
    updateCartUI();
    showToast(`${product.name} added to cart!`);
};


function updateCartUI() {
    const badge = document.getElementById('cart-badge');
    const container = document.getElementById('cart-items');
    const totalEl = document.getElementById('cart-total');
    if (!container || !totalEl) return;

    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    if (badge) {
        if (totalCount > 0) {
            badge.style.display = 'block';
            badge.innerText = totalCount;
        } else {
            badge.style.display = 'none';
        }
    }

    container.innerHTML = '';
    if (cart.length === 0) {
        container.innerHTML = '<p style="text-align:center; color:#6b7280; padding:2rem;">Your cart is empty.</p>';
    } else {
        cart.forEach(item => {
            container.innerHTML += `
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem; border-bottom:1px solid #f1f5f9; padding-bottom:0.5rem; gap:10px;">
                    <img src="${item.image}" style="width:45px; height:45px; object-fit:cover; border-radius:6px;" alt="${item.name}">
                    <div style="flex-grow:1;">
                        <h5 style="font-size:0.9rem; font-weight:700; margin:0;">${item.name}</h5>
                        <p style="font-size:0.8rem; color:#6b7280; margin:0;">₹${item.price} × ${item.qty}</p>
                    </div>
                    <div style="display:flex; gap:6px; align-items:center;">
                        <button onclick="window.changeQty('${item.id}', -1)" style="background:#f1f5f9; border:none; width:24px; height:24px; border-radius:4px; cursor:pointer;">-</button>
                        <span style="font-size:0.85rem; font-weight:bold;">${item.qty}</span>
                        <button onclick="window.changeQty('${item.id}', 1)" style="background:#f1f5f9; border:none; width:24px; height:24px; border-radius:4px; cursor:pointer;">+</button>
                    </div>
                </div>
            `;
        });
    }
    totalEl.innerText = `₹${totalPrice}`;
    validateCheckoutForm();
}

window.changeQty = (id, delta) => {
    const item = cart.find(i => i.id === id);
    if (item) {
        item.qty += delta;
        if (item.qty <= 0) {
            cart = cart.filter(i => i.id !== id);
        }
    }
    updateCartUI();
};

window.toggleCartModal = () => {
    const modal = document.getElementById('cart-modal');
    if (modal) {
        modal.classList.toggle('active');
        if (modal.classList.contains('active')) {
            validateCheckoutForm();
        }
    }
};

// Toggle Delivery Address visibility based on Delivery Type selection
window.toggleDeliveryAddress = () => {
    const deliveryType = document.getElementById('chk-delivery-type').value;
    const addressContainer = document.getElementById('address-container');
    const addressInput = document.getElementById('chk-address');

    if (deliveryType === 'Shop Pickup') {
        addressContainer.style.display = 'none';
        addressInput.removeAttribute('required');
        addressInput.value = ''; // clear text if switched
    } else {
        addressContainer.style.display = 'block';
        addressInput.setAttribute('required', 'true');
    }
    validateCheckoutForm();
};

// Form Validation to enable/disable Place Order button
window.validateCheckoutForm = () => {
    const name = document.getElementById('chk-name')?.value.trim() || '';
    const phone = document.getElementById('chk-phone')?.value.trim() || '';
    const deliveryType = document.getElementById('chk-delivery-type')?.value || 'Door Delivery';
    const address = document.getElementById('chk-address')?.value.trim() || '';
    const placeOrderBtn = document.getElementById('place-order-btn');

    if (!placeOrderBtn) return;

    const isPhoneValid = /^\d{10}$/.test(phone);
    let isFormValid = name.length > 0 && isPhoneValid && cart.length > 0;

    if (deliveryType === 'Door Delivery') {
        isFormValid = isFormValid && address.length > 0;
    }

    if (isFormValid) {
        placeOrderBtn.disabled = false;
        placeOrderBtn.style.background = '#25D366';
        placeOrderBtn.style.cursor = 'pointer';
    } else {
        placeOrderBtn.disabled = true;
        placeOrderBtn.style.background = '#9ca3af';
        placeOrderBtn.style.cursor = 'not-allowed';
    }
};

// Checkout Flow -> Direct WhatsApp Business Integration
window.checkoutWithWhatsApp = () => {
    const name = document.getElementById('chk-name').value.trim();
    const phone = document.getElementById('chk-phone').value.trim();
    const deliveryType = document.getElementById('chk-delivery-type').value;
    const address = document.getElementById('chk-address')?.value.trim() || '';
    const notes = document.getElementById('chk-notes')?.value.trim() || 'None';

    if (cart.length === 0) {
        alert('Your cart is empty.');
        return;
    }

    // Get current date and time cleanly
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

    // Format  list with image thumbnails reference & totals
    let Text = "";
    let grandTotal = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.qty;
        grandTotal += itemTotal;
        Text += `🖼️ ${item.image}\n• ${item.name} ×${item.qty} - ₹${itemTotal}\n`;
    });

    // Build Exact WhatsApp Message Format requested
    let message = 
`KP Flower Shop - New Order

Date: ${dateStr}
Time: ${timeStr}

 Customer Name:
${name}

📞 Phone:
${phone}

 Delivery Type:
${deliveryType === 'Door Delivery' ? ' Door Delivery' : ' Shop Pickup'}`;

    if (deliveryType === 'Door Delivery') {
        message += `\n\n Address:\n${address}`;
    }

    message += `\n\n️ :\n${Text.trim()}

 Total: ₹${grandTotal}

 Notes:
${notes}`;

    // Encode message and open WhatsApp URL
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${SHOP_WHATSAPP_NUMBER}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');

    // Show Success Screen inside modal/cart drawer
    showSuccessScreen(name);
    
    // Clear cart data
    cart = [];
    updateCartUI();
};

function showSuccessScreen(customerName) {
    const container = document.getElementById('cart-items');
    const footer = document.querySelector('.cart-footer');
    
    if (container) {
        container.innerHTML = `
            <div style="text-align:center; padding: 2.5rem 1rem;">
                <div style="font-size: 3rem; color: #16a34a; margin-bottom: 1rem;"><i class="fa-solid fa-circle-check"></i></div>
                <h3 style="color: #111827; margin-bottom: 0.5rem;">Thank you for your order, ${customerName}!</h3>
                <p style="color: #4b5563; font-size: 0.9rem; line-height: 1.5; margin-bottom: 1.5rem;">
                    Your order request has been sent to KP Flower Shop via WhatsApp.<br>Our team will contact you shortly to confirm your order.
                </p>
                <div style="background: #f3f4f6; padding: 0.75rem; border-radius: 8px; font-weight: 600; font-size: 0.9rem; color: #1f2937;">
                    📞 Contact: +91 ${SHOP_WHATSAPP_NUMBER.slice(2)}
                </div>
                <button onclick="toggleCartModal()" class="btn-primary" style="margin-top: 1.5rem; width:100%;">Continue Shopping</button>
            </div>
        `;
    }
    if (footer) {
        footer.style.display = 'none'; // Hide checkout inputs once order is placed
    }
}

window.openAuthModal = () => {
    const modal = document.getElementById('auth-modal');
    if (modal) modal.classList.add('active');
};

window.closeAuthModal = () => {
    const modal = document.getElementById('auth-modal');
    if (modal) modal.classList.remove('active');
};

window.filterByCategory = (category, evt) => {
    document.querySelectorAll('.cat-pill').forEach(p => p.classList.remove('active'));
    
    if (evt && evt.currentTarget) {
        evt.currentTarget.classList.add('active');
    }

    if (category === 'All') {
        display(all);
    } else {
        const filtered = all.filter(p => p.category === category);
        display(filtered);
    }
};

window.handleStaffLogin = async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const pass = document.getElementById('login-password').value;

    try {
        await signInWithEmailAndPassword(auth, email, pass);
        window.location.href = 'admin.html';
    } catch (error) {
        alert('Login failed: Invalid email or password.');
    }
};

function showToast(message) {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.style.cssText = 'position:fixed; bottom:80px; left:50%; transform:translateX(-50%); z-index:3000;';
        document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.style.cssText = 'background:#1f2937; color:white; padding:8px 16px; border-radius:20px; font-size:0.85rem; font-weight:600; box-shadow:0 4px 12px rgba(0,0,0,0.15); margin-top:6px;';
    toast.innerText = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
}


// Open/Close Custom Wedding Garland Modal
window.openGarlandModal = () => {
    const modal = document.getElementById('garland-modal');
    if (modal) modal.style.display = 'flex';
};

window.closeGarlandModal = () => {
    const modal = document.getElementById('garland-modal');
    if (modal) modal.style.display = 'none';
};

window.toggleGarlandAddress = () => {
    const deliveryType = document.getElementById('g-delivery-type').value;
    const addressBox = document.getElementById('g-address-box');
    const addressInput = document.getElementById('g-address');

    if (deliveryType === 'Shop Pickup') {
        addressBox.style.display = 'none';
        addressInput.removeAttribute('required');
    } else {
        addressBox.style.display = 'block';
        addressInput.setAttribute('required', 'true');
    }
};
// Submit Custom Wedding Garland Order with Image Upload to WhatsApp
window.submitGarlandOrder = async (e) => {
    e.preventDefault();

    const name = document.getElementById('g-name').value.trim();
    const phone = document.getElementById('g-phone').value.trim();
    const type = document.getElementById('g-type').value.trim();
    const date = document.getElementById('g-date').value.trim();
    const time = document.getElementById('g-time').value.trim();
    const deliveryType = document.getElementById('g-delivery-type').value;
    const address = document.getElementById('g-address').value.trim();
    const photoFile = document.getElementById('g-photo-file').files[0];
    const custom = document.getElementById('g-custom').value.trim() || 'None';
    const notes = document.getElementById('g-notes').value.trim() || 'None';

    if (!/^\d{10}$/.test(phone)) {
        alert('Please enter a valid 10-digit phone number.');
        return;
    }

    const submitBtn = document.getElementById('g-submit-btn');
    let photoUrl = 'None provided';

    try {
        if (photoFile) {
            submitBtn.disabled = true;
            submitBtn.innerText = 'Uploading Photo...';

            const formData = new FormData();
            formData.append('file', photoFile);
            formData.append('upload_preset', 'Kp_flowers'); // Your preset

            const cloudinaryRes = await fetch('https://api.cloudinary.com/v1_1/ephubhks/image/upload', {
                method: 'POST',
                body: formData
            });

            if (cloudinaryRes.ok) {
                const cloudinaryData = await cloudinaryRes.json();
                photoUrl = cloudinaryData.secure_url;
            } else {
                console.warn("Cloudinary upload failed, proceeding without photo link.");
            }
        }
    } catch (err) {
        console.error("Error uploading reference photo:", err);
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fa-brands fa-whatsapp"></i> Send Booking via WhatsApp';
    }

    // Exact WhatsApp Template Format requested
    let message = 
` KP Flower Shop - Wedding Garland Booking

Customer Name:
${name}

Phone Number:
${phone}

Garland Type:
${type}

Wedding Date:
${date}

Required Time:
${time}

Delivery Type:
${deliveryType === 'Door Delivery' ? ' Door Delivery' : 'Shop Pickup'}`;

    if (deliveryType === 'Door Delivery') {
        message += `\n\nDelivery Address:\n${address}`;
    }

    message += `\n\nReference Garland Photos:
${photoUrl}

Custom Design Requirements:
${custom}

Additional Notes:
${notes}

Please confirm availability and price.
Thank you.`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${SHOP_WHATSAPP_NUMBER}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
    closeGarlandModal();
    document.getElementById('garland-form').reset();
};




