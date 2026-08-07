const API_URL = "http://localhost:5000";

let cart = JSON.parse(localStorage.getItem("cartItems")) || [];
let wishlist = JSON.parse(localStorage.getItem("wishlistItems")) || [];

const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const cartBtn = document.getElementById("cartBtn");
const closeCartBtn = document.getElementById("closeCartBtn");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const cartCount = document.getElementById("cartCount");
const wishlistCount = document.getElementById("wishlistCount");
const checkoutBtn = document.getElementById("checkoutBtn");
const homeProductGrid = document.getElementById("homeProductGrid");

/* LOADER */
window.addEventListener("load", () => {
  const loader = document.getElementById("luxuryLoader");

  if (loader) {
    setTimeout(() => {
      loader.classList.add("hide");
      loader.style.display = "none";
      document.body.style.overflow = "auto";
    }, 1200);
  }
});

/* HERO SLIDER */
const heroSlides = document.querySelectorAll(".hero-slide");
const prevSlide = document.getElementById("prevSlide");
const nextSlide = document.getElementById("nextSlide");
let currentSlide = 0;

function showHeroSlide(index) {
  if (!heroSlides.length) return;

  heroSlides.forEach(slide => slide.classList.remove("active"));
  heroSlides[index].classList.add("active");
}

if (heroSlides.length) {
  nextSlide?.addEventListener("click", () => {
    currentSlide = (currentSlide + 1) % heroSlides.length;
    showHeroSlide(currentSlide);
  });

  prevSlide?.addEventListener("click", () => {
    currentSlide = (currentSlide - 1 + heroSlides.length) % heroSlides.length;
    showHeroSlide(currentSlide);
  });

  setInterval(() => {
    currentSlide = (currentSlide + 1) % heroSlides.length;
    showHeroSlide(currentSlide);
  }, 4500);
}

/* PROFILE MENU */
const profileBtn = document.getElementById("profileBtn");
const profileMenu = document.getElementById("profileMenu");
const logoutBtn = document.getElementById("logoutBtn");

profileBtn?.addEventListener("click", (e) => {
  e.stopPropagation();
  profileMenu?.classList.toggle("active");
});

document.addEventListener("click", () => {
  profileMenu?.classList.remove("active");
});

logoutBtn?.addEventListener("click", () => {
  localStorage.removeItem("madColoursGoogleUser");
  showToast("Logged out");
});

/* BUTTON SCROLLS */
document.getElementById("shopBtn")?.addEventListener("click", () => {
  document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
});

document.getElementById("aboutBtn")?.addEventListener("click", () => {
  document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
});

/* CART DRAWER */
function openCart() {
  cartDrawer?.classList.add("active");
  cartOverlay?.classList.add("active");
  updateCart();
}

function closeCart() {
  cartDrawer?.classList.remove("active");
  cartOverlay?.classList.remove("active");
}

cartBtn?.addEventListener("click", openCart);
closeCartBtn?.addEventListener("click", closeCart);
cartOverlay?.addEventListener("click", closeCart);

checkoutBtn?.addEventListener("click", (e) => {
  e.preventDefault();

  if (cart.length === 0) {
    showToast("Cart is empty");
    return;
  }

  window.location.href = "checkout.html";
});

/* UPDATE CART UI */
function updateCart() {
  cart = JSON.parse(localStorage.getItem("cartItems")) || [];

  if (cartCount) {
    cartCount.innerText = cart.reduce((sum, item) => sum + Number(item.qty || 1), 0);
  }

  if (!cartItems || !cartTotal) return;

  if (cart.length === 0) {
    cartItems.innerHTML = `<p class="empty-cart">Your cart is empty.</p>`;
    cartTotal.innerText = "₹0";
    return;
  }

  cartItems.innerHTML = cart.map((item, index) => `
    <div class="cart-item">
      <div class="cart-thumb">
        ${item.image ? `<img src="${item.image}" alt="${item.name}">` : ""}
      </div>

      <div class="cart-info">
        <h4>${item.name}</h4>
        <p>₹${item.price}</p>

        <div class="qty-row">
          <button type="button" onclick="changeCartQty(${index}, -1)">−</button>
          <span>${item.qty || 1}</span>
          <button type="button" onclick="changeCartQty(${index}, 1)">+</button>
        </div>

        <button type="button" class="remove-btn" onclick="removeCartItem(${index})">
          Remove
        </button>
      </div>
    </div>
  `).join("");

  const total = cart.reduce((sum, item) => {
    return sum + Number(item.price || 0) * Number(item.qty || 1);
  }, 0);

  cartTotal.innerText = "₹" + total;
}

function changeCartQty(index, change) {
  cart[index].qty = Number(cart[index].qty || 1) + change;

  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }

  localStorage.setItem("cartItems", JSON.stringify(cart));
  updateCart();
}

