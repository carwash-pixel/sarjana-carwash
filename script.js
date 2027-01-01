
/* ==========================================
   SARJANA CARWASH
   SISTEM LAYANAN DAN PEMESANAN
   SUPABASE + WHATSAPP
========================================== */

// ==========================================
// KONFIGURASI
// ==========================================

const STORE_WHATSAPP = "6285895940919";

const SUPABASE_URL =
  "https://aefkdhokhcmsiugmggnx.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_I7C38k-pG8UNdNAuI5tyRg_yDOI8sbg";

// Membuat koneksi Supabase
let db = null;

if (window.supabase && window.supabase.createClient) {
  db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
  );
} else {
  console.error("Library Supabase belum dimuat.");
}

// ==========================================
// DATA LAYANAN
// ==========================================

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

// ==========================================
// DATA KERANJANG
// ==========================================

let cart = [];
let currentCategory = "semua";

// ==========================================
// FORMAT RUPIAH
// ==========================================

function formatRupiah(number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(number);
}

// ==========================================
// MENAMPILKAN LAYANAN
// ==========================================

function renderProducts(data = products) {
  const container = document.getElementById("product-list");

  if (!container) return;

  if (data.length === 0) {
    container.innerHTML = "<p>Layanan tidak ditemukan.</p>";
    return;
  }

  container.innerHTML = data.map(product => `
    <div class="product-card">
      <div class="product-image">${product.image}</div>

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

// ==========================================
// FILTER KATEGORI
// ==========================================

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

// ==========================================
// PENCARIAN LAYANAN
// ==========================================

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

// ==========================================
// TAMBAH KE KERANJANG
// ==========================================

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

// ==========================================
// HAPUS LAYANAN
// ==========================================

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  updateCart();
}

// ==========================================
// UBAH JUMLAH PESANAN
// ==========================================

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

// ==========================================
// HITUNG TOTAL
// ==========================================

function getCartTotal() {
  return cart.reduce((total, item) => {
    return total + item.price * item.quantity;
  }, 0);
}

// ==========================================
// UPDATE KERANJANG
// ==========================================

function updateCart() {
  const container = document.getElementById("cart-items");
  const count = document.getElementById("cart-count");
  const total = document.getElementById("cart-total");

  const totalItems = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  if (count) {
    count.textContent = totalItems;
  }

  if (total) {
    total.textContent = formatRupiah(getCartTotal());
  }

  if (!container) return;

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

// ==========================================
// BUKA DAN TUTUP KERANJANG
// ==========================================

function toggleCart() {
  const panel = document.getElementById("cart-panel");
  const overlay = document.getElementById("cart-overlay");

  if (panel) panel.classList.toggle("open");
  if (overlay) overlay.classList.toggle("show");
}

// ==========================================
// CHECKOUT
// ==========================================

function checkout() {
  if (cart.length === 0) {
    alert("Keranjang masih kosong!");
    return;
  }

  const modal = document.getElementById("checkout-modal");

  if (modal) {
    modal.classList.add("show");
  }
}

function closeCheckout() {
  const modal = document.getElementById("checkout-modal");

  if (modal) {
    modal.classList.remove("show");
  }
}

// ==========================================
// MEMBUAT PESAN WHATSAPP
// ==========================================

function createWhatsAppMessage(data, orderId) {
  let message = `
*PESANAN SARJANA CARWASH*

Nomor Pesanan: ${orderId}

Nama: ${data.customer_name}
WhatsApp: ${data.phone}
Kendaraan: ${data.vehicle_name}
Nomor Polisi: ${data.vehicle_plate}

*DAFTAR LAYANAN*
`;

  data.items.forEach(item => {
    message += `
- ${item.name}
  Jumlah: ${item.quantity}
  Harga: ${formatRupiah(item.price)}
  Subtotal: ${formatRupiah(item.price * item.quantity)}
`;
  });

  message += `
*TOTAL PEMBAYARAN: ${formatRupiah(data.total)}*

Metode Pembayaran: ${data.payment_method}
Catatan: ${data.notes || "-"}

Mohon konfirmasi pesanan saya.

Terima kasih.
`;

  return message;
}

// ==========================================
// KIRIM PESANAN KE SUPABASE DAN WHATSAPP
// ==========================================

async function sendOrder(event) {
  event.preventDefault();

  if (cart.length === 0) {
    alert("Keranjang masih kosong!");
    return;
  }

  if (!db) {
    alert(
      "Koneksi Supabase belum tersedia. " +
      "Periksa library Supabase di index.html."
    );
    return;
  }

  const name = document.getElementById("customer-name").value.trim();
  const phone = document.getElementById("customer-phone").value.trim();
  const vehicle = document.getElementById("vehicle-name").value.trim();
  const plate = document.getElementById("vehicle-plate").value.trim();
  const payment = document.getElementById("payment-method").value;
  const notes = document.getElementById("notes").value.trim();

  if (!name || !phone || !vehicle || !plate) {
    alert("Mohon lengkapi data pemesanan!");
    return;
  }

  // Membuka tab WhatsApp dari interaksi pengguna
  // agar tidak terhalang pemblokir pop-up browser.
  const whatsappWindow = window.open("about:blank", "_blank");

  const submitButton = document.querySelector(
    '#checkout-form button[type="submit"]'
  );

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = "Menyimpan Pesanan...";
  }

  const orderData = {
    customer_name: name,
    phone: phone,
    vehicle_name: vehicle,
    vehicle_plate: plate,
    payment_method: payment,
    items: cart.map(item => ({
      id: item.id,
      name: item.name,
      quantity: item.quantity,
      price: item.price
    })),
    total: getCartTotal(),
    status: "pending",
    payment_status: "unpaid",
    notes: notes
  };

  try {
    const { data, error } = await db
      .from("orders")
      .insert([orderData])
      .select("id")
      .single();

    if (error) {
      throw error;
    }

    const orderId = data.id;

    const message = createWhatsAppMessage(
      orderData,
      orderId
    );

    const whatsappURL =
      "https://wa.me/" +
      STORE_WHATSAPP +
      "?text=" +
      encodeURIComponent(message);

    if (whatsappWindow && !whatsappWindow.closed) {
      whatsappWindow.location.href = whatsappURL;
    } else {
      window.location.href = whatsappURL;
    }

    alert(
      "PESANAN BERHASIL DISIMPAN!\n\n" +
      "Nomor Pesanan: " + orderId +
      "\n\nSilakan lanjutkan konfirmasi melalui WhatsApp."
    );

    cart = [];
    updateCart();
    closeCheckout();

    const checkoutForm = document.getElementById("checkout-form");

    if (checkoutForm) {
      checkoutForm.reset();
    }

  } catch (error) {
    console.error("Gagal menyimpan pesanan:", error);

    if (whatsappWindow && !whatsappWindow.closed) {
      whatsappWindow.close();
    }

    alert(
      "PESANAN BELUM BERHASIL DISIMPAN.\n\n" +
      "Pesan kesalahan: " +
      (error.message || "Kesalahan tidak diketahui") +
      "\n\nSilakan periksa koneksi Supabase."
    );

  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = "Kirim Pesanan WhatsApp";
    }
  }
}

// ==========================================
// INISIALISASI WEBSITE
// ==========================================

document.addEventListener("DOMContentLoaded", function() {
  renderProducts();
  updateCart();

  const checkoutForm = document.getElementById("checkout-form");

  if (checkoutForm) {
    checkoutForm.addEventListener("submit", sendOrder);
  }

  console.log("SARJANA CARWASH berhasil dimuat.");
});
