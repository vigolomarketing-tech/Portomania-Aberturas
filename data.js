// Portomanía Aberturas — todo lo editable vive acá. Para otro comercio, cambiá solo este archivo.
const CONFIG = {
  nombre: "Portomanía Aberturas",
  lema: ["Portones", "Rejas", "Puertas", "Ventanas"],
  whatsapp: "5491161291200", // PENDIENTE CLIENTE: confirmar número (catálogo de WhatsApp Business)
  telefono: "+54 9 11 6129-1200",
  instagram: "portomania_aberturas",
  tiktok: "portomania.abertu",
  email: "ventasportomania@gmail.com",
  direccion: "Av. San Martín 2322, Villa Madero, Buenos Aires",
  mapsEmbed: "https://www.google.com/maps?q=Av.+San+Mart%C3%ADn+2322,+Villa+Madero,+Buenos+Aires&output=embed",
  mapsLink: "https://www.google.com/maps/search/?api=1&query=Av.+San+Mart%C3%ADn+2322,+Villa+Madero,+Buenos+Aires",
  pin: "1234", // PIN del panel (demo). En producción el panel va con login real (Supabase).

  // 0 = domingo ... 6 = sábado
  horarios: { 0: [], 1: [["09:00", "17:00"]], 2: [["09:00", "17:00"]], 3: [["09:00", "17:00"]], 4: [["09:00", "17:00"]], 5: [["09:00", "17:00"]], 6: [["11:00", "14:00"]] },

  productos: [
    { id: "puerta-raja",     nombre: "Puerta con raja",           precio: 290000, desde: false, img: "img/puerta-raja.webp" },
    { id: "linea-pesada",    nombre: "Exterior línea pesada",     precio: 232000, desde: false, img: "img/linea-pesada.webp" },
    { id: "puerta-reja",     nombre: "Puerta reja",               precio: 200000, desde: false, img: "img/puerta-reja.webp" },
    { id: "doble-chapa",     nombre: "Doble chapa inyectada",     precio: 177100, desde: false, img: "img/doble-chapa.webp" },
    { id: "chapa-simple",    nombre: "Puerta chapa simple",       precio: 82400,  desde: false, img: "img/chapa-simple.webp" },
    { id: "puerta-interior", nombre: "Puerta de interior",        precio: 65000,  desde: false, img: "img/puerta-interior.webp" },
    { id: "ventana-tubo",    nombre: "Ventana con reja de tubo",  precio: 24200,  desde: true,  img: "img/ventana-tubo.webp" },
    { id: "ventana-malla",   nombre: "Ventana con reja de malla", precio: 72700,  desde: true,  img: "img/ventana-malla.webp" },
  ],
};
