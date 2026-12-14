(() => {
const $ = (s) => document.querySelector(s);
const KEY = "pa_admin_v3";
const base = JSON.parse(JSON.stringify(CONFIG));
let S = base;
try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) S = Object.assign({}, base, o); } catch (e) {}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const peso = (n) => "$ " + Number(n).toLocaleString("es-AR", { maximumFractionDigits: 0 });
const wa = (t) => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(t)}`;
const go = (t) => window.open(wa(t), "_blank", "noopener");
const toast = (m) => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 2400); };

function render() {
  const hi = "¡Hola! Vi su web y quería consultar por una abertura.";
  ["#navWa", "#waFloat", "#endWa"].forEach((s) => ($(s).href = wa(hi)));
  ["#navIg", "#endIg"].forEach((s) => ($(s).href = `https://instagram.com/${base.instagram}`));
  $("#endTt").href = `https://tiktok.com/@${base.tiktok}`;
  $("#mapsLink").href = base.mapsLink;
  const fr = $(".map iframe"); if (!fr.src) fr.src = base.mapsEmbed;
  $("#lema").innerHTML = base.lema.join("<span>|</span>");
  $("#year").textContent = new Date().getFullYear();
  $("#rail").innerHTML = S.productos.map((p, i) => `<button class="card" data-i="${i}" aria-label="${esc(p.nombre)}, ${p.desde ? "desde " : ""}${peso(p.precio)}. Consultar por WhatsApp"><span class="im"><img src="${esc(p.img)}" alt="${esc(p.nombre)}" ${i < 2 ? "" : 'loading="lazy"'} draggable="false"></span><span class="lb"><span><span class="nm">${esc(p.nombre)}</span><span class="pr">${p.desde ? "<small>desde</small>" : ""}${peso(p.precio)}</span></span><i class="arr">↗</i></span></button>`).join("");
  $("#ld").textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "HomeAndConstructionBusiness", name: base.nombre, telephone: "+" + base.whatsapp, email: base.email, address: { "@type": "PostalAddress", streetAddress: "Av. San Martín 2322", addressLocality: "Villa Madero", addressRegion: "Buenos Aires", addressCountry: "AR" }, openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "17:00" }, { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "11:00", closes: "14:00" }], sameAs: [`https://instagram.com/${base.instagram}`, `https://tiktok.com/@${base.tiktok}`] });
}
$("#rail").addEventListener("click", (e) => {
  const c = e.target.closest(".card"); if (!c) return;
  const p = S.productos[c.dataset.i];
  go(`¡Hola! Me interesa: ${p.nombre} (${p.desde ? "desde " : ""}${peso(p.precio)}). ¿Me pasás más info y medidas disponibles?`);
});

$("#quoteForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const med = f.get("ancho") && f.get("alto") ? `${f.get("ancho")} x ${f.get("alto")} cm` : "a definir";
  go(`¡Hola! Quiero un presupuesto.\n• Necesito: ${f.get("tipo")}\n• Medida: ${med}\n• Zona: ${f.get("zona") || "a definir"}`);
});

function openNow() {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Argentina/Buenos_Aires", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
  const g = (t) => parts.find((p) => p.type === t).value;
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(g("weekday"));
  const m = (+g("hour") % 24) * 60 + +g("minute");
  const t = (s) => { const [h, mm] = s.split(":"); return +h * 60 + +mm; };
  const on = (base.horarios[day] || []).some(([a, b]) => m >= t(a) && m < t(b));
  const el = $("#openNow"); el.textContent = on ? "Abierto ahora" : "Cerrado ahora"; el.className = "open " + (on ? "on" : "off");
}
openNow();

/* panel de administración (demo: guarda en este navegador; en producción va con Supabase) */
const fileToData = (f) => new Promise((res) => {
  const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => {
    const k = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement("canvas");
    c.width = im.width * k; c.height = im.height * k; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", .8));
  }; im.src = r.result; }; r.readAsDataURL(f);
});
function adminUI() {
  const d = JSON.parse(JSON.stringify(S)), b = $("#adminBody");
  const draw = () => {
    b.innerHTML = `<h2>Panel de Portomanía</h2><p class="small">Cambiá precios, nombres y fotos. En esta demo se guarda en este navegador.</p>
    <h3>WhatsApp de contacto</h3><input id="aw" value="${esc(d.whatsapp)}" inputmode="numeric" placeholder="5491122334455">
    <h3>Productos</h3>${d.productos.map((p, i) => `<div class="arow"><img src="${esc(p.img)}" alt=""><div class="f"><input data-i="${i}" data-k="nombre" value="${esc(p.nombre)}" aria-label="Nombre"><div class="r"><input data-i="${i}" data-k="precio" value="${p.precio}" inputmode="numeric" aria-label="Precio"><label><input type="checkbox" data-i="${i}" data-k="desde" ${p.desde ? "checked" : ""}>Desde</label><button class="del" data-del="${i}">Borrar</button></div><label class="small">Cambiar foto <input type="file" accept="image/*" data-img="${i}"></label></div></div>`).join("")}
    <p><label class="small">Agregar producto con foto <input type="file" accept="image/*" id="addP"></label></p>
    <div class="bar2"><button class="btn" id="asave">Guardar</button><button class="btn line" id="areset">Restaurar original</button></div>`;
  };
  draw();
  b.oninput = (e) => { const t = e.target, i = t.dataset.i, k = t.dataset.k; if (i === undefined || !k) return;
    d.productos[i][k] = t.type === "checkbox" ? t.checked : k === "precio" ? (parseInt(String(t.value).replace(/\D/g, ""), 10) || 0) : t.value; };
  b.onchange = async (e) => { const t = e.target;
    if (t.dataset.img !== undefined && t.files[0]) { d.productos[t.dataset.img].img = await fileToData(t.files[0]); draw(); }
    if (t.id === "addP" && t.files[0]) { d.productos.unshift({ id: "p" + Date.now(), nombre: "Nuevo producto", precio: 0, desde: false, img: await fileToData(t.files[0]) }); draw(); } };
  b.onclick = (e) => { const t = e.target;
    if (t.dataset.del !== undefined) { d.productos.splice(t.dataset.del, 1); draw(); }
    if (t.id === "asave") { d.whatsapp = $("#aw").value.replace(/\D/g, "") || d.whatsapp;
      try { localStorage.setItem(KEY, JSON.stringify({ whatsapp: d.whatsapp, productos: d.productos })); S = Object.assign({}, base, { whatsapp: d.whatsapp, productos: d.productos }); render(); toast("Cambios guardados"); } catch (er) { toast("Las fotos pesan demasiado para este navegador"); } }
    if (t.id === "areset") { try { localStorage.removeItem(KEY); } catch (er) {} location.reload(); } };
}
$("#openAdmin").onclick = () => {
  $("#admin").showModal();
  $("#adminBody").innerHTML = `<h2>Ingresar al panel</h2><p class="small">PIN de la demo: ${esc(base.pin)}</p><br><form id="pf"><input id="pi" type="password" inputmode="numeric" placeholder="PIN" aria-label="PIN"><br><br><button class="btn" type="submit">Entrar</button></form>`;
  $("#pf").onsubmit = (e) => { e.preventDefault(); $("#pi").value === base.pin ? adminUI() : toast("PIN incorrecto"); };
};
render();
})();
