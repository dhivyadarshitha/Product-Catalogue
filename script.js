
let products = [];
let cart = JSON.parse(localStorage.getItem("cart")) || [];

const productContainer = document.getElementById("products");
const searchInput = document.getElementById("search");
const categoryFilter = document.getElementById("category");
const sortFilter = document.getElementById("sort");
const noProducts = document.getElementById("no-products");

// Load products from JSON
fetch("products.json")
    .then(response => response.json())
    .then(data => {
        products = data;
        displayProducts();
    })
    .catch(error => {
        productContainer.innerHTML = "<p>Unable to load products.</p>";
        console.error(error);
    });

// Display products
function displayProducts() {
    let filteredProducts = [...products];

    // Search by name
    const searchText = searchInput.value.toLowerCase();

    filteredProducts = filteredProducts.filter(product =>
        product.name.toLowerCase().includes(searchText)
    );

    // Category filter
    const selectedCategory = categoryFilter.value;

    if (selectedCategory !== "all") {
        filteredProducts = filteredProducts.filter(product =>
            product.category === selectedCategory
        );
    }

    // Sorting
    const sortValue = sortFilter.value;

    if (sortValue === "low") {
        filteredProducts.sort((a, b) => a.price - b.price);
    } else if (sortValue === "high") {
        filteredProducts.sort((a, b) => b.price - a.price);
    } else if (sortValue === "rating") {
        filteredProducts.sort((a, b) => b.rating - a.rating);
    }

    productContainer.innerHTML = "";

    // No products message
    if (filteredProducts.length === 0) {
        noProducts.style.display = "block";
        return;
    } else {
        noProducts.style.display = "none";
    }

    // Create product cards
    filteredProducts.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-card";

        card.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <h3>${product.name}</h3>
            <p>Category: ${product.category}</p>
            <p class="price">₹${product.price}</p>
            <p>⭐ ${product.rating}</p>
            <button onclick="addToCart(${product.id})">
                Add to Cart
            </button>
        `;

        productContainer.appendChild(card);
    });
}

// Search event
searchInput.addEventListener("input", displayProducts);

// Category event
categoryFilter.addEventListener("change", displayProducts);

// Sorting event
sortFilter.addEventListener("change", displayProducts);

// Add item to cart
function addToCart(id) {
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: id,
            quantity: 1
        });
    }

    saveCart();
    displayCart();
}

// Save cart in localStorage
function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
}

// Display cart
function displayCart() {
    const cartItems = document.getElementById("cart-items");
    const cartCount = document.getElementById("cart-count");
    const cartTotal = document.getElementById("cart-total");

    cartItems.innerHTML = "";

    let totalItems = 0;
    let totalPrice = 0;

    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);

        if (!product) return;

        totalItems += item.quantity;
        totalPrice += product.price * item.quantity;

        const cartItem = document.createElement("div");
        cartItem.className = "cart-item";

        cartItem.innerHTML = `
            <div>
                <strong>${product.name}</strong>
                <p>₹${product.price} × ${item.quantity}</p>
            </div>

            <div>
                <button onclick="changeQuantity(${item.id}, -1)">−</button>
                <span>${item.quantity}</span>
                <button onclick="changeQuantity(${item.id}, 1)">+</button>
                <button class="remove" onclick="removeFromCart(${item.id})">
                    Remove
                </button>
            </div>
        `;

        cartItems.appendChild(cartItem);
    });

    cartCount.textContent = totalItems;
    cartTotal.textContent = totalPrice;
}

// Change quantity
function changeQuantity(id, change) {
    const item = cart.find(item => item.id === id);

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        removeFromCart(id);
        return;
    }

    saveCart();
    displayCart();
}

// Remove item
function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);

    saveCart();
    displayCart();
}

// Initial cart display after products load
function initializeCart() {
    displayCart();
}
