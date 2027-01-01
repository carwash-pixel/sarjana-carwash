/* ==========================================
   SARJANA CARWASH - ADMIN
========================================== */

const SUPABASE_URL =
  "https://aefkdhokhcmsiugmggnx.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_I7C38k-pG8UNdNAuI5tyRg_yDOI8sbg";

// GANTI DENGAN EMAIL AKUN ADMIN SUPABASE ANDA
const ADMIN_EMAIL = "sarjanacarwash10@gmail.com";

const adminDB = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

const $ = id => document.getElementById(id);

function rupiah(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(Number(value || 0));
}

function safe(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function showMessage(element, message, color = "red") {
  element.textContent = message;
  element.style.color = color;
}

// ==========================================
// LOGIN
// ==========================================

$("login-form").addEventListener("submit", async event => {
  event.preventDefault();

  const username = $("admin-username").value.trim();
  const password = $("admin-password").value;

  if (username.toLowerCase() !== "admin") {
  showMessage($("login-message"), "Username harus admin.");
  return;
}

  if (
    !ADMIN_EMAIL ||
    ADMIN_EMAIL === "sarjanacarwash10@gmail.com"
  ) {
    showMessage(
      $("login-message"),
      "Email admin belum diisi pada admin.js."
    );
    return;
  }

  showMessage($("login-message"), "Memeriksa akun...", "#795638");

  const { data, error } = await adminDB.auth.signInWithPassword({
    email: ADMIN_EMAIL,
    password
  });

  if (error) {
    showMessage(
      $("login-message"),
      "Login gagal: " + error.message
    );
    return;
  }

  const { data: admin, error: adminError } = await adminDB
    .from("admin_users")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (adminError || !admin) {
    await adminDB.auth.signOut();
    showMessage(
      $("login-message"),
      "Akun ini belum terdaftar sebagai admin."
    );
    return;
  }

  $("login-section").classList.add("admin-hidden");
  $("dashboard-section").classList.remove("admin-hidden");

  await loadDashboard();
});

// ==========================================
// PERIKSA SESI ADMIN
// ==========================================

async function checkSession() {
  const { data } = await adminDB.auth.getSession();

  if (!data.session) return;

  const { data: admin, error } = await adminDB
    .from("admin_users")
    .select("user_id")
    .eq("user_id", data.session.user.id)
    .maybeSingle();

  if (error || !admin) {
    await adminDB.auth.signOut();
    return;
  }

  $("login-section").classList.add("admin-hidden");
  $("dashboard-section").classList.remove("admin-hidden");

  await loadDashboard();
}

// ==========================================
// DASHBOARD
// ==========================================

async function loadDashboard() {
  await loadOrders();
  await loadMenu();
}

// ==========================================
// PESANAN
// ==========================================

let cachedOrders = [];

async function loadOrders() {
  const body = $("orders-body");
  body.innerHTML = "<tr><td colspan='8'>Memuat...</td></tr>";

  const { data, error } = await adminDB
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    body.innerHTML =
      "<tr><td colspan='8'>Gagal memuat: " +
      safe(error.message) + "</td></tr>";
    return;
  }

  cachedOrders = data || [];

  $("order-count").textContent = cachedOrders.length;

  const revenue = cachedOrders
    .filter(order => order.payment_status === "paid")
    .reduce((sum, order) => sum + Number(order.total || 0), 0);

  $("revenue-total").textContent = rupiah(revenue);

  if (cachedOrders.length === 0) {
    body.innerHTML =
      "<tr><td colspan='8'>Belum ada pesanan.</td></tr>";
    return;
  }

  body.innerHTML = cachedOrders.map(order => {
    const items = Array.isArray(order.items)
      ? order.items
      : [];

    const itemText = items.map(item =>
      safe(item.name) + " x " + Number(item.quantity || 0)
    ).join("<br>");

    return `
      <tr>
        <td>
          ${safe(order.id)}
          <br>
          <small>${safe(order.created_at)}</small>
        </td>

        <td>
          ${safe(order.customer_name)}
          <br>
          ${safe(order.phone)}
        </td>

        <td>
          ${safe(order.vehicle_name)}
          <br>
          ${safe(order.vehicle_plate)}
        </td>

        <td>${itemText}</td>

        <td>${rupiah(order.total)}</td>

        <td>
          <select data-order-status="${safe(order.id)}">
            ${["pending", "processing", "completed", "cancelled"]
              .map(status => `
                <option value="${status}"
                  ${order.status === status ? "selected" : ""}>
                  ${status}
                </option>
              `).join("")}
          </select>
        </td>

        <td>
          <select data-payment-status="${safe(order.id)}">
            <option value="unpaid"
              ${order.payment_status === "unpaid" ? "selected" : ""}>
              Belum Dibayar
            </option>
            <option value="paid"
              ${order.payment_status === "paid" ? "selected" : ""}>
              Sudah Dibayar
            </option>
          </select>
        </td>

        <td>
          <div class="admin-actions">
            <button type="button"
              onclick="saveOrderStatus('${safe(order.id)}')">
              Simpan
            </button>
            <button type="button"
              onclick="printReceipt('${safe(order.id)}')">
              Cetak
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

// ==========================================
// UBAH STATUS PESANAN
// ==========================================

async function saveOrderStatus(id) {
  const status = document.querySelector(
    `[data-order-status="${CSS.escape(id)}"]`
  ).value;

  const paymentStatus = document.querySelector(
    `[data-payment-status="${CSS.escape(id)}"]`
  ).value;

  const { error } = await adminDB
    .from("orders")
    .update({
      status,
      payment_status: paymentStatus
    })
    .eq("id", id);

  if (error) {
    alert("Gagal mengubah pesanan: " + error.message);
    return;
  }

  alert("Status pesanan berhasil diperbarui.");
  await loadOrders();
}

// ==========================================
// CETAK STRUK
// ==========================================

function printReceipt(id) {
  const order = cachedOrders.find(item => String(item.id) === String(id));

  if (!order) {
    alert("Pesanan tidak ditemukan.");
    return;
  }

  const items = Array.isArray(order.items) ? order.items : [];

  $("receipt").innerHTML = `
    <div style="max-width:500px;margin:auto;padding:20px;color:#222">
      <h2 style="text-align:center">SARJANA CARWASH</h2>
      <p style="text-align:center">Dasok-Pademawu</p>
      <hr>
      <p>Nomor: ${safe(order.id)}</p>
      <p>Tanggal: ${safe(order.created_at)}</p>
      <p>Nama: ${safe(order.customer_name)}</p>
      <p>WhatsApp: ${safe(order.phone)}</p>
      <p>Kendaraan: ${safe(order.vehicle_name)}</p>
      <p>Nomor Polisi: ${safe(order.vehicle_plate)}</p>
      <hr>
      <h3>Paket cuci kendaraan</h3>
      ${items.map(item => `
        <p>
          ${safe(item.name)} x ${Number(item.quantity || 0)}
          <br>
          ${rupiah(Number(item.price) * Number(item.quantity))}
        </p>
      `).join("")}
      <hr>
      <h3>Total: ${rupiah(order.total)}</h3>
      <p>Status: ${safe(order.status)}</p>
      <p>Pembayaran: ${safe(order.payment_status)}</p>
      <p>Metode: ${safe(order.payment_method)}</p>
      <p>Catatan: ${safe(order.notes || "-")}</p>
      <hr>
      <p style="text-align:center">Terima kasih telah menggunakan layanan kami.</p>
    </div>
  `;

  window.print();
}

// ==========================================
// PAKET CUCI KENDARAAN
// ==========================================

async function loadMenu() {
  const body = $("menu-body");
  body.innerHTML = "<tr><td colspan='5'>Memuat...</td></tr>";

  const { data, error } = await adminDB
    .from("menu_items")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    body.innerHTML =
      "<tr><td colspan='5'>Gagal memuat: " +
      safe(error.message) + "</td></tr>";
    return;
  }

  if (!data || data.length === 0) {
    body.innerHTML =
      "<tr><td colspan='5'>Belum ada layanan di database.</td></tr>";
    return;
  }

  body.innerHTML = data.map(item => `
    <tr>
      <td>${safe(item.name)}</td>
      <td>${safe(item.category)}</td>
      <td>${rupiah(item.price)}</td>
      <td>${item.is_available ? "Tersedia" : "Tidak tersedia"}</td>
      <td>
        <button type="button" onclick="editMenu('${safe(item.id)}')">
          Edit
        </button>
        <button type="button" onclick="deleteMenu('${safe(item.id)}')">
          Hapus
        </button>
      </td>
    </tr>
  `).join("");

  window.adminMenuCache = data;
}

// ==========================================
// TAMBAH DAN EDIT LAYANAN
// ==========================================

$("menu-form").addEventListener("submit", async event => {
  event.preventDefault();

  const id = $("menu-id").value;

  const menuData = {
    name: $("menu-name").value.trim(),
    category: $("menu-category").value,
    description: $("menu-description").value.trim(),
    price: Number($("menu-price").value),
    image_url: $("menu-image").value.trim() || null,
    is_available: $("menu-available").checked
  };

  if (!menuData.name || !Number.isFinite(menuData.price) ||
      menuData.price < 0) {
    alert("Periksa nama dan harga layanan.");
    return;
  }

  let result;

  if (id) {
    result = await adminDB
      .from("menu_items")
      .update(menuData)
      .eq("id", id);
  } else {
    result = await adminDB
      .from("menu_items")
      .insert([menuData]);
  }

  if (result.error) {
    alert("Gagal menyimpan layanan: " + result.error.message);
    return;
  }

  alert("Layanan berhasil disimpan.");
  $("menu-form").reset();
  $("menu-id").value = "";
  $("menu-available").checked = true;

  await loadMenu();
});

// ==========================================
// EDIT LAYANAN
// ==========================================

function editMenu(id) {
  const item = (window.adminMenuCache || [])
    .find(menu => String(menu.id) === String(id));

  if (!item) return;

  $("menu-id").value = item.id;
  $("menu-name").value = item.name || "";
  $("menu-category").value = item.category || "motor";
  $("menu-description").value = item.description || "";
  $("menu-price").value = item.price || 0;
  $("menu-image").value = item.image_url || "";
  $("menu-available").checked = item.is_available !== false;

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ==========================================
// HAPUS LAYANAN
// ==========================================

async function deleteMenu(id) {
  if (!confirm("Yakin ingin menghapus layanan ini?")) return;

  const { error } = await adminDB
    .from("menu_items")
    .delete()
    .eq("id", id);

  if (error) {
    alert("Gagal menghapus layanan: " + error.message);
    return;
  }

  alert("Layanan berhasil dihapus.");
  await loadMenu();
}

// ==========================================
// TOMBOL
// ==========================================

$("menu-reset").addEventListener("click", () => {
  $("menu-form").reset();
  $("menu-id").value = "";
  $("menu-available").checked = true;
});

$("refresh-button").addEventListener("click", loadDashboard);

$("logout-button").addEventListener("click", async () => {
  await adminDB.auth.signOut();
  location.reload();
});

// ==========================================
// MULAI
// ==========================================

checkSession();
