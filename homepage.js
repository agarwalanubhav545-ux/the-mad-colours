let cart = JSON.parse(localStorage.getItem("cartItems")) || [];
let wishlist = JSON.parse(localStorage.getItem("wishlistItems")) || [];

/* ELEMENTS */

const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const cartBtn = document.getElementById("cartBtn");
const closeCartBtn = document.getElementById("closeCartBtn");

const profileBtn = document.getElementById("profileBtn");
const profileMenu = document.getElementById("profileMenu");
const logoutBtn = document.getElementById("logoutBtn");

const wishlistBtn = document.getElementById("wishlistBtn");
const wishlistCountText = document.getElementById("wishlistCount");

const searchInput = document.getElementById("searchInput");
const shopBtn = document.getElementById("shopBtn");
const aboutBtn = document.getElementById("aboutBtn");

/* HERO SLIDER */

const slides = document.querySelectorAll(".hero-slide");
const dotsContainer = document.getElementById("sliderDots");
const prevSlideBtn = document.getElementById("prevSlide");
const nextSlideBtn = document.getElementById("nextSlide");

let currentSlide = 0;
let slideTimer;

slides.forEach((slide,index)=>{
  const dot = document.createElement("button");
  dot.classList.add("slider-dot");

  if(index === 0){
    dot.classList.add("active");
  }

  dot.addEventListener("click", ()=>{
    showSlide(index);
    restartSlider();
  });

  dotsContainer.appendChild(dot);
});

const dots = document.querySelectorAll(".slider-dot");

function showSlide(index){
  slides[currentSlide].classList.remove("active");
  dots[currentSlide].classList.remove("active");

  currentSlide = index;

  slides[currentSlide].classList.add("active");
  dots[currentSlide].classList.add("active");
}

function nextSlide(){
  let next = currentSlide + 1;

  if(next >= slides.length){
    next = 0;
  }

  showSlide(next);
}

function prevSlide(){
  let prev = currentSlide - 1;

  if(prev < 0){
    prev = slides.length - 1;
  }

  showSlide(prev);
}

if(nextSlideBtn){
  nextSlideBtn.addEventListener("click", ()=>{
    nextSlide();
    restartSlider();
  });
}

if(prevSlideBtn){
  prevSlideBtn.addEventListener("click", ()=>{
    prevSlide();
    restartSlider();
  });
}

function startSlider(){
  slideTimer = setInterval(()=>{
    nextSlide();
  },4000);
}

function restartSlider(){
  clearInterval(slideTimer);
  startSlider();
}

startSlider();

/* CART DRAWER */

function openCart(){
  cartDrawer.classList.add("active");
  cartOverlay.classList.add("active");
}

function closeCart(){
  cartDrawer.classList.remove("active");
  cartOverlay.classList.remove("active");
}

if(cartBtn){
  cartBtn.addEventListener("click", openCart);
}

if(closeCartBtn){
  closeCartBtn.addEventListener("click", closeCart);
}

if(cartOverlay){
  cartOverlay.addEventListener("click", closeCart);
}

/* ADD TO CART */

document.querySelectorAll(".add-cart-btn").forEach(button=>{
  button.addEventListener("click", function(){
    addToCart(this);
  });
});

function addToCart(button){
  const card = button.closest(".product-card");

  const name = card.querySelector("h3").innerText;
  const priceText = card.querySelector("p").innerText;
  const price = Number(priceText.replace("₹","").replace(",",""));
  const imageClass = card.querySelector(".product-image").classList[1];

  const existing = cart.find(item => item.name === name);

  if(existing){
    existing.qty++;
  }else{
    cart.push({
      name,
      price,
      priceText,
      imageClass,
      qty:1
    });
  }

  saveCart();
  updateCart();
  openCart();
  showToast("Added to cart");
}

function saveCart(){
  localStorage.setItem("cartItems", JSON.stringify(cart));
}