function removeCartItem(index) {
  cart.splice(index, 1);
  localStorage.setItem("cartItems", JSON.stringify(cart));
  updateCart();
}

window.changeCartQty = changeCartQty;
window.removeCartItem = removeCartItem;

/* WISHLIST COUNT */
function updateWishlistCount() {
  wishlist = JSON.parse(localStorage.getItem("wishlistItems")) || [];

  if (wishlistCount) {
    wishlistCount.innerText = wishlist.length;
  }
}

/* TOAST */
function showToast(message) {
  const oldToast = document.querySelector(".toast-pop");
  if (oldToast) oldToast.remove();

  const toast = document.createElement("div");
  toast.innerText = message;
  toast.className = "toast-pop";

  toast.style.position = "fixed";
  toast.style.bottom = "95px";
  toast.style.right = "28px";
  toast.style.background = "#d4af37";
  toast.style.color = "#111";
  toast.style.padding = "14px 22px";
  toast.style.borderRadius = "999px";
  toast.style.fontWeight = "900";
  toast.style.zIndex = "999999";
  toast.style.boxShadow = "0 18px 40px rgba(0,0,0,.35)";

  document.body.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 1800);
}

/* STATIC PRODUCT SUPPORT */
function getStaticProduct(card) {
  const name = card.querySelector("h3")?.innerText || "Product";
  const priceText = card.querySelector("p")?.innerText || "₹0";
  const price = Number(priceText.replace(/[₹,\s]/g, "")) || 0;

  const imageBox = card.querySelector(".product-image");
  let image = "";

  if (imageBox) {
    image = window.getComputedStyle(imageBox).backgroundImage;
    image = image.replace(/^url\(["']?/, "").replace(/["']?\)$/, "");
  }

  return {
    productId: name.toLowerCase().replace(/\s+/g, "-"),
    name,
    price,
    priceText,
    image,
    qty: 1
  };
}

function addStaticProductToCart(card) {
  const product = getStaticProduct(card);

  cart = JSON.parse(localStorage.getItem("cartItems")) || [];

  const existing = cart.find(item => item.productId === product.productId);

  if (existing) {
    existing.qty = Number(existing.qty || 1) + 1;
  } else {
    cart.push(product);
  }

  localStorage.setItem("cartItems", JSON.stringify(cart));
  updateCart();
  openCart();
  showToast("Added to cart");
}

function addStaticProductToWishlist(card) {
  const product = getStaticProduct(card);

  wishlist = JSON.parse(localStorage.getItem("wishlistItems")) || [];

  const exists = wishlist.some(item => item.name === product.name);

  if (!exists) {
    wishlist.push({
      name: product.name,
      price: product.priceText,
      image: product.image
    });

    localStorage.setItem("wishlistItems", JSON.stringify(wishlist));
    updateWishlistCount();
    showToast("Added to wishlist");
  } else {
    showToast("Already in wishlist");
  }
}

/* HOMEPAGE PRODUCTS FROM BACKEND */
async function loadHomeProducts() {
  if (!homeProductGrid) return;

  try {
    const res = await fetch(`${API_URL}/products`);

    if (!res.ok) throw new Error("Backend not connected");

    const products = await res.json();
    const latestProducts = products.slice(0, 4);

    if (latestProducts.length === 0) return;

    homeProductGrid.innerHTML = latestProducts.map(product => `
  <article
    class="product-card"
    data-id="${product._id}"
    onclick="openProductDetails('${product._id}')"
  >
    <div class="product-badge ${(product.badge || "NEW").toLowerCase()}">
      ${product.badge || "NEW"}
    </div>

    <div class="product-image-wrap">
      <img src="${product.image}" alt="${product.name}" class="product-image">

      <button
        class="heart-btn"
        type="button"
        onclick="event.stopPropagation(); addHomeWishlist('${product._id}')"
      >
        ♡
      </button>
    </div>

    <div class="product-content">
      <div class="product-rating">
        ★★★★★ <span>${product.rating || 4.8}</span>
      </div>

      <h3>${product.name}</h3>

      <div class="price-row">
        <span class="sale-price">₹${product.price}</span>
        ${
          product.mrp && Number(product.mrp) > Number(product.price)
            ? `<span class="mrp-price">₹${product.mrp}</span>`
            : ""
        }
      </div>

      <button
        type="button"
        class="add-cart-btn"
        onclick="event.stopPropagation(); addHomeCart('${product._id}')"
      >
        Quick Add
      </button>
    </div>
  </article>
`).join("");

  } catch (error) {
    console.log("Backend products not loaded, static products active.");
  }
}

/* STATIC PRODUCT BUTTON EVENTS */
document.addEventListener("click", (e) => {
  const addBtn = e.target.closest(".add-cart-btn");
  const heartBtn = e.target.closest(".heart-btn");

  if (addBtn && !addBtn.getAttribute("onclick")) {
    const card = addBtn.closest(".product-card");
    if (card) addStaticProductToCart(card);
  }

  if (heartBtn && !heartBtn.getAttribute("onclick")) {
    const card = heartBtn.closest(".product-card");
    if (card) addStaticProductToWishlist(card);
  }
});

/* OPEN PRODUCT DETAILS */
function openProductDetails(id) {
  localStorage.setItem("selectedProductId", id);
  window.location.href = "product-details.html";
}

window.openProductDetails = openProductDetails;

/* ADD BACKEND PRODUCT TO CART */
async function addHomeCart(id) {
  try {
    const res = await fetch(`${API_URL}/product/${id}`);
    const data = await res.json();

    if (!data.success) {
      alert("Product not found");
      return;
    }

    const product = data.product;

    cart = JSON.parse(localStorage.getItem("cartItems")) || [];

    const existing = cart.find(item =>
      item.productId === product._id || item.name === product.name
    );

    if (existing) {
      existing.qty = Number(existing.qty || 1) + 1;
    } else {
      cart.push({
        productId: product._id,
        name: product.name,
        price: Number(product.price),
        priceText: "₹" + product.price,
        image: product.image,
        qty: 1
      });
    }

    localStorage.setItem("cartItems", JSON.stringify(cart));
    await syncCartToBackend(product);

    updateCart();
    openCart();
    showToast("Added to cart");

  } catch (error) {
    console.log(error);
    showToast("Cart add error");
  }
}

window.addHomeCart = addHomeCart;

/* SYNC CART TO BACKEND */
async function syncCartToBackend(product) {
  const user = JSON.parse(localStorage.getItem("madColoursGoogleUser"));
  const userEmail = user?.email || "agarwalanubhav545@gmail.com";

  try {
    const res = await fetch(`${API_URL}/cart/add`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        userEmail: userEmail,
        product: {
          productId: product._id,
          name: product.name,
          price: Number(product.price),
          image: product.image,
          qty: 1
        }
      })
    });

    const data = await res.json();
    console.log("Cart synced:", data);

  } catch (error) {
    console.log("Cart sync failed:", error);
  }
}

