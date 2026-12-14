
(() => {
  const cfg = window.NEXABLEND_CONFIG;

  const valid = cfg &&
    cfg.SUPABASE_URL &&
    cfg.SUPABASE_URL.startsWith("https://") &&
    cfg.SUPABASE_ANON_KEY;

  const db = valid && window.supabase
    ? window.supabase.createClient(
        cfg.SUPABASE_URL,
        cfg.SUPABASE_ANON_KEY
      )
    : null;

  const $ = id => document.getElementById(id);

  let products = [];
  let cart = [];

  $("year").textContent = new Date().getFullYear();

  function money(n) {
    return "LKR " + Number(n || 0).toLocaleString("en-LK");
  }

  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));
  }

  function render() {
    const q = $("search").value.toLowerCase();
    const c = $("category").value;

    const shown = products.filter(p =>
      (p.name || "").toLowerCase().includes(q) &&
      (!c || (p.categories?.name || "Other") === c)
    );

    $("products").innerHTML = shown.length
      ? shown.map(p => `
        <article class="card">
          <a href="${esc(p.image_url || "#")}" target="_blank" rel="noopener">
            <img src="${esc(p.image_url || "")}"
              alt="${esc(p.name)}"
              onerror="this.style.display='none'">
          </a>
          <div class="card-body">
            <small>${esc(p.categories?.name || "Other")}</small>
            <h3>${esc(p.name)}</h3>
            <p class="muted">${esc(p.description || "")}</p>
            <strong>${money(p.price)}</strong>
            <p class="muted">
              ${Number(p.stock) > 0
                ? `In stock: ${p.stock}`
                : "Out of stock"}
            </p>
            <button data-add="${esc(p.id)}"
              ${Number(p.stock) <= 0 ? "disabled" : ""}>
              Add to cart
            </button>
          </div>
        </article>
      `).join("")
      : '<p class="muted">No products found.</p>';

    $("cart-count").textContent =
      cart.reduce((s, x) => s + x.qty, 0) + " items";

    $("cart-items").innerHTML = cart.length
      ? cart.map(x => `
        <div class="cart-line">
          ${esc(x.name)} × ${x.qty}
          <button class="tiny secondary"
            data-remove="${esc(x.id)}">Remove</button>
        </div>
      `).join("")
      : "Your cart is empty.";

    $("cart-total").textContent =
      "Total: " + money(
        cart.reduce((s, x) => s + x.price * x.qty, 0)
      );
  }

  async function load() {
    try {
      $("products").textContent = "Loading products...";

      if (!db) {
        throw new Error("Supabase connection is not ready.");
      }

      const { data, error } = await db
        .from("products")
        .select("*")
        .eq("active", true)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const { data: cats, error: catError } = await db
        .from("categories")
        .select("id,name");

      const categoryMap = new Map(
        (catError ? [] : cats || []).map(c => [
          String(c.id),
          c.name
        ])
      );

      products = (data || []).map(p => ({
        ...p,
        categories: {
          name: categoryMap.get(String(p.category_id)) || "Other"
        }
      }));

      const names = [...new Set(
        products.map(p => p.categories.name)
      )].sort();

      $("category").innerHTML =
        '<option value="">All categories</option>' +
        names.map(c =>
          `<option value="${esc(c)}">${esc(c)}</option>`
        ).join("");

      render();

    } catch (error) {
      $("products").textContent = "ERROR: " + error.message;
alert("STORE ERROR: " + error.message);
    }
  }

  $("search").addEventListener("input", render);
  $("category").addEventListener("change", render);

  $("products").addEventListener("click", e => {
    const id = e.target.dataset.add;
    if (!id) return;

    const p = products.find(x => String(x.id) === id);
    if (!p) return;

    const found = cart.find(x => String(x.id) === id);

    if (found) {
      if (found.qty >= Number(p.stock)) {
        alert("Not enough stock available.");
        return;
      }
      found.qty++;
    } else {
      cart.push({
        id: p.id,
        name: p.name,
        price: Number(p.price),
        qty: 1
      });
    }

    render();
  });

  $("cart-items").addEventListener("click", e => {
    const id = e.target.dataset.remove;
    if (!id) return;

    cart = cart.filter(x => String(x.id) !== id);
    render();
  });

  $("checkout").addEventListener("click", async () => {
    if (!cart.length) {
      alert("Your cart is empty.");
      return;
    }

    const customer_name = prompt("Your full name:");
    if (!customer_name?.trim()) return;

    const phone = prompt("Your phone number:");
    if (!phone?.trim()) return;

    const address = prompt("Delivery address:");
    if (!address?.trim()) return;

    const total = cart.reduce(
      (s, x) => s + x.price * x.qty, 0
    );

    const items = cart.map(x => ({
      product_id: x.id,
      name: x.name,
      price: x.price,
      quantity: x.qty
    }));

    try {
      const { error } = await db.from("orders").insert({
        customer_name: customer_name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        items,
        total,
        status: "pending"
      });

      if (error) throw error;

      const lines = cart.map(x =>
        `${x.name} x ${x.qty} = ${money(x.price * x.qty)}`
      ).join("\n");

      const msg = `Hello NexaBlend Deal & Drop!
Name: ${customer_name}
Phone: ${phone}
Address: ${address}
Order:
${lines}
Total: ${money(total)}`;

      cart = [];
      render();

      const whatsappURL =
  "https://wa.me/94712230413?text=" +
  encodeURIComponent(msg);

const link = document.createElement("a");
link.href = whatsappURL;
link.target = "_self";
document.body.appendChild(link);
link.click();

    } catch (error) {
      alert("Order error: " + error.message);
    }
  });

  load();
})();
