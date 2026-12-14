(() => {
 const cfg=window.NEXABLEND_CONFIG;
 const valid=cfg && cfg.SUPABASE_URL.startsWith("https://") && !cfg.SUPABASE_URL.includes("PASTE_") && cfg.SUPABASE_ANON_KEY && !cfg.SUPABASE_ANON_KEY.includes("PASTE_");
 const db=valid?window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY):null;
 const $=id=>document.getElementById(id); let products=[],cart=[];
 $("year").textContent=new Date().getFullYear();
 function money(n){return "LKR "+Number(n).toLocaleString("en-LK");}
 function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
 function render(){
  const q=$("search").value.toLowerCase(), c=$("category").value;
  const shown=products.filter(p=>(p.name||"").toLowerCase().includes(q)&&(!c||(p.categories?.name||"Other")===c));
  $("products").innerHTML=shown.length?shown.map(p=>`
<article class="card">
<a href="${esc(p.image_url||"#")}" target="_blank" rel="noopener">
<img src="${esc(p.image_url||"")}" alt="${esc(p.name)}" onerror="this.style.display='none'">
</a>
<div class="card-body">
<small>${esc(p.categories?.name||"Other")}</small>
<h3>${esc(p.name)}</h3>
<p class="muted">${esc(p.description||"")}</p>
<strong>${money(p.price)}</strong>
<p class="muted">${Number(p.stock)>0?`In stock: ${p.stock}`:"Out of stock"}</p>
<button data-add="${p.id}" ${Number(p.stock)<=0?"disabled":""}>Add to cart</button>
</div>
</article>`).join(""):'<p class="muted">No products found.</p>';
  $("cart-count").textContent=cart.reduce((s,x)=>s+x.qty,0)+" items";
  $("cart-items").innerHTML=cart.length?cart.map(x=>`<div class="cart-line">${esc(x.name)} × ${x.qty} <button class="tiny secondary" data-remove="${x.id}">Remove</button></div>`).join(""):"Your cart is empty.";
  $("cart-total").textContent="Total: "+money(cart.reduce((s,x)=>s+x.price*x.qty,0));
 } async function load(){
  try {
   $("products").textContent="Loading products...";

   if(!db) throw new Error("Supabase connection is not ready.");

   const {data,error} = await db
    .from("products")
    .select("*")
    .eq("active",true)
    .order("created_at",{ascending:false});

   if(error) throw error;

   const {data:cats,error:catError} = await db
    .from("categories")
    .select("id,name");

   const categoryMap = new Map(
    (cats || []).map(c => [String(c.id),c.name])
   );

   products = (data || []).map(p => ({
    ...p,
    categories:{
     name:categoryMap.get(String(p.category_id)) || "Other"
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

  } catch(error) {
   $("products").textContent="ERROR: "+error.message;
  }
 }

  const msg = `Hello NexaBlend Deal & Drop!
Name: ${customer_name}
Phone: ${phone}
Address: ${address}
Order:
${lines}
Total: ${money(total)}`;

  window.location.href =
   "whatsapp://send?phone=94712230413&text=" +
   encodeURIComponent(msg);

  cart = [];
  render();

  alert("Order saved. Press Send in WhatsApp to send your order.");
 });

 load();
})();
  const {data,error}=await db
   .from("products")
   .select("*,categories(name)")
   .eq("active",true)
   .order("created_at",{ascending:false});

  if(error) throw error;

  products=data||[];
  const cats=[...new Set(products.map(p=>p.categories?.name).filter(Boolean))].sort();
  $("category").innerHTML='<option value="">All categories</option>'+cats.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join("");
  render();

 } catch(error) {
  $("products").textContent="ERROR: "+error.message;
 }
 }
