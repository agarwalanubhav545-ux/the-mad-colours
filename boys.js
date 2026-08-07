const PAGE_CATEGORY = "Boys";
const API_URL = "http://localhost:5000";

let allProducts = [];
let filteredProducts = [];

let cart = JSON.parse(localStorage.getItem("cartItems")) || [];
let wishlist = JSON.parse(localStorage.getItem("wishlistItems")) || [];

const grid = document.getElementById("productGrid");
const productCount = document.getElementById("productCount");

const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");

const filterDrawer = document.getElementById("filterDrawer");
const filterOverlay = document.getElementById("filterOverlay");

const openFilter = document.getElementById("openFilter");
const openFilterHero = document.getElementById("openFilterHero");
const closeFilter = document.getElementById("closeFilter");

const applyFiltersBtn = document.getElementById("applyFilters");
const clearFiltersBtn = document.getElementById("clearFilters");

const heroShopBtn = document.getElementById("heroShopBtn");

/* LOAD PRODUCTS FROM BACKEND */

async function loadProducts(){
  try{
    const res = await fetch(`${API_URL}/products/category/${PAGE_CATEGORY}`);

    allProducts = await res.json();
    filteredProducts = [...allProducts];

    applyFilters();

  }catch(error){
    console.log(error);

    if(grid){
      grid.innerHTML = `
        <div class="empty">
          Backend not connected. Please run server.
        </div>
      `;
    }
  }
}

/* RENDER PRODUCTS */

function renderProducts(products){
  if(productCount){
    productCount.innerText = products.length;
  }

  if(!grid){
    return;
  }

  if(products.length === 0){
    grid.innerHTML = `
      <div class="empty">
        No Boys products found
      </div>
    `;
    return;
  }

  grid.innerHTML = products.map((product,index)=>{
    const mrp = product.mrp || product.price;
    const off = Math.round(((mrp - product.price) / mrp) * 100);

    const liked = wishlist.some(item => item.name === product.name);

    return `
     <div class="product-card" onclick="openProductDetails('${product._id}')">

        <div class="product-image" style="background-image:url('${product.image}')">
          <button
            class="wishlist-btn ${liked ? "active" : ""}"
            onclick="event.stopPropagation(); toggleWishlist(${index})"
          >
            ${liked ? "♥" : "♡"}
          </button>
        </div>

        <div class="product-details">

          <div class="rating-pill">
            ${product.rating || 4.8} ★
          </div>

          <h3>${product.name}</h3>

          <p class="product-meta">
            ${product.category} • ${product.sizes || "All Sizes"}
          </p>

          <div class="price-row">
            <span class="sale-price">₹${product.price}</span>
            <span class="mrp-price">₹${mrp}</span>
            <span class="discount">${off}% OFF</span>
          </div>

          <button
            class="cart-btn-product"
            onclick="event.stopPropagation(); addToCart(${index})"
          >
            ADD TO BAG
          </button>

        </div>
      </div>
    `;
  }).join("");

  updateCounts();
}

/* FILTER LOGIC */

function applyFilters(){
  let products = [...allProducts];

  const search = searchInput
    ? searchInput.value.toLowerCase().trim()
    : "";

  if(search){
    products = products.filter(product =>
      product.name.toLowerCase().includes(search) ||
      product.category.toLowerCase().includes(search) ||
      (product.description || "").toLowerCase().includes(search)
    );
  }

  const checkedSizes = [
    ...document.querySelectorAll(".filter-size:checked")
  ].map(input => input.value);

  if(checkedSizes.length){
    products = products.filter(product =>
      checkedSizes.some(size =>
        (product.sizes || "")
        .toLowerCase()
        .includes(size.toLowerCase())
      )
    );
  }

  const checkedCategories = [
    ...document.querySelectorAll(".filter-category:checked")
  ].map(input => input.value);

  if(checkedCategories.length){
    products = products.filter(product =>
      checkedCategories.includes(product.category)
    );
  }

  const priceLimit = document.querySelector("input[name='price']:checked")?.value;

  if(priceLimit){
    products = products.filter(product =>
      product.price <= Number(priceLimit)
    );
  }

  if(sortSelect){
    if(sortSelect.value === "low"){
      products.sort((a,b)=>a.price-b.price);
    }

    if(sortSelect.value === "high"){
      products.sort((a,b)=>b.price-a.price);
    }

    if(sortSelect.value === "rating"){
      products.sort((a,b)=>
        (b.rating || 4.8) - (a.rating || 4.8)
      );
    }
  }

  filteredProducts = products;
  renderProducts(filteredProducts);
}