function updateCart(){
  const cartItems = document.getElementById("cartItems");
  const cartCount = document.getElementById("cartCount");
  const cartTotal = document.getElementById("cartTotal");

  let totalItems = 0;
  let totalPrice = 0;

  cart.forEach(item=>{
    totalItems += item.qty;
    totalPrice += item.price * item.qty;
  });

  if(cartCount){
    cartCount.innerText = totalItems;
  }

  if(cartTotal){
    cartTotal.innerText = "₹" + totalPrice.toLocaleString("en-IN");
  }

  if(!cartItems){
    return;
  }

  if(cart.length === 0){
    cartItems.innerHTML = `
      <p class="empty-cart">
        Your luxury bag is empty.
      </p>
    `;
    return;
  }

  cartItems.innerHTML = cart.map((item,index)=>`
    <div class="cart-item">
      <div class="cart-thumb"></div>

      <div class="cart-info">
        <h4>${item.name}</h4>
        <p>${item.priceText}</p>

        <div class="qty-row">
          <button type="button" onclick="changeQty(${index}, -1)">−</button>
          <span>${item.qty}</span>
          <button type="button" onclick="changeQty(${index}, 1)">+</button>
        </div>

        <button type="button" class="remove-btn" onclick="removeItem(${index})">
          Remove
        </button>
      </div>
    </div>
  `).join("");
}

function changeQty(index, amount){
  cart[index].qty += amount;

  if(cart[index].qty <= 0){
    cart.splice(index,1);
  }

  saveCart();
  updateCart();
}

function removeItem(index){
  cart.splice(index,1);
  saveCart();
  updateCart();
}

/* WISHLIST */

function saveWishlist(){
  localStorage.setItem("wishlistItems", JSON.stringify(wishlist));
}

function updateWishlistCount(){
  if(wishlistCountText){
    wishlistCountText.innerText = wishlist.length;
  }
}

document.querySelectorAll(".heart-btn").forEach(button=>{
  const card = button.closest(".product-card");
  const name = card.querySelector("h3").innerText;

  if(wishlist.some(item => item.name === name)){
    button.classList.add("active");
    button.innerText = "♥";
  }

  button.addEventListener("click", function(){
    toggleWishlist(this);
  });
});

function toggleWishlist(button){
  const card = button.closest(".product-card");

  const name = card.querySelector("h3").innerText;
  const price = card.querySelector("p").innerText;
  const imageClass = card.querySelector(".product-image").classList[1];

  const exists = wishlist.find(item => item.name === name);

  if(exists){
    wishlist = wishlist.filter(item => item.name !== name);

    button.classList.remove("active");
    button.innerText = "♡";

    showToast("Removed from wishlist");
  }else{
    wishlist.push({
      name,
      price,
      imageClass
    });

    button.classList.add("active");
    button.innerText = "♥";

    showToast("Added to wishlist");
  }

  saveWishlist();
  updateWishlistCount();
}

if(wishlistBtn){
  wishlistBtn.addEventListener("click", ()=>{
    window.location.href = "wishlist.html";
  });
}

/* PROFILE */

if(profileBtn && profileMenu){
  profileBtn.addEventListener("click", function(event){
    event.stopPropagation();
    profileMenu.classList.toggle("active");
  });

  document.addEventListener("click", ()=>{
    profileMenu.classList.remove("active");
  });

  profileMenu.addEventListener("click", function(event){
    event.stopPropagation();
  });
}

if(logoutBtn){
  logoutBtn.addEventListener("click", ()=>{
    localStorage.clear();
    window.location.href = "login.html";
  });
}

/* SEARCH */

if(searchInput){
  searchInput.addEventListener("input", function(){
    const value = this.value.toLowerCase();
    const products = document.querySelectorAll(".product-card");

    products.forEach(product=>{
      const name = product.querySelector("h3").innerText.toLowerCase();

      product.style.display = name.includes(value) ? "block" : "none";
    });
  });
}

/* SCROLL BUTTONS */

if(shopBtn){
  shopBtn.addEventListener("click", ()=>{
    document.getElementById("products").scrollIntoView({
      behavior:"smooth"
    });
  });
}

if(aboutBtn){
  aboutBtn.addEventListener("click", ()=>{
    document.getElementById("about").scrollIntoView({
      behavior:"smooth"
    });
  });
}

/* PRODUCT DETAILS CLICK */

