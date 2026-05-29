/* ADMIN LOGIN */

const adminLoginForm =
document.getElementById(
"adminLoginForm"
);

if(adminLoginForm){

  adminLoginForm
  .addEventListener(
  "submit",
  (e)=>{

    e.preventDefault();

    const email =
    document
    .getElementById(
    "adminEmail"
    )
    .value
    .trim();

    const password =
    document
    .getElementById(
    "adminPassword"
    )
    .value
    .trim();

    const error =
    document
    .getElementById(
    "adminError"
    );

    /* ADMIN CREDENTIAL */

    const adminEmail =
    "admin@themadcolours.com";

    const adminPassword =
    "mad123";

    if(
      email === adminEmail &&
      password === adminPassword
    ){

      localStorage.setItem(
      "adminLoggedIn",
      "true"
      );

      error.innerText =
      "";

      document.body.style
      .opacity = "0";

      setTimeout(()=>{

        window.location.href =
        "admin-dashboard.html";

      },500);

    }else{

      error.innerText =
      "Invalid admin email or password.";

    }

  });
}

/* ADMIN PROTECTION */

if(
window.location.pathname
.includes(
"admin-dashboard"
)
){

  const isAdmin =
  localStorage.getItem(
  "adminLoggedIn"
  );

  if(
  isAdmin !== "true"
  ){

    window.location.href =
    "admin-login.html";
  }
}

/* ADMIN LOGOUT */

const adminLogoutBtn = document.getElementById("adminLogoutBtn");

if(adminLogoutBtn){
  adminLogoutBtn.addEventListener("click",()=>{
    localStorage.removeItem("adminLoggedIn");
    window.location.href = "admin-login.html";
  });
}

/* PRODUCTS MANAGEMENT */

/* BACKEND CONNECTED PRODUCTS MANAGEMENT */

const API_URL = "http://localhost:5000";

let adminProducts = [];

const adminProductGrid = document.getElementById("adminProductGrid");
const openProductModal = document.getElementById("openProductModal");
const closeProductModal = document.getElementById("closeProductModal");
const productModal = document.getElementById("productModal");
const productModalOverlay = document.getElementById("productModalOverlay");
const productForm = document.getElementById("productForm");

async function fetchAdminProducts(){
  if(!adminProductGrid){
    return;
  }

  try{
    const res = await fetch(`${API_URL}/products`);
    adminProducts = await res.json();
    renderAdminProducts();
  }catch(error){
    console.log(error);
    adminProductGrid.innerHTML = `
      <p style="color:#ff6b6b;">Backend not connected</p>
    `;
  }
}

function renderAdminProducts(){
  if(!adminProductGrid){
    return;
  }

  if(adminProducts.length === 0){
    adminProductGrid.innerHTML = `
      <div style="
        grid-column:1/-1;
        padding:40px;
        border-radius:24px;
        background:rgba(255,255,255,.05);
        color:#d4af37;
        text-align:center;">
        No products added yet
      </div>
    `;
    return;
  }

  adminProductGrid.innerHTML = adminProducts.map((product,index)=>`
    <div class="admin-product-card">
      <div class="admin-product-img" style="background-image:url('${product.image}')"></div>

      <div class="admin-product-info">
        <span>${product.category}</span>
        <h3>${product.name}</h3>
        <p>Price: ₹${product.price}</p>
        <p>MRP: ₹${product.mrp || product.price}</p>
        <p>Stock: ${product.stock}</p>
        <p>Sizes: ${product.sizes || "N/A"}</p>

        <div class="admin-product-actions">
          <button class="edit-product" onclick="editProduct(${index})">Edit</button>
          <button class="delete-product" onclick="deleteProduct('${product._id}')">Delete</button>
        </div>
      </div>
    </div>
  `).join("");
}

function openModal(){
  productModal.classList.add("active");
  productModalOverlay.classList.add("active");
}

function closeModal(){
  productModal.classList.remove("active");
  productModalOverlay.classList.remove("active");

  productForm.reset();
  document.getElementById("editIndex").value = "";
  document.getElementById("modalTitle").innerText = "Add Product";
}

if(openProductModal){
  openProductModal.addEventListener("click", openModal);
}

if(closeProductModal){
  closeProductModal.addEventListener("click", closeModal);
}

if(productModalOverlay){
  productModalOverlay.addEventListener("click", closeModal);
}

if(productForm){
  productForm.addEventListener("submit", async (e)=>{
    e.preventDefault();

    const editIndex = document.getElementById("editIndex").value;

    const productData = {
      name:document.getElementById("productName").value.trim(),
      category:document.getElementById("productCategory").value,
      price:Number(document.getElementById("productPrice").value),
      mrp:Number(document.getElementById("productMrp")?.value || document.getElementById("productPrice").value),
      stock:Number(document.getElementById("productStock").value),
      image:document.getElementById("productImage").value.trim(),
      sizes:document.getElementById("productSizes").value.trim(),
      description:document.getElementById("productDescription")?.value.trim() || "",
      rating:4.8
    };

    try{
      let res;

      if(editIndex === ""){
        res = await fetch(`${API_URL}/products`, {
          method:"POST",
          headers:{
            "Content-Type":"application/json"
          },
          body:JSON.stringify(productData)
        });
      }else{
        const productId = adminProducts[Number(editIndex)]._id;

        res = await fetch(`${API_URL}/products/${productId}`, {
          method:"PUT",
          headers:{
            "Content-Type":"application/json"
          },
          body:JSON.stringify(productData)
        });
      }

      const data = await res.json();

      if(data.success){
        closeModal();
        fetchAdminProducts();
        alert(data.message);
      }else{
        alert(data.message || "Something went wrong");
      }

    }catch(error){
      console.log(error);
      alert("Backend error. Check server.");
    }
  });
}

function editProduct(index){
  const product = adminProducts[index];

  document.getElementById("modalTitle").innerText = "Edit Product";
  document.getElementById("editIndex").value = index;

  document.getElementById("productName").value = product.name;
  document.getElementById("productCategory").value = product.category;
  document.getElementById("productPrice").value = product.price;
  document.getElementById("productStock").value = product.stock;
  document.getElementById("productImage").value = product.image;
  document.getElementById("productSizes").value = product.sizes || "";

  if(document.getElementById("productMrp")){
    document.getElementById("productMrp").value = product.mrp || product.price;
  }

  if(document.getElementById("productDescription")){
    document.getElementById("productDescription").value = product.description || "";
  }

  openModal();
}

async function deleteProduct(id){
  const confirmDelete = confirm("Delete this product?");

  if(!confirmDelete){
    return;
  }

  try{
    const res = await fetch(`${API_URL}/products/${id}`, {
      method:"DELETE"
    });

    const data = await res.json();

    if(data.success){
      fetchAdminProducts();
      alert("Product deleted");
    }else{
      alert("Delete failed");
    }

  }catch(error){
    console.log(error);
    alert("Backend error");
  }
}

fetchAdminProducts();