/* LOAD CART FROM BACKEND */
async function loadCartFromBackend() {
  const user = JSON.parse(localStorage.getItem("madColoursGoogleUser"));
  const userEmail = user?.email || "agarwalanubhav545@gmail.com";

  try {
    const res = await fetch(`${API_URL}/cart/${userEmail}`);
    const data = await res.json();

    if (data.success && data.cart && data.cart.items) {
      cart = data.cart.items.map(item => ({
        productId: item.productId,
        name: item.name,
        price: Number(item.price),
        priceText: "₹" + item.price,
        image: item.image,
        qty: Number(item.qty || 1)
      }));

      localStorage.setItem("cartItems", JSON.stringify(cart));
      updateCart();
    }

  } catch (error) {
    console.log("Cart backend load failed:", error);
  }
}

/* BACKEND WISHLIST */
async function addHomeWishlist(id) {
  try {
    const res = await fetch(`${API_URL}/product/${id}`);
    const data = await res.json();

    if (!data.success) return;

    const product = data.product;

    wishlist = JSON.parse(localStorage.getItem("wishlistItems")) || [];

    const exists = wishlist.some(item => item.name === product.name);

    if (!exists) {
      wishlist.push({
        name: product.name,
        price: "₹" + product.price,
        image: product.image
      });

      localStorage.setItem("wishlistItems", JSON.stringify(wishlist));
      updateWishlistCount();
      showToast("Added to wishlist");
    } else {
      showToast("Already in wishlist");
    }

  } catch (error) {
    console.log(error);
  }
}

window.addHomeWishlist = addHomeWishlist;

/* TRENDING SLIDER */
const trendTrack = document.getElementById("trendTrack");
const trendPrev = document.getElementById("trendPrev");
const trendNext = document.getElementById("trendNext");

trendNext?.addEventListener("click", () => {
  trendTrack?.scrollBy({ left: 360, behavior: "smooth" });
});

trendPrev?.addEventListener("click", () => {
  trendTrack?.scrollBy({ left: -360, behavior: "smooth" });
});

/* REVIEW SLIDER */
const reviewTrack = document.getElementById("reviewTrack");
const reviewPrev = document.getElementById("reviewPrev");
const reviewNext = document.getElementById("reviewNext");

reviewNext?.addEventListener("click", () => {
  reviewTrack?.scrollBy({ left: 360, behavior: "smooth" });
});

