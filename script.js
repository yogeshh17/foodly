// Product Sequence Data
const products = {
    burger: {
        id: 'burger',
        title: 'Burger',
        desc1: 'Juicy flame-grilled perfection',
        desc2: 'Premium and Fresh ingredients.',
        desc3: 'Built for real flavor',
        price: 49.99,
        folder: 'images/burger',
        prefix: 'ezgif-frame-',
        ext: 'jpg',
        padLength: 3,
        totalFrames: 120
    },
    pizza: {
        id: 'pizza',
        title: 'Pizza',
        desc1: 'Stretching mozzarella perfection',
        desc2: 'Fresh basil. Rich tomato.',
        desc3: 'The taste of Italy',
        price: 99.99,
        folder: 'images/pizza',
        prefix: 'ezgif-frame-',
        ext: 'jpg',
        padLength: 3,
        totalFrames: 120
    },
    mango: {
        id: 'mango',
        title: 'Mango Drink',
        desc1: 'Pure tropical sweetness',
        desc2: 'Made from real mango pulp',
        desc3: 'A burst of summer in every sip',
        price: 39.99,
        folder: 'images/mango',
        prefix: 'ezgif-frame-',
        ext: 'png',
        padLength: 3,
        totalFrames: 120
    }
};

let currentProduct = products.burger;
let preloadedImages = { burger: [], pizza: [], mango: [] };
let canvas, ctx, section, textNodes;
let cart = [];

document.addEventListener("DOMContentLoaded", () => {
    canvas = document.getElementById(`sequence-canvas`);
    ctx = canvas.getContext('2d');
    section = document.getElementById(`hero-sequence-section`);
    textNodes = document.querySelectorAll('#sequence-text .overlay-text');

    canvas.width = 1920;
    canvas.height = 1080;


    Object.values(products).forEach(prod => {
        preloadSequence(prod);
    });

    // Start with burger mapped to scroll mechanics
    window.addEventListener('scroll', updateAnimation);

    // Fallback if user doesn't scroll immediately
    setTimeout(() => updateAnimation(), 500);
});

function preloadSequence(product) {
    let imagesLoaded = 0;
    for (let i = 1; i <= product.totalFrames; i++) {
        const img = new Image();
        const frameIndex = i.toString().padStart(product.padLength, '0');
        img.src = `${product.folder}/${product.prefix}${frameIndex}.${product.ext}`;

        img.onload = () => {
            imagesLoaded++;
            if (product.id === currentProduct.id && imagesLoaded === 1) {
                renderFrame(0);
            }
        };
        img.onerror = () => { img.isError = true; };

        preloadedImages[product.id].push(img);
    }
}

function renderFrame(index) {
    if (!preloadedImages[currentProduct.id]) return;
    const imgArray = preloadedImages[currentProduct.id];
    // Ensure index is within current array bounds
    const safeIndex = Math.min(index, imgArray.length - 1);
    const img = imgArray[safeIndex];

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (img && img.complete && !img.isError) {
        const hRatio = canvas.width / img.width;
        const vRatio = canvas.height / img.height;
        const ratio = Math.max(hRatio, vRatio);

        const centerShift_x = (canvas.width - img.width * ratio) / 2;
        const centerShift_y = (canvas.height - img.height * ratio) / 2;

        ctx.drawImage(img, 0, 0, img.width, img.height,
            centerShift_x, centerShift_y, img.width * ratio, img.height * ratio);
    } else {

        ctx.fillStyle = "#1a1a1a";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#ff6200";
        ctx.font = "bold 60px Poppins";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`[${currentProduct.id.toUpperCase()} FRAME ${safeIndex + 1}]`, canvas.width / 2, canvas.height / 2);
    }
}

function updateAnimation() {
    if (!section) return;

    const rect = section.getBoundingClientRect();
    const scrollDistance = section.offsetHeight - window.innerHeight;
    let scrollProgress = -rect.top / scrollDistance;

    scrollProgress = Math.max(0, Math.min(1, scrollProgress));

    const totalFrames = currentProduct.totalFrames;
    const frameIndex = Math.min(
        totalFrames - 1,
        Math.floor(scrollProgress * totalFrames)
    );

    requestAnimationFrame(() => renderFrame(frameIndex));

    // Update text node opacities based on chunk progress
    const chunks = textNodes.length;
    const chunkSize = 1 / chunks;

    textNodes.forEach((node, index) => {
        const start = index * chunkSize;
        const end = start + chunkSize;
        if (scrollProgress >= start + 0.05 && scrollProgress < end - 0.05) {
            node.classList.add('active');
        } else {
            node.classList.remove('active');
        }
    });
}

