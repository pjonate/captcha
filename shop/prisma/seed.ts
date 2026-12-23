import { PrismaClient, Role, Room } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

type Finish = {
  key: string;
  label: string;
  color: string;
  priceDelta: number;
  stock: number;
};

const finishes: Finish[] = [
  { key: "natural", label: "Madera natural", color: "#b8784b", priceDelta: 0, stock: 4 },
  { key: "terracotta", label: "Terracota", color: "#c9583d", priceDelta: 1800, stock: 3 },
  { key: "carbon", label: "Carbón", color: "#343438", priceDelta: 2600, stock: 2 },
  { key: "bronze", label: "Bronce envejecido", color: "#92704c", priceDelta: 3200, stock: 1 },
];

const products = [
  { slug: "arco-norte", name: "Arco Norte", description: "Una curva serena que acompaña el sofá sin dominarlo.", room: Room.LIVING, measurements: "Ø 38 × H 42 cm", lightTemperature: "2700 K · cálida", collectionLabel: "Volúmenes tranquilos", base: 12900, shape: 0 },
  { slug: "cosecha", name: "Cosecha", description: "Pantalla baja y luz envolvente para sobremesas largas.", room: Room.DINING, measurements: "Ø 48 × H 24 cm", lightTemperature: "2400 K · ámbar", collectionLabel: "Volúmenes tranquilos", base: 14900, shape: 1 },
  { slug: "nube-baja", name: "Nube baja", description: "Un halo blando para leer y bajar el ritmo al final del día.", room: Room.BEDROOM, measurements: "Ø 31 × H 18 cm", lightTemperature: "2700 K · cálida", collectionLabel: "Luz doméstica", base: 8900, shape: 2 },
  { slug: "linea-de-tarde", name: "Línea de tarde", description: "Geometría horizontal para escritorios con poca profundidad.", room: Room.OFFICE, measurements: "L 46 × A 10 × H 38 cm", lightTemperature: "3000 K · neutra cálida", collectionLabel: "Luz doméstica", base: 11900, shape: 3 },
  { slug: "umbral", name: "Umbral", description: "Una pieza vertical que convierte la entrada en bienvenida.", room: Room.ENTRY, measurements: "L 18 × A 14 × H 36 cm", lightTemperature: "2700 K · cálida", collectionLabel: "Gestos de entrada", base: 9900, shape: 4 },
  { slug: "patio-quieto", name: "Patio quieto", description: "Luz de sobremesa para una terraza que pide conversación.", room: Room.TERRACE, measurements: "Ø 22 × H 29 cm", lightTemperature: "2200 K · vela", collectionLabel: "Gestos de entrada", base: 10900, shape: 5 },
  { slug: "ovalo-sur", name: "Óvalo Sur", description: "Un óvalo de sobremesa con presencia escultórica y ligera.", room: Room.LIVING, measurements: "L 28 × A 18 × H 34 cm", lightTemperature: "2700 K · cálida", collectionLabel: "Materia cercana", base: 13900, shape: 6 },
  { slug: "mesa-de-lino", name: "Mesa de lino", description: "La proporción justa para una mesilla y un libro abierto.", room: Room.BEDROOM, measurements: "Ø 19 × H 26 cm", lightTemperature: "2400 K · ámbar", collectionLabel: "Materia cercana", base: 7900, shape: 7 },
  { slug: "pliegue", name: "Pliegue", description: "Una lámina plegada que deja escapar un borde de luz.", room: Room.OFFICE, measurements: "L 24 × A 16 × H 30 cm", lightTemperature: "3000 K · neutra cálida", collectionLabel: "Materia cercana", base: 11500, shape: 8 },
  { slug: "esquina-arcilla", name: "Esquina arcilla", description: "Pantalla cálida para rincones de lectura y conversación.", room: Room.LIVING, measurements: "L 24 × A 24 × H 48 cm", lightTemperature: "2700 K · cálida", collectionLabel: "Arcillas", base: 15900, shape: 9 },
  { slug: "brisa", name: "Brisa", description: "Una silueta liviana que se mueve visualmente con el aire.", room: Room.TERRACE, measurements: "Ø 26 × H 32 cm", lightTemperature: "2200 K · vela", collectionLabel: "Arcillas", base: 12500, shape: 10 },
  { slug: "bisel", name: "Bisel", description: "Un prisma pequeño para iluminar sin reflejos el recibidor.", room: Room.ENTRY, measurements: "L 16 × A 16 × H 28 cm", lightTemperature: "2700 K · cálida", collectionLabel: "Arcillas", base: 9400, shape: 11 },
] as const;