document.querySelectorAll(".product-card").forEach(card=>{
  card.addEventListener("click", function(event){
    if(
      event.target.classList.contains("add-cart-btn") ||
      event.target.classList.contains("heart-btn") ||
      event.target.tagName === "BUTTON"
    ){
      return;
    }

    const name = card.querySelector("h3").innerText;
    const price = card.querySelector("p").innerText;
    const imageClass = card.querySelector(".product-image").classList[1];

    localStorage.setItem("selectedProduct", JSON.stringify({
      name,
      price,
      imageClass
    }));

    window.location.href = "product-details.html";
  });
});

/* SCROLL REVEAL */

const revealElements = document.querySelectorAll(".reveal");

function revealOnScroll(){
  revealElements.forEach(element=>{
    const windowHeight = window.innerHeight;
    const elementTop = element.getBoundingClientRect().top;

    if(elementTop < windowHeight - 100){
      element.classList.add("active");
    }
  });
}

window.addEventListener("scroll", revealOnScroll);
revealOnScroll();

/* TOAST */

function showToast(message){
  const toast = document.createElement("div");

  toast.innerText = message;
  toast.classList.add("toast-pop");

  toast.style.position = "fixed";
  toast.style.bottom = "28px";
  toast.style.right = "28px";
  toast.style.background = "#d4af37";
  toast.style.color = "#050505";
  toast.style.padding = "14px 22px";
  toast.style.borderRadius = "999px";
  toast.style.fontWeight = "800";
  toast.style.zIndex = "99999";
  toast.style.boxShadow = "0 14px 40px rgba(0,0,0,.4)";

  document.body.appendChild(toast);

  setTimeout(()=>{
    toast.remove();
  },1800);
}

/* INIT */

updateCart();
updateWishlistCount();

const scheduleVideoBtn = document.getElementById("scheduleVideoBtn");

if(scheduleVideoBtn){
  scheduleVideoBtn.addEventListener("click", ()=>{
    window.location.href = "video-schedule.html";
  });
}

const instaVideo = document.querySelector(".insta-video");

if(instaVideo){
  instaVideo.muted = true;
  instaVideo.loop = true;
  instaVideo.play().catch(()=>{
    console.log("Autoplay blocked until user interaction.");
  });
}

/* LUXURY LOADER */

window.addEventListener("load",()=>{

  const loader =
  document.getElementById(
  "luxuryLoader"
  );

  setTimeout(()=>{

    loader.classList.add(
    "hide"
    );

  },2500);

});

/* WHATSAPP FLOAT ANIMATION */

const whatsappBtn =
document.querySelector(
".whatsapp-float"
);

if(whatsappBtn){

  whatsappBtn.style.opacity = "0";
  whatsappBtn.style.transform =
  "translateY(100px)";

  setTimeout(()=>{

    whatsappBtn.style.transition =
    ".8s ease";

    whatsappBtn.style.opacity =
    "1";

    whatsappBtn.style.transform =
    "translateY(0)";

  },3000);

  let lastScroll = 0;

  window.addEventListener(
  "scroll",
  ()=>{

    const currentScroll =
    window.pageYOffset;

    if(currentScroll >
    lastScroll){

      whatsappBtn.style.bottom =
      "-100px";

    }else{

      whatsappBtn.style.bottom =
      "26px";
    }

    lastScroll =
    currentScroll;
  });
}

/* TRENDING REEL SLIDER */

const trendTrack = document.getElementById("trendTrack");
const trendPrev = document.getElementById("trendPrev");
const trendNext = document.getElementById("trendNext");

if(trendTrack && trendPrev && trendNext){

  trendNext.addEventListener("click", ()=>{
    trendTrack.scrollBy({
      left:360,
      behavior:"smooth"
    });
  });

  trendPrev.addEventListener("click", ()=>{
    trendTrack.scrollBy({
      left:-360,
      behavior:"smooth"
    });
  });

  setInterval(()=>{
    if(trendTrack.scrollLeft + trendTrack.clientWidth >= trendTrack.scrollWidth - 5){
      trendTrack.scrollTo({
        left:0,
        behavior:"smooth"
      });
    }else{
      trendTrack.scrollBy({
        left:360,
        behavior:"smooth"
      });
    }
  },3500);
}

/* PREMIUM REVIEWS CAROUSEL */

const reviewTrack = document.getElementById("reviewTrack");
const reviewPrev = document.getElementById("reviewPrev");
const reviewNext = document.getElementById("reviewNext");

