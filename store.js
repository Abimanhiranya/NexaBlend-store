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
</article>`).join(""):'<p class="muted">No products found.</p>';<p class="muted">No products found.</p>';
  $("cart-count").textContent=cart.reduce((s,x)=>s+x.qty,0)+" items";
  $("cart-items").innerHTML=cart.length?cart.map(x=>`<div class="cart-line">${esc(x.name)} × ${x.qty} <button class="tiny secondary" data-remove="${x.id}">Remove</button></div>`).join(""):"Your cart is empty.";
  $("cart-total").textContent="Total: "+money(cart.reduce((s,x)=>s+x.price*x.qty,0));
 }
 async function load(){
  console.log("STORE LOAD STARTED");if(!db){$("products").innerHTML='<p class="notice">Setup needed: add your Supabase Project URL and publishable/anon key in config.js. See README.txt.</p>';return;}
  console.log("DB:", !!db, "Supabase:", !!window.supabase);const {data,error}=await db.from("products").select("*").eq("active",true).order("created_at",{ascending:false});
  if(error){$("products").textContent="Could not load products: "+error.message;return;}
  products=data||[];const cats=[...new Set(products.map(p=>p.categories?.name||"Other"))].sort();
  $("category").innerHTML='<option value="">All categories</option>'+cats.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join("");render();
 }
 $("search").addEventListener("input",render);$("category").addEventListener("change",render);
 $("products").addEventListener("click",e=>{const id=e.target.dataset.add;if(!id)return;const p=products.find(x=>String(x.id)===id);if(!p)return;const found=cart.find(x=>x.id===id);if(found){if(found.qty>=Number(p.stock)){alert("Not enough stock available.");return;}found.qty++;}else cart.push({id,name:p.name,price:Number(p.price),qty:1});render();});
 $("cart-items").addEventListener("click",e=>{const id=e.target.dataset.remove;if(!id)return;cart=cart.filter(x=>x.id!==id);render();});
 $("checkout").addEventListener("click",async()=>{
  if(!cart.length){alert("Your cart is empty.");return;}if(!db){alert("Store setup is not complete yet.");return;}
  const customer_name=prompt("Your full name:");if(!customer_name?.trim())return;
  const phone=prompt("Your contact phone number:");if(!phone?.trim())return;
  const address=prompt("Delivery address:");if(!address?.trim())return;
  const total=cart.reduce((s,x)=>s+x.price*x.qty,0);
  const items=cart.map(x=>({product_id:x.id,name:x.name,price:x.price,quantity:x.qty}));
  const {error}=await db.from("orders").insert({customer_name:customer_name.trim(),phone:phone.trim(),address:address.trim(),items,total,status:"pending"});
  if(error){alert("Could not save order: "+error.message);return;}
  const lines=cart.map(x=>`${x.name} x ${x.qty} = ${money(x.price*x.qty)}`).join("\n");
  const msg=`Hello NexaBlend Deal & Drop!\nName: ${customer_name}\nPhone: ${phone}\nAddress: ${address}\nOrder:\n${lines}\nTotal: ${money(total)}`;
  const waUrl = `https://wa.me/94712230413?text=${encodeURIComponent(msg)}`;
window.location.href = "whatsapp://send?phone=94712230413&text=" + encodeURIComponent(msg);
cart = [];
render();
alert("Order saved. Press Send in WhatsApp to send your order.");
});
 load();
})();