/* FILTER DRAWER */

function openDrawer(){
  if(filterDrawer){
    filterDrawer.classList.add("active");
  }

  if(filterOverlay){
    filterOverlay.classList.add("active");
  }
}

function closeDrawer(){
  if(filterDrawer){
    filterDrawer.classList.remove("active");
  }

  if(filterOverlay){
    filterOverlay.classList.remove("active");
  }
}

if(openFilter){
  openFilter.addEventListener("click", openDrawer);
}

if(openFilterHero){
  openFilterHero.addEventListener("click", openDrawer);
}

if(closeFilter){
  closeFilter.addEventListener("click", closeDrawer);
}

if(filterOverlay){
  filterOverlay.addEventListener("click", closeDrawer);
}

if(applyFiltersBtn){
  applyFiltersBtn.addEventListener("click", ()=>{
    applyFilters();
    closeDrawer();
  });
}

if(clearFiltersBtn){
  clearFiltersBtn.addEventListener("click", ()=>{
    document.querySelectorAll(".filter-drawer input")
    .forEach(input=>{
      input.checked = false;
    });

    if(searchInput){
      searchInput.value = "";
    }

    if(sortSelect){
      sortSelect.value = "default";
    }

    applyFilters();
  });
}

document.querySelectorAll(".filter-drawer input")
.forEach(input=>{
  input.addEventListener("change", applyFilters);
});

/* SEARCH + SORT */

if(searchInput){
  searchInput.addEventListener("input", applyFilters);
}

if(sortSelect){
  sortSelect.addEventListener("change", applyFilters);
}

/* HERO SHOP BUTTON */

if(heroShopBtn){
  heroShopBtn.addEventListener("click", ()=>{
    const productsTop = document.getElementById("productsTop");

    if(productsTop){
      productsTop.scrollIntoView({
        behavior:"smooth"
      });
    }
  });
}

/* WISHLIST */

function toggleWishlist(index){
  const product = filteredProducts[index];

  const exists = wishlist.some(item =>
    item.name === product.name
  );

  if(exists){
    wishlist = wishlist.filter(item =>
      item.name !== product.name
    );
  }else{
    wishlist.push({
      name:product.name,
      price:"₹" + product.price,
      image:product.image
    });
  }

  localStorage.setItem(
    "wishlistItems",
    JSON.stringify(wishlist)
  );

  applyFilters();
}

/* CART */

function addToCart(index){
  const product = filteredProducts[index];

  const existing = cart.find(item =>
    item.name === product.name
  );

  if(existing){
    existing.qty++;
  }else{
    cart.push({
      name:product.name,
      price:product.price,
      priceText:"₹" + product.price,
      image:product.image,
      qty:1
    });
  }

  localStorage.setItem(
    "cartItems",
    JSON.stringify(cart)
  );

  updateCounts();
}

/* COUNTS */

function updateCounts(){
  const wishlistCount = document.getElementById("wishlistCount");
  const cartCount = document.getElementById("cartCount");

  if(wishlistCount){
    wishlistCount.innerText = wishlist.length;
  }

  if(cartCount){
    cartCount.innerText = cart.reduce(
      (sum,item)=>sum + item.qty,
      0
    );
  }
}

/* START */

loadProducts();
updateCounts();

function openProductDetails(id){
  localStorage.setItem("selectedProductId", id);
  window.location.href = "product-details.html";
}