if(reviewTrack && reviewPrev && reviewNext){

  reviewNext.addEventListener("click", ()=>{
    reviewTrack.scrollBy({
      left:380,
      behavior:"smooth"
    });
  });

  reviewPrev.addEventListener("click", ()=>{
    reviewTrack.scrollBy({
      left:-380,
      behavior:"smooth"
    });
  });

  setInterval(()=>{
    if(reviewTrack.scrollLeft + reviewTrack.clientWidth >= reviewTrack.scrollWidth - 5){
      reviewTrack.scrollTo({
        left:0,
        behavior:"smooth"
      });
    }else{
      reviewTrack.scrollBy({
        left:380,
        behavior:"smooth"
      });
    }
  },4200);
}

/* LUXURY CURSOR */

const luxuryCursor = document.getElementById("luxuryCursor");

if(luxuryCursor){
  window.addEventListener("mousemove",(e)=>{
    luxuryCursor.style.left = e.clientX + "px";
    luxuryCursor.style.top = e.clientY + "px";
  });

  document.querySelectorAll("a, button, .product-card, .category-card, .trend-card").forEach(item=>{
    item.addEventListener("mouseenter",()=>{
      luxuryCursor.classList.add("active");
    });

    item.addEventListener("mouseleave",()=>{
      luxuryCursor.classList.remove("active");
    });
  });
}

/* SCROLL PROGRESS BAR */

const scrollProgress = document.getElementById("scrollProgress");

window.addEventListener("scroll",()=>{
  const scrollTop = window.scrollY;
  const docHeight = document.body.scrollHeight - window.innerHeight;
  const progress = (scrollTop / docHeight) * 100;

  if(scrollProgress){
    scrollProgress.style.width = progress + "%";
  }
});

/* SMART SEARCH SUGGESTIONS */

const searchSuggestions = document.getElementById("searchSuggestions");

const searchData = [
  { name:"New Born Soft Set", page:"newborn.html", type:"New Borns" },
  { name:"New Born Romper", page:"newborn.html", type:"New Borns" },
  { name:"Boys Denim Jeans", page:"boys.html", type:"Boys" },
  { name:"Boys Graphic T-Shirt", page:"boys.html", type:"Boys" },
  { name:"Girls Floral Top", page:"girls.html", type:"Girls" },
  { name:"Girls Jeans", page:"girls.html", type:"Girls" },
  { name:"Girls Suit Set", page:"girls.html", type:"Girls" },
  { name:"Women Satin Top", page:"women.html", type:"Women" },
  { name:"Women Dresses", page:"women.html", type:"Women" },
  { name:"Live Video Shopping", page:"#videoShopping", type:"Service" },
  { name:"Instagram Reels", page:"#instagramFeed", type:"Instagram" }
];

if(searchInput && searchSuggestions){
  searchInput.addEventListener("input",()=>{
    const value = searchInput.value.toLowerCase().trim();

    if(value.length === 0){
      searchSuggestions.classList.remove("active");
      searchSuggestions.innerHTML = "";
      return;
    }

    const filtered = searchData.filter(item =>
      item.name.toLowerCase().includes(value) ||
      item.type.toLowerCase().includes(value)
    );

    if(filtered.length === 0){
      searchSuggestions.innerHTML = `
        <div class="suggestion-item">
          No results found
          <span>Try Girls, Boys, Women</span>
        </div>
      `;
      searchSuggestions.classList.add("active");
      return;
    }

    searchSuggestions.innerHTML = filtered.map(item=>`
      <div class="suggestion-item" data-page="${item.page}">
        ${item.name}
        <span>${item.type}</span>
      </div>
    `).join("");

    searchSuggestions.classList.add("active");
  });

  searchSuggestions.addEventListener("click",(e)=>{
    const item = e.target.closest(".suggestion-item");

    if(!item || !item.dataset.page){
      return;
    }

    const page = item.dataset.page;

    if(page.startsWith("#")){
      const section = document.querySelector(page);

      if(section){
        section.scrollIntoView({behavior:"smooth"});
        searchSuggestions.classList.remove("active");
      }
    }else{
      window.location.href = page;
    }
  });

  document.addEventListener("click",(e)=>{
    if(!e.target.closest(".search-wrapper")){
      searchSuggestions.classList.remove("active");
    }
  });
}