// Sequence Switcher Logic
window.switchSequence = function (productId) {
    const product = products[productId];
    if (!product || currentProduct.id === productId) return;

    currentProduct = product;

    // Update Text Data
    document.getElementById('text-title').textContent = product.title;
    document.getElementById('text-desc-1').textContent = product.desc1;
    document.getElementById('text-desc-2').textContent = product.desc2;
    document.getElementById('text-desc-3').textContent = product.desc3;

    // Update Dots
    document.querySelectorAll('.nav-dot').forEach(dot => dot.classList.remove('active'));
    document.querySelector(`.nav-dot[data-target="${productId}"]`).classList.add('active');

    // Force canvas update to current scroll position with new dataset
    updateAnimation();
};

// Cart Logic
window.toggleCart = function () {
    const sidebar = document.getElementById('cart-sidebar');
    const overlay = document.getElementById('cart-overlay');

    if (sidebar.classList.contains('open')) {
        sidebar.classList.remove('open');
        overlay.classList.remove('show');
    } else {
        sidebar.classList.add('open');
        overlay.classList.add('show');
    }
};

window.addToCart = function (productOrId) {
    let item;
    // Handle both direct object from hero or string ID from menu
    if (typeof productOrId === 'string') {
        item = products[productOrId];
    } else {
        item = productOrId;
    }

    if (!item) return;

    const existingItem = cart.find(cartItem => cartItem.id === item.id);
    if (existingItem) {
        existingItem.qty += 1;
    } else {
        cart.push({ ...item, qty: 1 });
    }

    updateCartUI();
    toggleCart(); // Open cart to show user it was added
};

window.removeFromCart = function (productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
};

window.increaseQty = function(productId) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.qty++;
        updateCartUI();
    }
};

window.decreaseQty = function(productId) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        if (item.qty > 1) {
            item.qty--;
            updateCartUI();
        } else {
            removeFromCart(productId);
        }
    }
};

function updateCartUI() {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalPrice = document.getElementById('cart-total-price');

    cartItemsContainer.innerHTML = '';
    let total = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p style="text-align:center; color:#aaa; margin-top:50px;">Your cart is empty.</p>';
    } else {
        cart.forEach(item => {
            const itemTotal = item.price * item.qty;
            total += itemTotal;

            cartItemsContainer.innerHTML += `
                <div class="cart-item">
                    <div class="cart-item-info">
                        <h4>${item.title}</h4>
                        <span class="cart-item-price">$${itemTotal.toFixed(2)}</span>
                    </div>
                    <div class="cart-qty-controls">
                        <button class="qty-btn" onclick="decreaseQty('${item.id}')">-</button>
                        <span>${item.qty}</span>
                        <button class="qty-btn" onclick="increaseQty('${item.id}')">+</button>
                    </div>
                    <button class="remove-btn" onclick="removeFromCart('${item.id}')">&times;</button>
                </div>
            `;
        });
    }

    cartTotalPrice.textContent = `$${total.toFixed(2)}`;
}

// Checkout Logic
window.checkout = function () {
    if (cart.length === 0) return;


    cart = [];
    updateCartUI();
    toggleCart();

    // Show Congrats Modal
    setTimeout(() => {
        document.getElementById('congrats-modal').classList.add('show');
    }, 300);
};

window.closeCongrats = function () {
    document.getElementById('congrats-modal').classList.remove('show');
};

// Add to Cart bindings for Menu section buttons
document.addEventListener('DOMContentLoaded', () => {
    // Basic fallback to bind buttons 
    const orderBtns = document.querySelectorAll('.menu-card .order-btn');
    if (orderBtns.length >= 2) {
        orderBtns[0].onclick = () => window.addToCart('burger');
        orderBtns[1].onclick = () => window.addToCart('pizza');
    }
});
