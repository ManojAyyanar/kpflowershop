import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, doc, updateDoc, deleteDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { getAuth, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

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

// 🔑 CLOUDINARY CONFIGURATION
const CLOUDINARY_CLOUD_NAME = "ephubhks"; 
const CLOUDINARY_UPLOAD_PRESET = "Kp_flowers"; 

// Protect Route & Check Role safely
onAuthStateChanged(auth, async (user) => {
    if (user) {
        const adminBody = document.getElementById('admin-body');
        if (adminBody) adminBody.style.display = 'block';
        loadAdminProducts(); // Only load products now!
    } else {
        window.location.href = 'index.html';
    }
});

const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
        try {
            await signOut(auth);
            window.location.href = 'index.html';
        } catch (error) {
            console.error("Logout error:", error);
            alert("Failed to log out safely.");
        }
    });
}

const productForm = document.getElementById('product-form');
const saveBtn = document.getElementById('save-btn');

if (productForm) {
    productForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const editId = document.getElementById('edit-product-id').value;
        const name = document.getElementById('prod-name').value.trim();
        const price = Number(document.getElementById('prod-price').value);
        const category = document.getElementById('prod-category').value;
        const stock = Number(document.getElementById('prod-stock').value);
        const imageFile = document.getElementById('prod-image').files[0];

        let imageUrl = document.getElementById('edit-product-id').dataset.imageUrl || '';

        if (imageFile) {
            const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
            if (!validTypes.includes(imageFile.type)) {
                alert('Invalid file format. Only JPG, PNG, and WEBP formats are allowed.');
                return;
            }
            if (imageFile.size > 5 * 1024 * 1024) {
                alert('File size exceeds 5MB limit.');
                return;
            }
        } else if (!editId) {
            alert('Please upload a product image for new products.');
            return;
        }

        saveBtn.disabled = true;
        saveBtn.innerText = 'Uploading Image...';

        try {
            if (imageFile) {
                const formData = new FormData();
                formData.append('file', imageFile);
                formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);

                const cloudinaryRes = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, {
                    method: 'POST',
                    body: formData
                });

                if (!cloudinaryRes.ok) {
                    const errorDetails = await cloudinaryRes.text();
                    throw new Error(`Cloudinary upload failed: ${errorDetails}`);
                }

                const cloudinaryData = await cloudinaryRes.json();
                imageUrl = cloudinaryData.secure_url;
            }

            saveBtn.innerText = 'Saving Product...';

            const productData = { 
                name, 
                price, 
                category, 
                stock, 
                image: imageUrl, 
                updatedAt: serverTimestamp() 
            };

            if (editId) {
                await updateDoc(doc(db, 'products', editId), productData);
                alert('Product updated successfully!');
            } else {
                productData.createdAt = serverTimestamp();
                await addDoc(collection(db, 'products'), productData);
                alert('Product added successfully!');
            }

            productForm.reset();
            document.getElementById('edit-product-id').value = '';
            document.getElementById('edit-product-id').dataset.imageUrl = '';
            document.getElementById('form-title').innerText = 'Add New Product to Current Stock';
            loadAdminProducts();
        } catch (error) {
            console.error("Error saving product: ", error);
            alert(`Failed to save product: ${error.message}`);
        } finally {
            saveBtn.disabled = false;
            saveBtn.innerText = 'Save Product';
        }
    });
}

async function loadAdminProducts() {
    const tableBody = document.getElementById('admin-product-table');
    if (!tableBody) return;
    tableBody.innerHTML = '<tr><td colspan="6" style="padding:15px; text-align:center;">Loading stock...</td></tr>';
    
    try {
        const querySnapshot = await getDocs(collection(db, 'products'));
        tableBody.innerHTML = '';
        
        if (querySnapshot.empty) {
            tableBody.innerHTML = '<tr><td colspan="6" style="padding:15px; text-align:center; color:#6b7280;">No products in stock.</td></tr>';
            return;
        }

        querySnapshot.forEach((docSnap) => {
            const prod = docSnap.data();
            const id = docSnap.id;
            
            tableBody.innerHTML += `
                <tr style="border-bottom: 1px solid #e2e8f0; font-size: 0.9rem;">
                    <td style="padding: 10px;"><img src="${prod.image}" style="width: 40px; height: 40px; object-fit: cover; border-radius: 6px;"></td>
                    <td style="padding: 10px; font-weight: 600;">${window.escapeHtml(prod.name)}</td>
                    <td style="padding: 10px; color: #6b7280;">${window.escapeHtml(prod.category)}</td>
                    <td style="padding: 10px;">₹${prod.price}</td>
                    <td style="padding: 10px; font-weight: bold; color: ${prod.stock > 0 ? 'var(--primary)' : '#ef4444'};">${prod.stock} Units</td>
                    <td style="padding: 10px;">
                        <button onclick="window.editProduct('${id}', '${window.escapeHtml(prod.name)}', ${prod.price}, '${window.escapeHtml(prod.category)}', ${prod.stock}, '${prod.image}')" style="background: var(--gold); color: white; border: none; padding: 4px 8px; border-radius: 4px; cursor: pointer; margin-right: 5px;"><i class="fa-solid fa-pen"></i></button>
                        <button onclick="window.deleteProduct('${id}')" style="background: #ef4444; color: white; border: none; padding: 4px 8px; border-radius: 4px; cursor: pointer;"><i class="fa-solid fa-trash"></i></button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error("Error loading products:", error);
        tableBody.innerHTML = '<tr><td colspan="6" style="padding:15px; text-align:center; color:#ef4444;">Failed to load products.</td></tr>';
    }
}

window.editProduct = (id, name, price, category, stock, imageUrl) => {
    document.getElementById('edit-product-id').value = id;
    document.getElementById('edit-product-id').dataset.imageUrl = imageUrl;
    document.getElementById('prod-name').value = name;
    document.getElementById('prod-price').value = price;
    document.getElementById('prod-category').value = category;
    document.getElementById('prod-stock').value = stock;
    document.getElementById('form-title').innerText = 'Edit Product';
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.deleteProduct = async (id) => {
    if (confirm('Are you sure you want to delete this product?')) {
        try {
            await deleteDoc(doc(db, 'products', id));
            alert('Product deleted successfully.');
            loadAdminProducts();
        } catch (error) {
            console.error("Error deleting product:", error);
            alert('Failed to delete product.');
        }
    }
};

window.escapeHtml = (str) => {
    if (!str) return '';
    return str.toString()
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
};
