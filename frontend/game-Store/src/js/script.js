// Product data
const products = [
  {
    id: 1,
    name: "PlayStation 5 Console",
    description: "Next-gen console with ultra-high speed SSD and stunning graphics",
    price: 499.99,
    image: "https://placehold.co/280x280?text=PlayStation+5+Console",
  },
  {
    id: 2,
    name: "Xbox Series X",
    description: "Powerful console for 4K gaming and fast load times",
    price: 499.99,
    image: "https://placehold.co/280x280?text=Xbox+Series+X",
  },
  {
    id: 3,
    name: "Nintendo Switch OLED",
    description: "Portable and docked play with vivid OLED display",
    price: 349.99,
    image: "https://placehold.co/280x280?text=Nintendo+Switch+OLED",
  },
  {
    id: 4,
    name: "DualSense Wireless Controller",
    description: "PS5 controller with haptic feedback and adaptive triggers",
    price: 69.99,
    image: "https://placehold.co/280x280?text=DualSense+Controller",
  },
  {
    id: 5,
    name: "Xbox Wireless Controller",
    description: "Ergonomic controller compatible with Xbox and PC",
    price: 59.99,
    image: "https://placehold.co/280x280?text=Xbox+Wireless+Controller",
  },
  {
    id: 6,
    name: "Popular Game Disc",
    description: "Physical edition of a top-rated game (disc included)",
    price: 59.99,
    image: "https://placehold.co/280x280?text=Game+Disc",
  },
  {
    id: 7,
    name: "Gaming Headset",
    description: "Surround sound headset with noise-cancelling mic",
    price: 89.99,
    image: "https://placehold.co/280x280?text=Gaming+Headset",
  },
  {
    id: 8,
    name: "Controller Charging Dock",
    description: "Charge two controllers simultaneously with LED indicators",
    price: 39.99,
    image: "https://placehold.co/280x280?text=Controller+Charging+Dock",
  },
]

// Cart state
let cart = []

// DOM elements
const productsGrid = document.getElementById("productsGrid")
const cartBtn = document.getElementById("cartBtn")
const cartSidebar = document.getElementById("cartSidebar")
const closeCart = document.getElementById("closeCart")
const overlay = document.getElementById("overlay")
const cartCount = document.getElementById("cartCount")
const cartItems = document.getElementById("cartItems")
const cartTotal = document.getElementById("cartTotal")

// Product list display state
let showAllProducts = false
const productsLimit = 3

// Initialize the app
function init() {
  renderProducts()
  loadCartFromStorage()
  updateCart()
  setupEventListeners()
  setupProductsActions()
  setupContactForm()
}

// Render products
function renderProducts() {
  const list = showAllProducts ? products : products.slice(0, productsLimit)

  productsGrid.innerHTML = list
    .map(
      (product) => `
        <div class="product-card">
            <img src="${product.image}" alt="${product.description}" class="product-image">
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-footer">
                    <span class="product-price">$${product.price.toFixed(2)}</span>
                    <button class="add-to-cart-btn" onclick="addToCart(${product.id})">Add to Cart</button>
                </div>
            </div>
        </div>
    `,
    )
    .join("")

  updateSeeAllButton()
}

function updateSeeAllButton() {
  const btn = document.getElementById("seeAllBtn")
  if (!btn) return

  if (products.length <= productsLimit) {
    btn.style.display = "none"
    return
  }

  btn.style.display = "inline-block"
  btn.textContent = showAllProducts ? "Show less" : "See all products"
}

function setupProductsActions() {
  const btn = document.getElementById("seeAllBtn")
  if (!btn) return
  // If the control is an anchor that navigates to a dedicated products
  // page, we don't attach the toggle behavior here. Anchors will navigate
  // by default. Only attach toggle behavior for button elements.
  if (btn.tagName === "BUTTON") {
    btn.addEventListener("click", () => {
      showAllProducts = !showAllProducts
      renderProducts()
      if (showAllProducts) {
        document.getElementById("productsGrid").scrollIntoView({ behavior: "smooth" })
      }
    })
  }
}

// Add to cart
function addToCart(productId) {
  const product = products.find((p) => p.id === productId)
  const existingItem = cart.find((item) => item.id === productId)

  if (existingItem) {
    existingItem.quantity++
  } else {
    cart.push({ ...product, quantity: 1 })
  }

  updateCart()
  saveCartToStorage()
  showCartNotification()
}

// Remove from cart
function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId)
  updateCart()
  saveCartToStorage()
}

// Update quantity
function updateQuantity(productId, change) {
  const item = cart.find((item) => item.id === productId)
  if (item) {
    item.quantity += change
    if (item.quantity <= 0) {
      removeFromCart(productId)
    } else {
      updateCart()
      saveCartToStorage()
    }
  }
}

// Update cart UI
function updateCart() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  cartCount.textContent = totalItems
  cartTotal.textContent = `$${totalPrice.toFixed(2)}`

  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>'
  } else {
    cartItems.innerHTML = cart
      .map(
        (item) => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.description}" class="cart-item-image">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                    <div class="cart-item-quantity">
                        <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                    </div>
                </div>
                <button class="remove-btn" onclick="removeFromCart(${item.id})">&times;</button>
            </div>
        `,
      )
      .join("")
  }
}

// Save cart to localStorage
function saveCartToStorage() {
  localStorage.setItem("cart", JSON.stringify(cart))
}

// Load cart from localStorage
function loadCartFromStorage() {
  const savedCart = localStorage.getItem("cart")
  if (savedCart) {
    cart = JSON.parse(savedCart)
  }
}

// Show cart notification
function showCartNotification() {
  cartBtn.style.animation = "none"
  setTimeout(() => {
    cartBtn.style.animation = "pulse 0.5s"
  }, 10)
}

// Setup event listeners
function setupEventListeners() {
  cartBtn.addEventListener("click", () => {
    cartSidebar.classList.add("active")
    overlay.classList.add("active")
  })

  closeCart.addEventListener("click", () => {
    cartSidebar.classList.remove("active")
    overlay.classList.remove("active")
  })

  overlay.addEventListener("click", () => {
    cartSidebar.classList.remove("active")
    overlay.classList.remove("active")
  })
}

// Contact form handling
function setupContactForm() {
  const form = document.getElementById("contactForm")
  if (!form) return

  form.addEventListener("submit", (e) => {
    e.preventDefault()
    const formData = new FormData(form)
    const data = Object.fromEntries(formData.entries())

    // For now just show a simple confirmation and reset form
    const container = form.parentElement
    container.innerHTML = `<p style="padding:1rem 0;">Thanks, ${escapeHtml(data.name)}! We'll get back to you at ${escapeHtml(
      data.email,
    )}.</p>`
  })
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (s) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[s]))
}

// Add pulse animation
const style = document.createElement("style")
style.textContent = `
    @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.1); }
        100% { transform: scale(1); }
    }
`
document.head.appendChild(style)

// Initialize when DOM is ready
document.addEventListener("DOMContentLoaded", init)
