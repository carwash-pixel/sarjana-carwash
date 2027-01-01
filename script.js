alert("SCRIPT SARJANA CARWASH BERHASIL DIBACA");
/* ==========================================
   SARJANA CARWASH
   SISTEM LAYANAN DAN PEMESANAN
   VERSI PERBAIKAN
========================================== */

// NOMOR WHATSAPP ADMIN
const STORE_WHATSAPP = "6285895940919";

// DATA LAYANAN
const products = [
  {
    id: 1,
    name: "Cuci Motor Reguler",
    category: "motor",
    description: "Cuci body, roda, dan pengeringan motor.",
    price: 15000,
    image: "🏍️"
  },
  {
    id: 2,
    name: "Cuci Motor Premium",
    category: "motor",
    description: "Cuci lengkap dengan pembersihan detail.",
    price: 25000,
    image: "🛵"
  },
  {
    id: 3,
    name: "Cuci Mobil Reguler",
    category: "mobil",
    description: "Cuci body, kaca, ban, dan pengeringan.",
    price: 40000,
    image: "🚗"
  },
  {
    id: 4,
    name: "Cuci Mobil Premium",
    category: "mobil",
    description: "Pembersihan interior dan eksterior.",
    price: 65000,
    image: "🚙"
  }
];

// DATA KERANJANG
let cart = [];
let currentCategory = "semua";

// FORMAT RUPIAH
function formatRupiah(number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(number);
}

// MENAMPILKAN LAYANAN
function renderProducts(data = products) {
  const container = document.getElementById("product-list");

  if (!container) return;

  if (data.length === 0) {
    container.innerHTML =
      "<p>Layanan tidak ditemukan.</p>";
    return;
  }

  container.innerHTML = data.map(product => `
    <div class="product-card">

      <div class="product-image">
        ${product.image}
      </div>

      <h3>${product.name}</h3>

      <p>${product.description}</p>

      <small>
        ${product.category === "motor"
          ? "🏍️ Sepeda Motor"
          : "🚗 Mobil"}
      </small>

      <span class="price">
        ${formatRupiah(product.price)}
      </span>

      <button
        type="button"
        class="btn-primary full"
        onclick="addToCart(${product.id})">
        + Pilih Layanan
      </button>

    </div>
  `).join("");
}

// FILTER KATEGORI
function filterMenu(category, button) {
  currentCategory = category;

  document.querySelectorAll(".filter").forEach(item => {
    item.classList.remove("active");
  });

  if (button) {
    button.classList.add("active");
  }

  searchMenu();
}

// PENCARIAN LAYANAN
function searchMenu() {
  const searchInput = document.getElementById("search");

  const keyword = searchInput
    ? searchInput.value.toLowerCase().trim()
    : "";

  const filtered = products.filter(product => {

    const matchCategory =
      currentCategory === "semua" ||
      product.category === currentCategory;

    const matchKeyword =
      product.name.toLowerCase().includes(keyword) ||
      product.description.toLowerCase().includes(keyword);

    return matchCategory && matchKeyword;
  });

  renderProducts(filtered);
}

// TAMBAH KE KERANJANG
function addToCart(id) {

  const product = products.find(item => item.id === id);

  if (!product) {
    alert("Layanan tidak ditemukan!");
    return;
  }

  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      ...product,
      quantity: 1
    });
  }

  updateCart();

  alert(product.name + " berhasil ditambahkan ke keranjang!");

}

// HAPUS LAYANAN
function removeFromCart(id) {

  cart = cart.filter(item => item.id !== id);

  updateCart();

}

// UBAH JUMLAH PESANAN
function changeQuantity(id, amount) {

  const item = cart.find(product => product.id === id);

  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    removeFromCart(id);
  } else {
    updateCart();
  }

}

// HITUNG TOTAL HARGA
function getCartTotal() {

  return cart.reduce((total, item) => {
    return total + item.price * item.quantity;
  }, 0);

}