reviewPrev?.addEventListener("click", () => {
  reviewTrack?.scrollBy({ left: -360, behavior: "smooth" });
});

/* SEARCH */
const searchInput = document.getElementById("searchInput");
const searchSuggestions = document.getElementById("searchSuggestions");

const searchData = [
  { name: "New Borns", link: "newborn.html" },
  { name: "Boys Fashion", link: "boys.html" },
  { name: "Girls Fashion", link: "girls.html" },
  { name: "Women Fashion", link: "women.html" },
  { name: "Wishlist", link: "wishlist.html" },
  { name: "Video Shopping", link: "video-schedule.html" }
];

searchInput?.addEventListener("input", () => {
  const value = searchInput.value.toLowerCase().trim();

  if (!value) {
    searchSuggestions.style.display = "none";
    searchSuggestions.innerHTML = "";
    return;
  }

  const filtered = searchData.filter(item =>
    item.name.toLowerCase().includes(value)
  );

  if (!filtered.length) {
    searchSuggestions.style.display = "block";
    searchSuggestions.innerHTML = `<div class="suggestion-item">No result found</div>`;
    return;
  }

  searchSuggestions.style.display = "block";
  searchSuggestions.innerHTML = filtered.map(item => `
    <a class="suggestion-item" href="${item.link}">
      ${item.name}
    </a>
  `).join("");
});

document.addEventListener("click", (e) => {
  if (!e.target.closest(".search-wrapper") && searchSuggestions) {
    searchSuggestions.style.display = "none";
  }
});

/* SCROLL REVEAL */
/* SCROLL REVEAL - FINAL FIX */
function revealOnScroll() {
  const revealElements = document.querySelectorAll(".reveal");

  revealElements.forEach(el => {
    const top = el.getBoundingClientRect().top;
    const bottom = el.getBoundingClientRect().bottom;

    if (top < window.innerHeight - 80 && bottom > 0) {
      el.classList.add("active");
    }
  });
}

window.addEventListener("scroll", revealOnScroll);
window.addEventListener("load", revealOnScroll);
window.addEventListener("resize", revealOnScroll);

setTimeout(revealOnScroll, 300);
setTimeout(revealOnScroll, 900);

/* SCROLL PROGRESS */
const scrollProgress = document.getElementById("scrollProgress");

window.addEventListener("scroll", () => {
  if (!scrollProgress) return;

  const scrollTop = window.scrollY;
  const height = document.body.scrollHeight - window.innerHeight;
  const progress = height > 0 ? (scrollTop / height) * 100 : 0;

  scrollProgress.style.width = progress + "%";
});

/* LUXURY CURSOR */
const luxuryCursor = document.getElementById("luxuryCursor");

if (luxuryCursor) {
  window.addEventListener("mousemove", (e) => {
    luxuryCursor.style.left = e.clientX + "px";
    luxuryCursor.style.top = e.clientY + "px";
  });

  document.querySelectorAll("a,button,.product-card,.category-card,.trend-card").forEach(item => {
    item.addEventListener("mouseenter", () => {
      luxuryCursor.classList.add("active");
    });

    item.addEventListener("mouseleave", () => {
      luxuryCursor.classList.remove("active");
    });
  });
}

/* SCHEDULE VIDEO */
const scheduleVideoBtn = document.getElementById("scheduleVideoBtn");

scheduleVideoBtn?.addEventListener("click", () => {
  window.location.href = "video-schedule.html";
});

/* INSTAGRAM VIDEO */
const instaVideo = document.querySelector(".insta-video");

if (instaVideo) {
  instaVideo.muted = true;
  instaVideo.loop = true;
  instaVideo.play().catch(() => {});
}

/* START */
loadHomeProducts();
updateCart();
updateWishlistCount();

setTimeout(() => {
  loadCartFromBackend();
}, 500);

/* COUNTER ANIMATION */

const counters = document.querySelectorAll(".counter");

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {

    if (!entry.isIntersecting) return;

    const counter = entry.target;
    const target = Number(counter.dataset.target);

    let current = 0;
    const increment = target / 80;

    const updateCounter = () => {

      current += increment;

      if (current < target) {

        if (target === 48) {
          counter.innerText = (current / 10).toFixed(1);
        } else if (target >= 1000) {
          counter.innerText = Math.floor(current / 1000) + "K+";
        } else {
          counter.innerText = Math.floor(current) + "+";
        }

        requestAnimationFrame(updateCounter);

      } else {

        if (target === 48) {
          counter.innerText = "4.8★";
        } else if (target >= 1000) {
          counter.innerText = "20K+";
        } else {
          counter.innerText = target + "+";
        }

      }
    };

    updateCounter();

    counterObserver.unobserve(counter);

  });
});

counters.forEach(counter => {
  counterObserver.observe(counter);
});