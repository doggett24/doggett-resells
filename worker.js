export default {
 async fetch(request, env) {
  const url = new URL(request.url);
  const cors = {"access-control-allow-origin":"*","access-control-allow-methods":"GET,POST,DELETE,OPTIONS","access-control-allow-headers":"content-type,x-admin-token"};
  if(request.method==='OPTIONS') return new Response(null,{headers:cors});
  const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{...cors,"content-type":"application/json"}});
  const admin=request.headers.get('x-admin-token');
  const isAdmin=()=>Boolean(env.ADMIN_TOKEN && admin && admin===env.ADMIN_TOKEN);
  if(url.pathname==='/api/products' && request.method==='GET'){
   const {results}=await env.DB.prepare('SELECT id,name,price,category,image_url,description,stock FROM products WHERE active=1 ORDER BY created_at DESC').all(); return json(results||[]);
  }
  if(url.pathname==='/api/admin/products' && request.method==='GET'){
   if(!isAdmin())return json({error:'Unauthorized'},401);const {results}=await env.DB.prepare('SELECT * FROM products ORDER BY created_at DESC').all();return json(results||[]);
  }
  if(url.pathname==='/api/admin/products' && request.method==='POST'){
   if(!isAdmin())return json({error:'Unauthorized'},401);const p=await request.json();if(!p.name||!Number(p.price)||Number(p.price)<=0)return json({error:'Name and positive price required'},400);
   const id=crypto.randomUUID();await env.DB.prepare('INSERT INTO products (id,name,price,category,image_url,description,stock,active,created_at) VALUES (?,?,?,?,?,?,?,?,?)').bind(id,p.name,Number(p.price),p.category||'Other',p.image_url||'',p.description||'',Number(p.stock??0),1,Date.now()).run();return json({id,...p},201);
  }
  if(url.pathname.startsWith('/api/admin/products/') && request.method==='DELETE'){
   if(!isAdmin())return json({error:'Unauthorized'},401);const id=url.pathname.split('/').pop();await env.DB.prepare('DELETE FROM products WHERE id=?').bind(id).run();return json({ok:true});
  }
  if(url.pathname==='/api/checkout' && request.method==='POST'){
   if(!env.STRIPE_SECRET)return json({error:'Payments are not configured yet. Set STRIPE_SECRET in Worker secrets.'},503);
   const {items}=await request.json();if(!Array.isArray(items)||!items.length)return json({error:'Cart is empty'},400);
   const rows=[];for(const item of items){const p=await env.DB.prepare('SELECT id,name,price,stock,active FROM products WHERE id=?').bind(item.id).first();if(!p||!p.active)return json({error:'Product unavailable'},400);if(Number(item.quantity)<1||Number(item.quantity)>p.stock)return json({error:`Insufficient stock for ${p.name}`},400);rows.push({p,qty:Number(item.quantity)});}
   const form=new URLSearchParams();form.set('mode','payment');form.set('success_url',url.origin+'/thank-you?session_id={CHECKOUT_SESSION_ID}');form.set('cancel_url',url.origin+'/#products');let i=0;for(const {p,qty} of rows){form.set(`line_items[${i}][price_data][currency]`,'usd');form.set(`line_items[${i}][price_data][product_data][name]`,p.name);form.set(`line_items[${i}][price_data][unit_amount]`,String(Math.round(Number(p.price)*100)));form.set(`line_items[${i}][quantity]`,String(qty));i++;}
   const s=await fetch('https://api.stripe.com/v1/checkout/sessions',{method:'POST',headers:{authorization:`Bearer ${env.STRIPE_SECRET}`,'content-type':'application/x-www-form-urlencoded'},body:form});const d=await s.json();if(!s.ok)return json({error:d.error?.message||'Stripe checkout failed'},502);return json({url:d.url});
  }
  if(url.pathname==='/api/orders' && request.method==='GET'){
   if(!isAdmin())return json({error:'Unauthorized'},401);const {results}=await env.DB.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();return json(results||[]);
  }
  if(env.ASSETS)return env.ASSETS.fetch(request);
  return json({error:'Not found'},404);
 }
};
