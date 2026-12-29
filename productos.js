/* ==========================================================================
   D HELADOS · DATOS DE LA CARTA
   --------------------------------------------------------------------------
   Este es el ÚNICO archivo que necesitás editar para cambiar la carta.
   carta.html lo lee y arma todo solo (categorías, buscador, pedido).

   CÓMO AGREGAR UN PRODUCTO
   1. Copiá un bloque { ... } de la lista PRODUCTOS (desde la llave { hasta la },)
   2. Pegalo debajo, cambiale el id (sin espacios ni tildes) y los textos.
   3. Poné en "categoria" el id de una de las CATEGORIAS.
   4. Guardá y recargá la página.

   CAMPOS DE UN PRODUCTO
   id          texto único, ej. 'cono-doble'
   categoria   id de la categoría, ej. 'conos'
   nombre      lo que se ve en la carta
   descripcion texto corto (1–2 líneas)
   precio      número SIN puntos. 0 = "A consultar"
   foto        ruta a la imagen, ej. './public/productos/cono.jpg'
               (si lo dejás vacío '' se muestra un dibujo con el color de la categoría)
   etiqueta    opcional: 'Más pedido', 'Nuevo', 'Promo'… ('' = sin etiqueta)
   destacado   true = aparece en "Lo más pedido" arriba de todo
   agotado     true = se ve en la carta pero no se puede pedir
   opciones    opcional, lista de grupos (ver abajo)

   GRUPOS DE OPCIONES
   { titulo:'Tamaño', tipo:'unico', items:[ {nombre:'Chico', precio:8000, sabores:1}, ... ] }
       → el cliente elige UNO. "precio" se SUMA al precio del producto.
         "sabores" (opcional) dice cuántos sabores permite ese tamaño
         (sabores: 0 = esa opción no pide elegir sabor, ej. brownie sin helado).
   { titulo:'Sabores', tipo:'sabores', lista:'helados', max:2 }
       → chips de sabores sacados de SABORES.helados.
         Si hay un tamaño con "sabores", ese número manda sobre "max".
   { titulo:'Extras', tipo:'multiple', max:3, items:[ {nombre:'Salsa', precio:2000} ] }
       → el cliente puede marcar varios (opcional). Sin "max" = todos los que quiera.
   TOPPINGS
       → escribí TOPPINGS dentro de opciones para sumar la lista de toppings de la carta.
   ========================================================================== */

const TIENDA = {
  nombre: 'D Helados',
  bajada: 'Heladería artesanal · Pilar, Paraguay',
  whatsapp: '595973396448',          // sin + ni espacios
  logo: './public/logo_hela.png',
  portada: './public/hero_helado.png',
  direccion: 'Calle 8 de Diciembre casi Avda. Irala, Pilar',
  mapa: 'https://www.google.com/maps/search/?api=1&query=D+Helados+8+de+Diciembre+Pilar+Paraguay',
  moneda: 'Gs.',

  // Horario por día: 0 = domingo, 1 = lunes … 6 = sábado. null = cerrado ese día.
  horario: {
    0: ['13:00', '22:00'],
    1: ['12:00', '23:00'],
    2: ['12:00', '23:00'],
    3: ['12:00', '23:00'],
    4: ['12:00', '23:00'],
    5: ['12:00', '23:00'],
    6: ['12:00', '23:00']
  },

  delivery: {
    activo: true,
    costo: 0,                          // 0 = no se suma al total
    texto: 'Si no marcás tu casa en el mapa, te confirmamos el costo del envío por WhatsApp.'
  },

  pagos: ['Efectivo', 'Transferencia bancaria', 'Pago con QR / Tarjeta']
};

/* Listas de sabores. Cada producto elige cuál usar con  lista: 'helados'  etc.
   Para ocultar un sabor que se acabó hoy, agregalo a AGOTADOS (se ve tachado). */