function svgFor(shape: number, color: string, productName: string, finishLabel: string): string {
  const common = `fill="${color}" stroke="#2b2522" stroke-width="2.2" stroke-linejoin="round"`;
  const shapes = [
    `<path ${common} d="M40 116V61c0-25 20-43 44-43s44 18 44 43v55H40Z"/><path fill="#f4ead9" stroke="#2b2522" stroke-width="2.2" d="M46 68h76v48H46z"/><path fill="#e5c59b" d="M58 80h52v20H58z"/>`,
    `<path ${common} d="M22 65c17 22 39 32 62 32s45-10 62-32l-12-29H34L22 65Z"/><path fill="#f4ead9" stroke="#2b2522" stroke-width="2.2" d="M35 36h98"/><circle cx="84" cy="74" r="10" fill="#f1bb66"/>`,
    `<path ${common} d="M42 76c0-25 19-44 42-44s42 19 42 44v29H42V76Z"/><path fill="#f4ead9" stroke="#2b2522" stroke-width="2.2" d="M50 80h68v25H50z"/><circle cx="84" cy="91" r="7" fill="#eec36f"/>`,
    `<path ${common} d="M34 106 46 46h76l12 60H34Z"/><path fill="#f4ead9" stroke="#2b2522" stroke-width="2.2" d="m58 46 8 60M110 46l-8 60"/><path fill="#eec36f" d="M72 66h24v24H72z"/>`,
    `<path ${common} d="M50 120V39h68v81H50Z"/><path fill="#f4ead9" stroke="#2b2522" stroke-width="2.2" d="M58 48h52v57H58z"/><path fill="#eec36f" d="M67 62h34v24H67z"/>`,
    `<path ${common} d="M40 47h88l-10 68H50L40 47Z"/><path fill="#f4ead9" stroke="#2b2522" stroke-width="2.2" d="M50 47h68"/><path fill="#eec36f" d="M62 70h44v20H62z"/>`,
    `<path ${common} d="M31 91 69 40c8-11 22-11 30 0l38 51-18 25H49L31 91Z"/><path fill="#f4ead9" stroke="#2b2522" stroke-width="2.2" d="m50 91 34-45 34 45"/><circle cx="84" cy="88" r="8" fill="#eec36f"/>`,
    `<path ${common} d="M49 55c0-15 15-27 35-27s35 12 35 27v59H49V55Z"/><path fill="#f4ead9" stroke="#2b2522" stroke-width="2.2" d="M58 60h52v54H58z"/><path fill="#eec36f" d="M70 78h28v18H70z"/>`,
    `<path ${common} d="m30 105 27-66h54l27 66H30Z"/><path fill="#f4ead9" stroke="#2b2522" stroke-width="2.2" d="M58 43v62M110 43v62"/><path fill="#eec36f" d="M71 65h26v22H71z"/>`,
    `<path ${common} d="M46 117V47c0-13 17-24 38-24s38 11 38 24v70H46Z"/><path fill="#f4ead9" stroke="#2b2522" stroke-width="2.2" d="M56 52h56v52H56z"/><path fill="#eec36f" d="M69 65h30v21H69z"/>`,
    `<path ${common} d="m26 82 31-43h54l31 43-18 34H44L26 82Z"/><path fill="#f4ead9" stroke="#2b2522" stroke-width="2.2" d="M45 82h76"/><circle cx="84" cy="82" r="9" fill="#eec36f"/>`,
    `<path ${common} d="M40 41h88l-13 76H53L40 41Z"/><path fill="#f4ead9" stroke="#2b2522" stroke-width="2.2" d="M54 50h60v54H54z"/><path fill="#eec36f" d="M69 66h30v18H69z"/>`,
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 168 140" role="img" aria-label="${productName}, acabado ${finishLabel}"><title>${productName} · ${finishLabel}</title><rect width="168" height="140" rx="16" fill="#f4ead9"/>${shapes[shape]}<path d="M26 123h116" stroke="#2b2522" stroke-width="2.2" stroke-linecap="round" opacity=".4"/></svg>`;
}

async function main(): Promise<void> {
  await prisma.paymentEvent.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.stockReservation.deleteMany();
  await prisma.orderLine.deleteMany();
  await prisma.order.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await hash("demo", 10);
  await prisma.user.create({ data: { name: "Sofía Demo", email: "sofia@atelier.test", passwordHash, role: Role.BUYER } });
  await prisma.user.create({ data: { name: "Admin Atelier", email: "admin@atelier.test", passwordHash, role: Role.ADMIN } });

  for (const product of products) {
    await prisma.product.create({
      data: {
        slug: product.slug,
        name: product.name,
        description: product.description,
        room: product.room,
        measurements: product.measurements,
        lightTemperature: product.lightTemperature,
        collectionLabel: product.collectionLabel,
        variants: {
          create: finishes.map((finish) => ({
            sku: `AL-${product.slug.toUpperCase()}-${finish.key.toUpperCase()}`,
            finish: finish.key,
            finishLabel: finish.label,
            colorHex: finish.color,
            priceCents: product.base + finish.priceDelta,
            stock: product.slug === "cosecha" && finish.key === "terracotta" ? 1 : product.slug === "patio-quieto" && finish.key === "carbon" ? 0 : finish.stock,
            illustrationSvg: svgFor(product.shape, finish.color, product.name, finish.label),
          })),
        },
      },
    });
  }

  console.log(`Seeded ${products.length} products, ${products.length * finishes.length} variants and 2 demo users.`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
