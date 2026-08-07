const API_URL = "http://localhost:5000";

const productForm = document.getElementById("productForm");
const productsList = document.getElementById("productsList");
const productId = document.getElementById("productId");

let allProducts = [];

function showToast(message, type = "success") {
  const oldToast = document.querySelector(".toast");
  if (oldToast) oldToast.remove();

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerText = message;
  document.body.appendChild(toast);

  setTimeout(() => toast.remove(), 2200);
}

productForm.addEventListener("submit", async function (e) {
  e.preventDefault();

  const id = productId.value;

  const productData = {
    name: document.getElementById("productName").value,
    category: document.getElementById("productCategory").value,
    price: Number(document.getElementById("productPrice").value),
    mrp: Number(document.getElementById("productMrp").value || 0),
    stock: Number(document.getElementById("productStock").value),
    image: document.getElementById("productImage").value,
    sizes: document.getElementById("productSizes").value,
   description: document.getElementById("productDescription").value,
badge: document.getElementById("productBadge").value || "NEW",
rating: Number(document.getElementById("productRating").value || 4.8),
featured: document.getElementById("productFeatured").checked
  };

  try {
    const url = id ? `${API_URL}/products/${id}` : `${API_URL}/products`;
    const method = id ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(productData)
    });

    const data = await res.json();

    if (data.success) {
      showToast(id ? "Product Updated 🎉" : "Product Added 🎉", "success");
      productForm.reset();
      productId.value = "";
      loadProducts();
    } else {
      showToast("Save failed", "error");
    }
  } catch (error) {
    console.log(error);
    showToast("Backend error", "error");
  }
});

async function loadProducts() {
  try {
    const res = await fetch(`${API_URL}/products`);
    allProducts = await res.json();

    if (!allProducts || allProducts.length === 0) {
      productsList.innerHTML = `<p class="empty-text">No products added yet</p>`;
      return;
    }

    productsList.innerHTML = allProducts.map(product => `
      <div class="product-card">
        <img src="${product.image}" alt="${product.name}">
        <div class="product-content">
          <h3>${product.name}</h3>
          <div class="product-price">₹${product.price}</div>
          <div class="product-meta">${product.category || ""}</div>
          <div class="product-meta">Stock: ${product.stock || 0}</div>
          <div class="product-meta">Badge: ${product.badge || "NEW"}</div>
<div class="product-meta">Rating: ${product.rating || 4.8} ★</div>
<div class="product-meta">${product.featured ? "✅ Homepage Featured" : "Not Featured"}</div>

          <div style="display:flex; gap:10px; margin-top:18px;">
            <button type="button" onclick="editProductById('${product._id}')"
              style="flex:1;height:45px;border:none;border-radius:12px;background:#d4af37;font-weight:700;cursor:pointer;">
              Edit
            </button>

            <button type="button" onclick="deleteProduct('${product._id}')"
              style="flex:1;height:45px;border:none;border-radius:12px;background:#ff4d4d;color:white;font-weight:700;cursor:pointer;">
              Delete
            </button>
          </div>
        </div>
      </div>
    `).join("");
  } catch (error) {
    console.log(error);
    productsList.innerHTML = `<p class="empty-text">Backend not connected</p>`;
  }
}

function editProductById(id) {
  const product = allProducts.find(p => p._id === id);

  if (!product) {
    showToast("Product not found", "error");
    return;
  }

  productId.value = product._id;
  document.getElementById("productName").value = product.name || "";
  document.getElementById("productCategory").value = product.category || "";
  document.getElementById("productPrice").value = product.price || "";
  document.getElementById("productMrp").value = product.mrp || "";
  document.getElementById("productStock").value = product.stock || "";
  document.getElementById("productImage").value = product.image || "";
  document.getElementById("productSizes").value = product.sizes || "";
  document.getElementById("productDescription").value = product.description || "";
  document.getElementById("productBadge").value = product.badge || "NEW";
document.getElementById("productRating").value = product.rating || 4.8;
document.getElementById("productFeatured").checked = Boolean(product.featured);

  document.getElementById("productName").focus();
  showToast("Edit mode enabled", "success");
}

async function deleteProduct(id) {
  if (!confirm("Delete this product?")) return;

  try {
    const res = await fetch(`${API_URL}/products/${id}`, {
      method: "DELETE"
    });

    const data = await res.json();

    if (data.success) {
      showToast("Product Deleted ✅", "success");
      loadProducts();
    } else {
      showToast("Delete failed", "error");
    }
  } catch (error) {
    console.log(error);
    showToast("Backend error", "error");
  }
}

loadProducts();