const SABORES = {
  // Sabores de helado de vitrina (vasitos, conos, kilo, sombreritos, milkshakes)
  helados: [
    'Dulce de leche Micro', 'Dulce de leche Tentación', 'Durazno', 'Chocolate Grampiamonte', 'Chocopop', 'Dulce de Leche Clásico', 'Dulce de Leche Brownie', 'Dulce de Leche Granizado',
    'Frutilla a la crema', 'Flan', 'Frutos del Bosque', 'Granizado', 'Chocolate Amargo', 'Chocolate c/Almendras', 'Chocolate c/Avellanas', 'Chocolate Micro',
    'Limón', 'Leche Condensada', 'Leche condensada c/Brownie y Nutella', '4 Leches', 'Menta Granizada', 'Coco', 'Chocolate Clásico', 'Chocolate Blanco',
    'Menta Clásica', 'Mburukuja', 'Unicornio', 'Americana c/Nutella', 'Banana Split', 'Bombón', 'Crema con Almendras', 'Cereza', 'Coco Split',
    'Oreo', 'Pavé', 'Piña', 'Portuguesa', 'Pie de Limón', 'Tramontana', 'Vainilla', 'Amarena', 'Americana', 'Americana c/Brownie'
  ],
  // Alfajores: una lista por tamaño, para marcar agotados los grandes y los pequeños por separado
  alfajores: ['Chocolate', 'Americana', 'Dulce de leche', '4 leches'], // pequeños
  alfajoresGrandes: ['Chocolate', 'Americana', 'Dulce de leche', '4 leches'],
  tortas: ['Frutilla', 'Frutichoco', 'Oreo', 'Tramontana', 'Pavé', 'Chocolate', 'Dulce de leche', 'Chocobomba', 'Almendras', 'Mburukuja'],
  miniTortas: ['Frutilla', 'Oreo', 'Pavé', 'Chocolate', 'Dulce de leche', 'Almendras', 'Mburukuja'],
  palitosSin: ['Dulce de leche', 'Chocolate', 'Menta granizada', 'Limón al agua', 'Piña', 'Durazno', 'Granizado', 'Oreo', 'Frutilla', '4 leches'],
  palitosCon: ['Americana', 'Dulce de leche', '4 leches']
};

const AGOTADOS = [
  // 'Maracuyá',
];

/* Categorías en el orden en que aparecen.
   tono:  pink · mus · steel · lilac · rasp · cob   (colores de la paleta)
   icono: vaso · cono · kilo · shake · paleta · torta · copa · brownie · alfajor · extra */
const CATEGORIAS = [
  { id: 'conos',       nombre: 'Conos y vasitos',    tono: 'pink',  icono: 'cono'    },
  { id: 'sombreritos', nombre: 'Sombreritos',        tono: 'mus',   icono: 'copa'    },
  { id: 'kilo',        nombre: 'Por kilo',           tono: 'steel', icono: 'kilo'    },
  { id: 'shakes',      nombre: 'Milkshakes',         tono: 'lilac', icono: 'shake'   },
  { id: 'acai',        nombre: 'Camadinhas de açaí', tono: 'rasp',  icono: 'copa'    },
  { id: 'brownies',    nombre: 'Brownies',           tono: 'mus',   icono: 'brownie' },
  { id: 'alfajores',   nombre: 'Alfajores helados',  tono: 'pink',  icono: 'alfajor' },
  { id: 'palitos',     nombre: 'Palitos helados',    tono: 'rasp',  icono: 'paleta'  },
  { id: 'tortas',      nombre: 'Tortas heladas',     tono: 'cob',   icono: 'torta'   },
  { id: 'copas',       nombre: 'Copas D',            tono: 'pink',  icono: 'copa'    },
  { id: 'cafe',        nombre: 'Cafetería y jugos',  tono: 'mus',   icono: 'vaso'    },
  { id: 'meriendas',   nombre: 'Waffles, mbeju y mixtos', tono: 'lilac', icono: 'extra' },
  { id: 'bebidas',     nombre: 'Bebidas',            tono: 'steel', icono: 'vaso'    },
  { id: 'combos',      nombre: 'Combos',             tono: 'steel', icono: 'vaso'    }
];