// UPDATE KERANJANG
function updateCart() {

  const container = document.getElementById("cart-items");
  const count = document.getElementById("cart-count");
  const total = document.getElementById("cart-total");

  if (!container || !count || !total) return;

  const totalItems = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  count.textContent = totalItems;

  total.textContent = formatRupiah(getCartTotal());

  if (cart.length === 0) {

    container.innerHTML = `
      <p style="
        text-align:center;
        padding:35px 5px;
        color:#82796f">
        Keranjang masih kosong.
      </p>
    `;

    return;
  }

  container.innerHTML = cart.map(item => `

    <div style="
      display:flex;
      justify-content:space-between;
      align-items:center;
      gap:10px;
      padding:15px 0;
      border-bottom:1px solid #eee;
    ">

      <div>
        <b>${item.name}</b>

        <p>${formatRupiah(item.price)}</p>

        <div style="margin-top:8px">

          <button
            type="button"
            onclick="changeQuantity(${item.id},-1)">
            −
          </button>

          <span style="padding:0 10px">
            ${item.quantity}
          </span>

          <button
            type="button"
            onclick="changeQuantity(${item.id},1)">
            +
          </button>

        </div>
      </div>

      <button
        type="button"
        onclick="removeFromCart(${item.id})"
        style="
          border:0;
          background:#f8e9e9;
          padding:8px;
          border-radius:8px">
        Hapus
      </button>

    </div>

  `).join("");

}

// BUKA DAN TUTUP KERANJANG
function toggleCart() {

  document.getElementById("cart-panel")
    .classList.toggle("open");

  document.getElementById("cart-overlay")
    .classList.toggle("show");

}

// BUKA CHECKOUT
function checkout() {

  if (cart.length === 0) {
    alert("Keranjang masih kosong!");
    return;
  }

  document.getElementById("checkout-modal")
    .classList.add("show");

}

// TUTUP CHECKOUT
function closeCheckout() {

  document.getElementById("checkout-modal")
    .classList.remove("show");

}

// KIRIM PESANAN KE WHATSAPP
function sendOrder(event) {

  event.preventDefault();

  if (cart.length === 0) {
    alert("Keranjang masih kosong!");
    return;
  }

  const name = document
    .getElementById("customer-name").value.trim();

  const phone = document
    .getElementById("customer-phone").value.trim();

  const vehicle = document
    .getElementById("vehicle-name").value.trim();

  const plate = document
    .getElementById("vehicle-plate").value.trim();

  const payment = document
    .getElementById("payment-method").value;

  const notes = document
    .getElementById("notes").value.trim();

  if (!name || !phone || !vehicle || !plate) {
    alert("Mohon lengkapi data pemesanan!");
    return;
  }

  let message = `
*PESANAN SARJANA CARWASH*

Nama: ${name}
WhatsApp: ${phone}
Kendaraan: ${vehicle}
Nomor Polisi: ${plate}

*DAFTAR LAYANAN*
`;

  cart.forEach(item => {

    message += `
- ${item.name}
  Jumlah: ${item.quantity}
  Harga: ${formatRupiah(item.price)}
  Subtotal: ${formatRupiah(item.price * item.quantity)}
`;

  });

  message += `
*TOTAL PEMBAYARAN: ${formatRupiah(getCartTotal())}*

Metode Pembayaran: ${payment}
Catatan: ${notes || "-"}

Mohon konfirmasi pesanan saya.

Terima kasih.
`;

  const whatsappURL =
    "https://wa.me/" +
    STORE_WHATSAPP +
    "?text=" +
    encodeURIComponent(message);

  window.open(whatsappURL, "_blank");

}

// INISIALISASI WEBSITE
document.addEventListener("DOMContentLoaded", function() {

  renderProducts();

  updateCart();

  const checkoutForm =
    document.getElementById("checkout-form");

  if (checkoutForm) {
    checkoutForm.addEventListener("submit", sendOrder);
  }

  console.log("SARJANA CARWASH berhasil dimuat.");

});
```