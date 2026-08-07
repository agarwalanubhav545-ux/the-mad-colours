const API_URL = "http://localhost:5000";

const productId = localStorage.getItem("selectedProductId");

const detailName = document.getElementById("detailName");
const detailPrice = document.getElementById("detailPrice");
const detailImage = document.getElementById("detailImage");
const detailMrp = document.getElementById("detailMrp");
const detailDiscount = document.getElementById("detailDiscount");
const detailDescription = document.getElementById("detailDescription");
const extraDescription = document.getElementById("extraDescription");
const sizesBox = document.getElementById("sizesBox");
const detailBadge = document.getElementById("detailBadge");
const detailRating = document.getElementById("detailRating");

const qtyText = document.getElementById("qtyText");
const addCartBtn = document.getElementById("addCartBtn");
const buyNowBtn = document.getElementById("buyNowBtn");
const wishBtn = document.getElementById("wishBtn");

let product = null;
let qty = 1;
let selectedSize = "";

if (!productId) {
  alert("Product not selected");
  location.href = "homepage.html";
}

async function loadProductDetails() {
  try {
    const res = await fetch(`${API_URL}/product/${productId}`);
    const data = await res.json();

    if (!data.success) {
      alert("Product not found");
      return;
    }

    product = data.product;
    renderProduct();
    loadRelatedProducts();
    document.getElementById("breadcrumbName").innerText = product.name;

  } catch (error) {
    console.log(error);
    alert("Backend not connected");
  }
}

function renderProduct() {
  const price = Number(product.price || 0);
  const mrp = Number(product.mrp || price);
  const off = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

  const description = product.description || "Premium quality product from The Mad Colours collection.";

  detailName.innerText = product.name || "Premium Product";
  detailPrice.innerText = "₹" + price;
  detailMrp.innerText = mrp > price ? "₹" + mrp : "";
  detailDiscount.innerText = off > 0 ? off + "% OFF" : "";

  detailDescription.innerText = description;
  extraDescription.innerText = description;

  detailBadge.innerText = product.badge || "NEW";
  detailRating.innerText = product.rating || "4.8";

  detailImage.style.backgroundImage = `url('${product.image}')`;

  renderSizes();
  updateWishlistButton();
}

function renderSizes() {
  const sizes = product.sizes
    ? product.sizes.split(",").map(size => size.trim()).filter(Boolean)
    : ["Free Size"];

  selectedSize = sizes[0];

  sizesBox.innerHTML = sizes.map((size, index) => `
    <button type="button" class="${index === 0 ? "active" : ""}" data-size="${size}">
      ${size}
    </button>
  `).join("");

  document.querySelectorAll("#sizesBox button").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll("#sizesBox button").forEach(btn => btn.classList.remove("active"));
      button.classList.add("active");
      selectedSize = button.dataset.size;
    });
  });
}

document.getElementById("plusBtn")?.addEventListener("click", () => {
  qty++;
  qtyText.innerText = qty;
});

document.getElementById("minusBtn")?.addEventListener("click", () => {
  if (qty > 1) {
    qty--;
    qtyText.innerText = qty;
  }
});

function addProductToCart(openCheckout = false) {
  if (!product) return;

  let cart = JSON.parse(localStorage.getItem("cartItems")) || [];

  const existing = cart.find(item =>
    item.productId === product._id && item.size === selectedSize
  );

  if (existing) {
    existing.qty = Number(existing.qty || 1) + qty;
  } else {
    cart.push({
      productId: product._id,
      name: product.name,
      price: Number(product.price),
      priceText: "₹" + product.price,
      image: product.image,
      size: selectedSize,
      qty: qty
    });
  }

  localStorage.setItem("cartItems", JSON.stringify(cart));

  if (openCheckout) {
    location.href = "checkout.html";
  } else {
    showToast("Added to cart");
  }
}

addCartBtn?.addEventListener("click", () => {
  addProductToCart(false);
});

buyNowBtn?.addEventListener("click", () => {
  addProductToCart(true);
});

wishBtn?.addEventListener("click", () => {
  if (!product) return;

  let wishlist = JSON.parse(localStorage.getItem("wishlistItems")) || [];

  const exists = wishlist.find(item => item.productId === product._id);

  if (exists) {
    wishlist = wishlist.filter(item => item.productId !== product._id);
    wishBtn.innerText = "♡ Add To Wishlist";
    showToast("Removed from wishlist");
  } else {
    wishlist.push({
      productId: product._id,
      name: product.name,
      price: "₹" + product.price,
      image: product.image
    });

    wishBtn.innerText = "♥ Wishlisted";
    showToast("Added to wishlist");
  }

  localStorage.setItem("wishlistItems", JSON.stringify(wishlist));
});

function updateWishlistButton() {
  const wishlist = JSON.parse(localStorage.getItem("wishlistItems")) || [];
  const exists = wishlist.find(item => item.productId === product._id);

  wishBtn.innerText = exists ? "♥ Wishlisted" : "♡ Add To Wishlist";
}

function showToast(message) {
  const oldToast = document.querySelector(".toast-pop");
  if (oldToast) oldToast.remove();

  const toast = document.createElement("div");
  toast.className = "toast-pop";
  toast.innerText = message;

  toast.style.position = "fixed";
  toast.style.bottom = "28px";
  toast.style.right = "28px";
  toast.style.background = "#ffe08a";
  toast.style.color = "#050505";
  toast.style.padding = "14px 22px";
  toast.style.borderRadius = "999px";
  toast.style.fontWeight = "900";
  toast.style.zIndex = "99999";
  toast.style.boxShadow = "0 12px 30px rgba(0,0,0,.35)";

  document.body.appendChild(toast);

  setTimeout(() => toast.remove(), 1800);
}

loadProductDetails();

/* RELATED PRODUCTS */
async function loadRelatedProducts() {
  const relatedBox = document.getElementById("relatedProducts");

  if (!relatedBox || !product) return;

  try {
    const res = await fetch(`${API_URL}/products`);
    const products = await res.json();

    const related = products
      .filter(item =>
        item._id !== product._id &&
        item.category === product.category
      )
      .slice(0, 4);

    if (related.length === 0) {
      relatedBox.innerHTML = `
        <p class="related-loading">No related products found.</p>
      `;
      return;
    }

    relatedBox.innerHTML = related.map(item => `
      <article class="related-product-card" onclick="openRelatedProduct('${item._id}')">
        <div class="related-img" style="background-image:url('${item.image}')"></div>

        <div class="related-content">
          <div class="related-rating">★★★★★ ${item.rating || 4.8}</div>

          <h3>${item.name}</h3>

          <div class="related-price">
            <strong>₹${item.price}</strong>
            ${
              item.mrp && Number(item.mrp) > Number(item.price)
                ? `<span>₹${item.mrp}</span>`
                : ""
            }
          </div>
        </div>
      </article>
    `).join("");

  } catch (error) {
    console.log(error);
    relatedBox.innerHTML = `
      <p class="related-loading">Related products not loaded.</p>
    `;
  }
}

function openRelatedProduct(id) {
  localStorage.setItem("selectedProductId", id);
  location.href = "product-details.html";
}