/* Toppings de la carta. Se pueden sumar a cualquier producto que tenga  TOPPINGS  en sus opciones. */
const TOPPINGS = {
  titulo: 'Toppings', tipo: 'multiple',
  items: [
    { nombre: 'Oreo',              precio: 2000 },
    { nombre: 'Nutella',           precio: 5000 },
    { nombre: 'Pistacho',          precio: 8000 },
    { nombre: 'Licor',             precio: 3000 },
    { nombre: 'Chocolate caliente', precio: 3000 },
    { nombre: 'Almendras',         precio: 3000 },
    { nombre: 'Miel',              precio: 2000 },
    { nombre: 'Dulce de leche',    precio: 2000 },
    { nombre: 'Banana',            precio: 2000 },
    { nombre: 'Granola',           precio: 3000 },
    { nombre: 'Chantilly',         precio: 2000 },
    { nombre: 'Rocklets',          precio: 2000 },
    { nombre: 'Mogul',             precio: 2000 },
    { nombre: 'Leche condensada',  precio: 2000 },
    { nombre: 'Coco',              precio: 2000 }
  ]
};

const PRODUCTOS = [
  /* ---------- CONOS Y VASITOS ---------- */
  {
    id: 'cono-vasito',
    categoria: 'conos',
    nombre: 'Cono o vasito',
    descripcion: 'Elegí cono crujiente o vasito y combiná hasta 3 sabores.',
    precio: 0,
    foto: './public/productos/conos.jpg',
    etiqueta: 'Más pedido',
    destacado: true,
    opciones: [
      { titulo: 'Presentación', tipo: 'unico', items: [
        { nombre: 'Cono',    precio: 0 },
        { nombre: 'Vasito',  precio: 0 }
      ]},
      { titulo: 'Cantidad de sabores', tipo: 'unico', items: [
        { nombre: '1 sabor',   precio: 8000,  sabores: 1 },
        { nombre: '2 sabores', precio: 12000, sabores: 2 },
        { nombre: '3 sabores', precio: 16000, sabores: 3 }
      ]},
      { titulo: 'Sabores', tipo: 'sabores', lista: 'helados' },
      TOPPINGS
    ]
  },
  {
    id: 'vasito-diet',
    categoria: 'conos',
    nombre: 'Vasito diet',
    descripcion: 'Helado sin azúcar agregado. Consultá los sabores diet disponibles.',
    precio: 22000,
    foto: './public/productos/vasito-diet.jpg'
  },
  {
    id: 'cucuruchos-por-unidad',
    categoria: 'conos',
    nombre: 'Conos, Capelinas y Cubanitos',
    descripcion: 'Conos, capelinas y cubanitos vacíos artesanales para llevar. Precios por unidad.',
    precio: 0,
    foto: './public/productos/conos-vacios.jpg',
    opciones: [
      { titulo: 'Tipo', tipo: 'unico', items: [
        { nombre: 'Cono',    precio: 1000 },
        { nombre: 'Capelina',  precio: 2000 },
        { nombre: 'Cubanitos',  precio: 1000 }
      ]}]
    },

  /* ---------- SOMBRERITOS ---------- */
  {
    id: 'sombrerito',
    categoria: 'sombreritos',
    nombre: 'Sombrerito',
    descripcion: 'Canastita de barquillo con bochas de helado, chocolate caliente y su cubanito.',
    precio: 0,
    foto: './public/productos/sombreritos.jpg',
    destacado: true,
    opciones: [
      { titulo: 'Tamaño', tipo: 'unico', items: [
        { nombre: '2 sabores', precio: 16000, sabores: 2 },
        { nombre: '3 sabores', precio: 22000, sabores: 3 }
      ]},
      { titulo: 'Sabores', tipo: 'sabores', lista: 'helados' }
    ]
  },

  /* ---------- POR KILO ---------- */
  {
    id: 'pote',
    categoria: 'kilo',
    nombre: 'Helado por kilo',
    descripcion: 'Envase térmico para llevar a casa o compartir.',
    precio: 0,
    foto: './public/productos/kilo.jpg',
    etiqueta: 'Para compartir',
    destacado: true,
    opciones: [
      // "sabores" = cuántos sabores entran en cada tamaño (ajustalo si hace falta)
      { titulo: 'Tamaño', tipo: 'unico', items: [
        { nombre: '¼ kg', precio: 22000, sabores: 3 },
        { nombre: '½ kg', precio: 32000, sabores: 6 },
        { nombre: '1 kg', precio: 52000, sabores: 8 },
        // Por monto (en el POS: "Por 10mil", "Por 15mil"...)
        { nombre: 'Por 10mil', precio: 10000, sabores: 2 },
        { nombre: 'Por 15mil', precio: 15000, sabores: 3 },
        { nombre: 'Por 20mil', precio: 20000, sabores: 4 },
        { nombre: 'Por 25mil', precio: 25000, sabores: 4 },
        { nombre: 'Por 30mil', precio: 30000, sabores: 5 }
      ]},
      { titulo: 'Sabores', tipo: 'sabores', lista: 'helados' },
      TOPPINGS
    ]
  },

  /* ---------- MILKSHAKES ---------- */
  {
    id: 'milkshake',
    categoria: 'shakes',
    nombre: 'Milkshake',
    descripcion: 'Batido cremoso preparado al instante. ¡Agregale los toppings que más te gusten!',
    precio: 0,
    foto: './public/productos/milkshake.png',
    destacado: true,
    opciones: [
      { titulo: 'Tamaño', tipo: 'unico', items: [
        { nombre: '2 sabores', precio: 22000, sabores: 2 },
        { nombre: '3 sabores', precio: 27000, sabores: 3 }
      ]},
      { titulo: 'Sabores', tipo: 'sabores', lista: 'helados' },
      TOPPINGS
    ]
  },

  /* ---------- AÇAÍ ---------- */
  {
    id: 'acai',
    categoria: 'acai',
    nombre: 'Camadinha de açaí',
    descripcion: 'Helado de açaí bien frío. ¡Agregale los toppings que más te gusten!',
    precio: 0,
    foto: './public/productos/acai.jpg',
    opciones: [
      { titulo: 'Tamaño', tipo: 'unico', items: [
        { nombre: '300 ml', precio: 25000 },
        { nombre: '500 ml', precio: 35000 }
      ]},
      TOPPINGS
    ]
  },

  /* ---------- BROWNIES ---------- */
  {
    id: 'brownie',
    categoria: 'brownies',
    nombre: 'Brownie',
    descripcion: 'Brownie de chocolate, solo o con una bocha de helado encima.',
    precio: 0,
    foto: './public/productos/brownie.jpg',
    opciones: [
      // sabores: 0 = no pide elegir sabor
      { titulo: 'Presentación', tipo: 'unico', items: [
        { nombre: 'Sin helado', precio: 10000, sabores: 0 },
        { nombre: 'Con helado', precio: 22000, sabores: 1 }
      ]},
      { titulo: 'Sabor del helado', tipo: 'sabores', lista: 'helados' },
      TOPPINGS
    ]
  },

  /* ---------- ALFAJORES HELADOS ---------- */
  {
    id: 'alfajor',
    categoria: 'alfajores',
    nombre: 'Alfajor helado',
    descripcion: 'Alfajor relleno de helado y bañado en chocolate.',
    precio: 0,
    foto: './public/productos/alfajores.jpg',
    opciones: [
      { titulo: 'Tamaño', tipo: 'unico', items: [
        // "lista" = de qué lista salen los sabores de ese tamaño
        { nombre: 'Pequeño', precio: 12000, lista: 'alfajores' },
        { nombre: 'Grande',  precio: 15000, lista: 'alfajoresGrandes' }
      ]},
      { titulo: 'Sabor', tipo: 'sabores', lista: 'alfajores', max: 1 }
    ]
  },

  /* ---------- PALITOS HELADOS ---------- */
  {
    id: 'palito',
    categoria: 'palitos',
    nombre: 'Palito sin cobertura',
    descripcion: 'Palito helado artesanal, de crema o al agua.',
    precio: 8000,
    foto: './public/productos/palito.jpg',
    opciones: [{ titulo: 'Sabor', tipo: 'sabores', lista: 'palitosSin', max: 1 }]
  },
  {
    id: 'palito-cobertura',
    categoria: 'palitos',
    nombre: 'Palito con cobertura',
    descripcion: 'Palito helado bañado en chocolate.',
    precio: 10000,
    foto: './public/productos/palito-cobertura.jpg',
    opciones: [{ titulo: 'Sabor', tipo: 'sabores', lista: 'palitosCon', max: 1 }]
  },

  /* ---------- TORTAS HELADAS ---------- */
  {
    id: 'torta',
    categoria: 'tortas',
    nombre: 'Torta helada',
    descripcion: 'Ideal para cumpleaños y celebraciones.',
    precio: 80000,
    foto: './public/productos/torta.jpg',
    destacado: true,
    opciones: [{ titulo: 'Sabor', tipo: 'sabores', lista: 'tortas', max: 1 }]
  },
  {
    id: 'mini-torta',
    categoria: 'tortas',
    nombre: 'Mini torta helada',
    descripcion: 'La torta helada en tamaño chico.',
    precio: 50000,
    foto: './public/productos/torta.jpg',
    opciones: [{ titulo: 'Sabor', tipo: 'sabores', lista: 'miniTortas', max: 1 }]
  },
  {
    id: 'torta-porcion',
    categoria: 'tortas',
    nombre: 'Torta helada por porción',
    descripcion: 'Una porción de torta helada.',
    precio: 13000,
    foto: './public/productos/torta.jpg',
    opciones: [{ titulo: 'Sabor', tipo: 'sabores', lista: 'tortas', max: 1 }]
  },

  /* ---------- COPAS D ---------- */
  { id: 'copa-chocolate', categoria: 'copas', nombre: 'Copa D Chocolate', descripcion: 'Helado con salsa de chocolate, confites y barquillo.', precio: 22000, foto: './public/productos/copa-chocolate.jpg' },
  { id: 'copa-almendras', categoria: 'copas', nombre: 'Copa D Almendras', descripcion: 'Helado con almendras, dulce de leche y barquillo.', precio: 22000, foto: './public/productos/copa-almendras.jpg' },
  { id: 'copa-oreo', categoria: 'copas', nombre: 'Copa D Oreo', descripcion: 'Helado con galletas Oreo, dulce de leche y barquillo.', precio: 22000, foto: './public/productos/copa-oreo.jpg' },
  { id: 'copa-frutilla', categoria: 'copas', nombre: 'Copa D Frutilla', descripcion: 'Helado con frutillas frescas, crema y salsa de frutilla.', precio: 25000, foto: './public/productos/copa-frutilla.jpg' },
  { id: 'copa-pistacho', categoria: 'copas', nombre: 'Copa D Pistacho', descripcion: 'Helado de pistacho con salsa de chocolate y barquillo.', precio: 30000, foto: './public/productos/copa-pistacho.jpg' },

  /* ---------- CAFETERÍA Y JUGOS ---------- */
  { id: 'cafe-negro',       categoria: 'cafe', nombre: 'Café negro',       descripcion: 'Café recién hecho.', precio: 10000, foto: '' },
  { id: 'cafe-con-leche',   categoria: 'cafe', nombre: 'Café con leche',   descripcion: 'Café con leche caliente.', precio: 12000, foto: '' },
  { id: 'cappuccino',       categoria: 'cafe', nombre: 'Cappuccino',       descripcion: 'Café, leche y espuma.', precio: 15000, foto: './public/productos/cappuccino.jpg' },
  { id: 'cappuccino-frio',  categoria: 'cafe', nombre: 'Cappuccino frío',  descripcion: 'Cappuccino bien helado.', precio: 15000, foto: '' },
  { id: 'affogato',         categoria: 'cafe', nombre: 'Affogato',         descripcion: 'Helado bañado con café caliente.', precio: 10000, foto: '' },
  {
    id: 'frappe-caramelo',
    categoria: 'cafe',
    nombre: 'Frappé de caramelo',
    descripcion: 'Café frappé con caramelo.',
    precio: 0,
    foto: '',
    opciones: [
      { titulo: 'Tamaño', tipo: 'unico', items: [
        { nombre: '300 ml', precio: 15000 },
        { nombre: '500 ml', precio: 18000 }
      ]}
    ]
  },
  { id: 'cocido-negro',     categoria: 'cafe', nombre: 'Cocido negro',     descripcion: 'Cocido quemado tradicional.', precio: 3000, foto: '' },
  { id: 'cocido-con-leche', categoria: 'cafe', nombre: 'Cocido con leche', descripcion: 'Cocido quemado con leche.', precio: 5000, foto: '' },
  {
    id: 'jugo',
    categoria: 'cafe',
    nombre: 'Jugo',
    descripcion: 'Jugo natural bien frío.',
    precio: 0,
    foto: './public/productos/jugo.jpg',
    opciones: [
      { titulo: 'Tamaño', tipo: 'unico', items: [
        { nombre: '300 ml', precio: 6000 },
        { nombre: '500 ml', precio: 8000 }
      ]}
    ]
  },

  /* ---------- WAFFLES, MBEJU Y MIXTOS ---------- */
  {
    id: 'waffle',
    categoria: 'meriendas',
    nombre: 'Waffle',
    descripcion: 'Waffle recién hecho. ¡Armalo a tu gusto con los toppings!',
    precio: 12000,
    foto: './public/productos/waffle.jpg',
    opciones: [ TOPPINGS ]
  },
  { id: 'mbeju',  categoria: 'meriendas', nombre: 'Mbeju', descripcion: 'Mbeju casero, calentito.', precio: 8000, foto: './public/productos/mbeju.jpg' },
  { id: 'mixto',  categoria: 'meriendas', nombre: 'Mixto', descripcion: 'Sándwich tostado de jamón y queso.', precio: 6000, foto: './public/productos/mixto.jpg' },

  /* ---------- BEBIDAS ----------
     El nombre en el POS es el de acá + la opción elegida: "Coca Cola" + "1/2L" = "Coca Cola 1/2L". */
  {
    id: 'coca-cola', categoria: 'bebidas', nombre: 'Coca Cola',
    descripcion: 'Bien fría, en vidrio, lata o descartable.', precio: 0,
    opciones: [
      { titulo: 'Tamaño', tipo: 'unico', items: [
        { nombre: 'Vidrio 200ml',     precio: 4000 },
        { nombre: '250ml',            precio: 4500 },
        { nombre: '350ml',            precio: 5000 },
        { nombre: '1/2L',             precio: 7000 },
        { nombre: 'Lata',             precio: 10000 },
        { nombre: '1L Retornable',    precio: 11000 },
        { nombre: 'Descartable 1L',   precio: 11000 },
        { nombre: 'Descartable 2L',   precio: 19000 },
        { nombre: 'Descartable 3L',   precio: 24000 }
      ]}
    ]
  },
  {
    id: 'sprite', categoria: 'bebidas', nombre: 'Sprite',
    descripcion: 'Bien fría, en vidrio o descartable.', precio: 0,
    opciones: [
      { titulo: 'Tamaño', tipo: 'unico', items: [
        { nombre: 'Vidrio 200ml',     precio: 4000 },
        { nombre: '250ml',            precio: 4500 },
        { nombre: '350ml',            precio: 5000 },
        { nombre: '1/2L',             precio: 7000 },
        { nombre: '1L Retornable',    precio: 11000 }
      ]}
    ]
  },
  {
    id: 'fanta', categoria: 'bebidas', nombre: 'Fanta',
    descripcion: 'Naranja o Guaraná, bien fría.', precio: 0,
    opciones: [
      { titulo: 'Tamaño y sabor', tipo: 'unico', items: [
        { nombre: 'Vidrio 200ml Naranja',  precio: 4000 },
        { nombre: 'Vidrio 200ml Guaraná',  precio: 4000 },
        { nombre: '250ml Naranja',         precio: 4500 },
        { nombre: '250ml Guaraná',         precio: 4500 },
        { nombre: '350ml Naranja',         precio: 5000 },
        { nombre: '1/2L Naranja',          precio: 7000 },
        { nombre: '1/2L Guaraná',          precio: 7000 },
        { nombre: '1L Naranja Retornable', precio: 11000 }
      ]}
    ]
  },
  {
    id: 'agua-dasani', categoria: 'bebidas', nombre: 'Agua Dasani',
    descripcion: 'Agua mineral sin gas.', precio: 0,
    opciones: [
      { titulo: 'Tamaño', tipo: 'unico', items: [
        { nombre: '500ml', precio: 4000 },
        { nombre: '990ml', precio: 6000 }
      ]}
    ]
  },
  { id: 'schweppes-tonica', categoria: 'bebidas', nombre: 'Schweppes Tonica 500ml', descripcion: 'Agua tónica bien fría.', precio: 8000 },
  {
    id: 'del-valle', categoria: 'bebidas', nombre: 'Del Valle',
    descripcion: 'Jugo Del Valle en cajita, botella o cartón.', precio: 0,
    opciones: [
      { titulo: 'Tamaño y sabor', tipo: 'unico', items: [
        { nombre: '200ml Durazno',          precio: 4500 },
        { nombre: '200ml Naranja',          precio: 4500 },
        { nombre: '200ml Manzana',          precio: 4500 },
        { nombre: 'Botella 250ml Naranja',  precio: 5000 },
        { nombre: 'Botella 250ml Tropical', precio: 5000 },
        { nombre: '1L Durazno',             precio: 11000 },
        { nombre: '1L Naranja',             precio: 11000 },
        { nombre: '1L Manzana',             precio: 11000 },
        { nombre: 'Botella 1,5L Naranja',   precio: 12000 },
        { nombre: 'Botella 1,5L Tropical',  precio: 12000 },
        { nombre: 'Cartón 1,5L',            precio: 16000 }
      ]}
    ]
  },

  /* ---------- COMBOS ---------- */
  { id: 'combo-cafe-negro-mixto',      categoria: 'combos', nombre: 'Café negro + mixto',       descripcion: 'Café negro y un mixto.', precio: 15000, foto: '' },
  { id: 'combo-cafe-leche-mixto',      categoria: 'combos', nombre: 'Café con leche + mixto',   descripcion: 'Café con leche y un mixto.', precio: 17000, foto: './public/productos/combo-cafe-leche-mixto.jpg' },
  { id: 'combo-cafe-negro-waffle',     categoria: 'combos', nombre: 'Café negro + waffle',      descripcion: 'Café negro y un waffle.', precio: 17000, foto: '' },
  { id: 'combo-cafe-leche-waffle',     categoria: 'combos', nombre: 'Café con leche + waffle',  descripcion: 'Café con leche y un waffle.', precio: 19000, foto: '' },
  { id: 'combo-cappuccino-mixto',      categoria: 'combos', nombre: 'Cappuccino + mixto',       descripcion: 'Cappuccino y un mixto.', precio: 20000, foto: './public/productos/combo-cappuccino-mixto.jpg' },
  { id: 'combo-cappuccino-waffle',     categoria: 'combos', nombre: 'Cappuccino + waffle',      descripcion: 'Cappuccino y un waffle.', precio: 22000, foto: '' },
  { id: 'combo-cocido-mbeju',          categoria: 'combos', nombre: '2 cocidos negros + 2 mbeju', descripcion: 'Para compartir: dos cocidos y dos mbeju.', precio: 17000, foto: './public/productos/combo-cocido-mbeju.jpg' },
  { id: 'combo-jugo-mixto',            categoria: 'combos', nombre: 'Jugo 300 ml + mixto',      descripcion: 'Jugo natural de 300 ml y un mixto.', precio: 12000, foto: './public/productos/combo-jugo-mixto.jpg' }
];
