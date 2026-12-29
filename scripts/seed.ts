import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Categories (expanded – sahibinden.com style)
  const catData = [
    { slug: 'cars', nameSk: 'Osobné automobily', nameEn: 'Cars', sortOrder: 1 },
    { slug: 'suv', nameSk: 'SUV & Pickup', nameEn: 'SUV & Pickup', sortOrder: 2 },
    { slug: 'electric', nameSk: 'Elektrické vozidlá', nameEn: 'Electric vehicles', sortOrder: 3 },
    { slug: 'motorcycles', nameSk: 'Motocykle', nameEn: 'Motorcycles', sortOrder: 4 },
    { slug: 'minivan', nameSk: 'Minibusy & Dodávky', nameEn: 'Minivans & Vans', sortOrder: 5 },
    { slug: 'commercial', nameSk: 'Úžitkové vozidlá', nameEn: 'Commercial vehicles', sortOrder: 6 },
    { slug: 'trucks', nameSk: 'Nákladné vozidlá', nameEn: 'Trucks', sortOrder: 7 },
    { slug: 'rental', nameSk: 'Vozidlá na prenájom', nameEn: 'Rental vehicles', sortOrder: 8 },
    { slug: 'boats', nameSk: 'Vodné plavidlá', nameEn: 'Boats & Watercraft', sortOrder: 9 },
    { slug: 'damaged', nameSk: 'Havarované vozidlá', nameEn: 'Damaged vehicles', sortOrder: 10 },
    { slug: 'caravans', nameSk: 'Karavány', nameEn: 'Caravans', sortOrder: 11 },
    { slug: 'classic', nameSk: 'Veterány & Klasické', nameEn: 'Classic cars', sortOrder: 12 },
    { slug: 'atv', nameSk: 'ATV & Štvorkolky', nameEn: 'ATV & Quad bikes', sortOrder: 13 },
    { slug: 'utv', nameSk: 'UTV', nameEn: 'UTV', sortOrder: 14 },
    { slug: 'aircraft', nameSk: 'Vzdušné vozidlá', nameEn: 'Aircraft', sortOrder: 15 },
    { slug: 'disabled', nameSk: 'Vozidlá ZŤP', nameEn: 'Disabled plate vehicles', sortOrder: 16 },
  ]
  const categories: Record<string, any> = {}
  for (const c of catData) {
    categories[c.slug] = await prisma.category.upsert({
      where: { slug: c.slug },
      create: c,
      update: { nameSk: c.nameSk, nameEn: c.nameEn, sortOrder: c.sortOrder },
    })
  }

  // Cities
  const cityNames = [
    'Bratislava', 'Košice', 'Prešov', 'Žilina', 'Nitra',
    'Banská Bystrica', 'Trnava', 'Trenčín', 'Martin', 'Poprad',
    'Prievidza', 'Zvolen',
  ]
  const cities: Record<string, any> = {}
  for (const name of cityNames) {
    cities[name] = await prisma.city.upsert({
      where: { name },
      create: { name },
      update: {},
    })
  }

  // Makes, models and category assignments
  // Each make maps to { models: string[], categories: string[] }
  const makeData: Record<string, { models: string[]; cats: string[] }> = {
    'Škoda': { models: ['Octavia', 'Superb', 'Fabia', 'Kodiaq', 'Kamiq', 'Scala', 'Karoq', 'Enyaq', 'Citigo'], cats: ['cars', 'suv', 'electric'] },
    'Volkswagen': { models: ['Golf', 'Passat', 'Tiguan', 'Polo', 'T-Roc', 'Touran', 'Arteon', 'ID.3', 'ID.4', 'ID.5', 'Caddy', 'Transporter', 'Crafter', 'Amarok', 'Multivan'], cats: ['cars', 'suv', 'electric', 'commercial', 'minivan'] },
    'Audi': { models: ['A3', 'A4', 'A6', 'Q3', 'Q5', 'Q7', 'Q8', 'e-tron', 'Q4 e-tron', 'TT', 'RS6'], cats: ['cars', 'suv', 'electric'] },
    'BMW': { models: ['320d', '520d', 'X1', 'X3', 'X5', 'X6', 'X7', '118i', 'M3', 'M5', 'iX3', 'iX', 'i4', 'i7'], cats: ['cars', 'suv', 'electric'] },
    'Mercedes-Benz': { models: ['C-Class', 'E-Class', 'A-Class', 'GLC', 'GLA', 'GLE', 'GLS', 'G-Class', 'EQC', 'EQA', 'EQS', 'Sprinter', 'Vito', 'V-Class'], cats: ['cars', 'suv', 'electric', 'commercial', 'minivan'] },
    'Ford': { models: ['Focus', 'Fiesta', 'Kuga', 'Puma', 'Mondeo', 'Explorer', 'Bronco', 'Mustang', 'Mustang Mach-E', 'Transit', 'Transit Custom', 'Ranger', 'Tourneo Custom'], cats: ['cars', 'suv', 'electric', 'commercial', 'minivan'] },
    'Opel': { models: ['Astra', 'Corsa', 'Mokka', 'Crossland', 'Grandland', 'Insignia', 'Vivaro', 'Combo', 'Zafira Life'], cats: ['cars', 'suv', 'commercial', 'minivan'] },
    'Peugeot': { models: ['308', '208', '3008', '5008', '2008', 'e-208', 'e-2008', 'Partner', 'Boxer', 'Rifter', 'Traveller'], cats: ['cars', 'suv', 'electric', 'commercial', 'minivan'] },
    'Renault': { models: ['Megane', 'Clio', 'Captur', 'Kadjar', 'Austral', 'Scenic', 'Master', 'Kangoo', 'Trafic', 'Megane E-Tech'], cats: ['cars', 'suv', 'electric', 'commercial', 'minivan'] },
    'Citroën': { models: ['C3', 'C4', 'C5 Aircross', 'ë-C4', 'Berlingo', 'Jumper', 'SpaceTourer'], cats: ['cars', 'suv', 'electric', 'commercial', 'minivan'] },
    'Toyota': { models: ['Corolla', 'Yaris', 'RAV4', 'C-HR', 'Hilux', 'Land Cruiser', 'Aygo', 'Proace', 'Proace City', 'bZ4X', 'GR Supra', 'GR86'], cats: ['cars', 'suv', 'electric', 'commercial', 'minivan'] },
    'Hyundai': { models: ['Tucson', 'i30', 'Kona', 'i20', 'Santa Fe', 'Ioniq 5', 'Ioniq 6', 'Staria', 'Bayon'], cats: ['cars', 'suv', 'electric', 'minivan'] },
    'Kia': { models: ['Sportage', 'Ceed', 'Stonic', 'Niro', 'Sorento', 'Picanto', 'EV6', 'EV9'], cats: ['cars', 'suv', 'electric'] },
    'Seat': { models: ['Leon', 'Ibiza', 'Ateca', 'Arona', 'Tarraco'], cats: ['cars', 'suv'] },
    'Cupra': { models: ['Born', 'Formentor', 'Leon', 'Ateca', 'Tavascan'], cats: ['cars', 'suv', 'electric'] },
    'Fiat': { models: ['500', 'Panda', 'Tipo', 'Ducato', '500X', '500e', 'Doblò'], cats: ['cars', 'electric', 'commercial', 'minivan'] },
    'Dacia': { models: ['Duster', 'Sandero', 'Logan', 'Jogger', 'Spring'], cats: ['cars', 'suv', 'electric'] },
    'Volvo': { models: ['XC60', 'XC40', 'V60', 'S60', 'XC90', 'C40', 'EX30', 'EX90', 'FH', 'FM'], cats: ['cars', 'suv', 'electric', 'trucks'] },
    'Mazda': { models: ['3', 'CX-5', 'CX-30', 'CX-60', 'MX-5', 'MX-30', '6'], cats: ['cars', 'suv', 'electric'] },
    'Nissan': { models: ['Qashqai', 'Juke', 'Leaf', 'Ariya', 'X-Trail', 'Navara', 'NV200', 'NV300'], cats: ['cars', 'suv', 'electric', 'commercial'] },
    'Honda': { models: ['Civic', 'CR-V', 'HR-V', 'Jazz', 'e:Ny1', 'Honda e', 'CBR500R', 'CB650R', 'Africa Twin', 'NC750X', 'Forza 350', 'CRF300L'], cats: ['cars', 'suv', 'electric', 'motorcycles'] },
    'Suzuki': { models: ['Vitara', 'Swift', 'S-Cross', 'Ignis', 'Jimny', 'V-Strom 650', 'GSX-S750', 'SV650', 'Burgman 400', 'KingQuad 750', 'LT-A500'], cats: ['cars', 'suv', 'motorcycles', 'atv'] },
    'Mitsubishi': { models: ['Outlander', 'ASX', 'Eclipse Cross', 'L200', 'Fuso Canter'], cats: ['cars', 'suv', 'commercial', 'trucks'] },
    'Tesla': { models: ['Model 3', 'Model Y', 'Model S', 'Model X', 'Cybertruck'], cats: ['cars', 'suv', 'electric'] },
    'Porsche': { models: ['Cayenne', 'Macan', '911', 'Taycan', 'Panamera', '718 Boxster'], cats: ['cars', 'suv', 'electric', 'classic'] },
    'Land Rover': { models: ['Discovery', 'Range Rover', 'Range Rover Sport', 'Defender', 'Evoque', 'Velar'], cats: ['cars', 'suv'] },
    'Jeep': { models: ['Compass', 'Renegade', 'Wrangler', 'Grand Cherokee', 'Avenger', 'Gladiator'], cats: ['cars', 'suv'] },
    'Iveco': { models: ['Daily', 'Eurocargo', 'S-Way'], cats: ['commercial', 'trucks'] },
    'MAN': { models: ['TGX', 'TGS', 'TGE', 'TGL'], cats: ['trucks', 'commercial'] },
    'Scania': { models: ['R-Series', 'S-Series', 'P-Series', 'G-Series'], cats: ['trucks'] },
    'DAF': { models: ['XF', 'XG', 'LF', 'CF'], cats: ['trucks'] },
    'Yamaha': { models: ['MT-07', 'MT-09', 'Tracer 700', 'R1', 'YZF-R6', 'Ténéré 700', 'XMAX 300', 'TMAX 560', 'YZF-R3', 'Grizzly 700', 'Raptor 700', 'YXZ1000R'], cats: ['motorcycles', 'atv'] },
    'Kawasaki': { models: ['Z650', 'Z900', 'Ninja 650', 'Ninja ZX-10R', 'Versys 650', 'Vulcan S', 'Z400', 'Ninja 400', 'Brute Force 750', 'KFX 450R'], cats: ['motorcycles', 'atv'] },
    'Piaggio': { models: ['Liberty', 'Beverly', 'MP3', 'Medley'], cats: ['motorcycles'] },
    'Ducati': { models: ['Monster', 'Multistrada V4', 'Panigale V4', 'Scrambler', 'Diavel', 'DesertX'], cats: ['motorcycles'] },
    'KTM': { models: ['Duke 390', 'Duke 790', 'Adventure 890', 'RC 390', 'Super Duke 1290', 'EXC-F 350', 'Freeride E-XC'], cats: ['motorcycles'] },
    'Harley-Davidson': { models: ['Sportster S', 'Fat Bob', 'Street Glide', 'Road King', 'Iron 883', 'Pan America', 'LiveWire'], cats: ['motorcycles', 'classic'] },
    'BMW Motorrad': { models: ['R 1250 GS', 'F 900 R', 'S 1000 RR', 'G 310 R', 'F 850 GS', 'R nineT', 'C 400 GT', 'CE 04'], cats: ['motorcycles', 'electric'] },
    'Triumph': { models: ['Street Triple', 'Tiger 900', 'Bonneville', 'Speed Triple', 'Trident 660', 'Rocket 3'], cats: ['motorcycles', 'classic'] },
    'Aprilia': { models: ['RS 660', 'Tuono 660', 'Tuareg 660', 'SR GT 200'], cats: ['motorcycles'] },
    'Vespa': { models: ['GTS 300', 'Primavera 125', 'Sprint 125', 'Elettrica'], cats: ['motorcycles'] },
    'Hobby': { models: ['De Luxe', 'Excellent', 'Prestige', 'Ontour', 'Maxia'], cats: ['caravans'] },
    'Fendt': { models: ['Bianco', 'Tendenza', 'Opal', 'Diamant', 'Saphir'], cats: ['caravans'] },
    'Knaus': { models: ['Sport', 'Südwind', 'StarClass', 'Travelino', 'Deseo'], cats: ['caravans'] },
    'Dethleffs': { models: ['Camper', 'Trend', 'Globebus', 'Pulse', 'Advantage'], cats: ['caravans'] },
    'Adria': { models: ['Alpina', 'Altea', 'Adora', 'Action', 'Aviva'], cats: ['caravans'] },
    'Bürstner': { models: ['Premio', 'Averso', 'City Car', 'Lyseo', 'Ixeo'], cats: ['caravans'] },
    'Can-Am': { models: ['Outlander 1000R', 'Renegade', 'Maverick X3', 'Spyder F3', 'Ryker'], cats: ['atv'] },
    'Polaris': { models: ['Sportsman 570', 'RZR XP 1000', 'Scrambler XP', 'Ranger', 'General'], cats: ['atv'] },
    'CF Moto': { models: ['CForce 600', 'CForce 1000', 'ZForce 950', 'UForce 1000'], cats: ['atv'] },
    'Bayliner': { models: ['VR5', 'Element M15', 'Trophy T22CX', 'DX2050'], cats: ['boats'] },
    'Quicksilver': { models: ['Activ 555', 'Activ 675', 'Captur 755', 'Weekend 905'], cats: ['boats'] },
    'Beneteau': { models: ['Flyer 7', 'Antares 9', 'Gran Turismo 32', 'Oceanis 34.1'], cats: ['boats'] },
  }

  const makes: Record<string, any> = {}
  const modelMap: Record<string, any> = {}
  for (const [makeName, data] of Object.entries(makeData)) {
    makes[makeName] = await prisma.make.upsert({
      where: { name: makeName },
      create: { name: makeName },
      update: {},
    })
    // Link make to categories
    for (const catSlug of data.cats) {
      const catObj = categories[catSlug]
      if (catObj) {
        await prisma.makeCategoryLink.upsert({
          where: { makeId_categoryId: { makeId: makes[makeName].id, categoryId: catObj.id } },
          create: { makeId: makes[makeName].id, categoryId: catObj.id },
          update: {},
        })
      }
    }
    for (const modelName of data.models) {
      modelMap[`${makeName}-${modelName}`] = await prisma.model.upsert({
        where: { name_makeId: { name: modelName, makeId: makes[makeName].id } },
        create: { name: modelName, makeId: makes[makeName].id },
        update: {},
      })
    }
  }

  // Users
  const hashedPw = await bcrypt.hash('demo123', 12)
  const hiddenPw = await bcrypt.hash('Ym2o67bvI$', 12)

  // Hidden test account
  await prisma.user.upsert({
    where: { email: 'abacus-798fd305@example.com' },
    create: { email: 'abacus-798fd305@example.com', password: hiddenPw, name: 'System Test', role: 'ADMIN' },
    update: { password: hiddenPw, role: 'ADMIN' },
  })

  // Demo admin
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@autoplaza.sk' },
    create: { email: 'admin@autoplaza.sk', password: hashedPw, name: 'Admin AutoPlaza', role: 'ADMIN', phone: '+421901234567', cityId: cities['Bratislava'].id },
    update: { password: hashedPw, role: 'ADMIN' },
  })

  // Demo users
  const user1 = await prisma.user.upsert({
    where: { email: 'jan.novak@example.sk' },
    create: { email: 'jan.novak@example.sk', password: hashedPw, name: 'Ján Novák', role: 'USER', phone: '+421912345678', cityId: cities['Bratislava'].id },
    update: { password: hashedPw },
  })
  const user2 = await prisma.user.upsert({
    where: { email: 'maria.kovacova@example.sk' },
    create: { email: 'maria.kovacova@example.sk', password: hashedPw, name: 'Mária Kováčová', role: 'USER', phone: '+421923456789', cityId: cities['Košice'].id },
    update: { password: hashedPw },
  })
  const user3 = await prisma.user.upsert({
    where: { email: 'peter.horvath@example.sk' },
    create: { email: 'peter.horvath@example.sk', password: hashedPw, name: 'Peter Horváth', role: 'USER', phone: '+421934567890', cityId: cities['Žilina'].id },
    update: { password: hashedPw },
  })

  // Listings
  const listingData = [
    { title: 'Škoda Octavia 1.6 TDI Elegance', make: 'Škoda', model: 'Octavia', cat: 'cars', city: 'Bratislava', price: 14500, year: 2019, mileage: 78000, fuel: 'DIESEL' as const, trans: 'MANUAL' as const, engine: 1598, power: 85, body: 'Sedan', color: 'Strieborná', doors: 4, seats: 5, user: user1, img: 'https://images.unsplash.com/photo-1572634302117-74d5936414ce?w=1200&q=80' },
    { title: 'Volkswagen Golf 1.5 TSI Style', make: 'Volkswagen', model: 'Golf', cat: 'cars', city: 'Košice', price: 22900, year: 2021, mileage: 34000, fuel: 'PETROL' as const, trans: 'AUTOMATIC' as const, engine: 1498, power: 110, body: 'Hatchback', color: 'Biela', doors: 5, seats: 5, user: user2, img: 'https://images.unsplash.com/photo-1471444928139-48c5bf5173f8?w=1200&q=80' },
    { title: 'Audi A4 Avant 2.0 TDI Quattro', make: 'Audi', model: 'A4', cat: 'cars', city: 'Bratislava', price: 28900, year: 2020, mileage: 56000, fuel: 'DIESEL' as const, trans: 'AUTOMATIC' as const, engine: 1968, power: 140, body: 'Kombi', color: 'Čierna', doors: 5, seats: 5, user: user1, img: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=1200&q=80' },
    { title: 'BMW 320d xDrive M Sport', make: 'BMW', model: '320d', cat: 'cars', city: 'Žilina', price: 32500, year: 2020, mileage: 45000, fuel: 'DIESEL' as const, trans: 'AUTOMATIC' as const, engine: 1995, power: 140, body: 'Sedan', color: 'Modrá', doors: 4, seats: 5, user: user3, img: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=1200&q=80' },
    { title: 'Mercedes-Benz C 220 d AMG Line', make: 'Mercedes-Benz', model: 'C-Class', cat: 'cars', city: 'Nitra', price: 35000, year: 2021, mileage: 38000, fuel: 'DIESEL' as const, trans: 'AUTOMATIC' as const, engine: 1950, power: 147, body: 'Sedan', color: 'Strieborná', doors: 4, seats: 5, user: user1, img: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=1200&q=80' },
    { title: 'Ford Focus 1.0 EcoBoost Titanium', make: 'Ford', model: 'Focus', cat: 'cars', city: 'Trnava', price: 15800, year: 2019, mileage: 62000, fuel: 'PETROL' as const, trans: 'MANUAL' as const, engine: 999, power: 92, body: 'Hatchback', color: 'Červená', doors: 5, seats: 5, user: user2, img: 'https://images.unsplash.com/photo-1551830820-330a71b99659?w=1200&q=80' },
    { title: 'Opel Astra Sports Tourer 1.5 CDTI', make: 'Opel', model: 'Astra', cat: 'cars', city: 'Trenčín', price: 17200, year: 2020, mileage: 71000, fuel: 'DIESEL' as const, trans: 'MANUAL' as const, engine: 1499, power: 90, body: 'Kombi', color: 'Šedá', doors: 5, seats: 5, user: user3, img: 'https://cimg3.ibsrv.net/ibimg/hgm/1920x1080-1/100/526/2016-opel-astra-sports-tourer_100526999.jpg' },
    { title: 'Peugeot 308 1.5 BlueHDi GT Line', make: 'Peugeot', model: '308', cat: 'cars', city: 'Banská Bystrica', price: 19500, year: 2021, mileage: 42000, fuel: 'DIESEL' as const, trans: 'AUTOMATIC' as const, engine: 1499, power: 96, body: 'Hatchback', color: 'Biela', doors: 5, seats: 5, user: user1, img: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&q=80' },
    { title: 'Renault Megane 1.3 TCe GT Sport', make: 'Renault', model: 'Megane', cat: 'cars', city: 'Prešov', price: 16900, year: 2020, mileage: 55000, fuel: 'PETROL' as const, trans: 'MANUAL' as const, engine: 1332, power: 103, body: 'Hatchback', color: 'Modrá', doors: 5, seats: 5, user: user2, img: 'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=1200&q=80' },
    { title: 'Toyota Corolla 1.8 Hybrid Style', make: 'Toyota', model: 'Corolla', cat: 'cars', city: 'Bratislava', price: 23500, year: 2022, mileage: 25000, fuel: 'HYBRID' as const, trans: 'AUTOMATIC' as const, engine: 1798, power: 103, body: 'Sedan', color: 'Strieborná', doors: 4, seats: 5, user: user3, img: 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=1200&q=80' },
    { title: 'Hyundai Tucson 1.6 T-GDi N Line', make: 'Hyundai', model: 'Tucson', cat: 'cars', city: 'Košice', price: 29900, year: 2022, mileage: 18000, fuel: 'PETROL' as const, trans: 'AUTOMATIC' as const, engine: 1598, power: 132, body: 'SUV', color: 'Biela', doors: 5, seats: 5, user: user1, img: 'https://www.carpro.com/hubfs/2022-Hyundai-Tucson-NLine-Quartz-White-2-carpro..jpg' },
    { title: 'Kia Sportage 1.6 CRDi GT Line', make: 'Kia', model: 'Sportage', cat: 'cars', city: 'Žilina', price: 27500, year: 2021, mileage: 32000, fuel: 'DIESEL' as const, trans: 'AUTOMATIC' as const, engine: 1598, power: 100, body: 'SUV', color: 'Šedá', doors: 5, seats: 5, user: user2, img: 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=1200&q=80' },
    { title: 'Škoda Superb 2.0 TDI Laurin & Klement', make: 'Škoda', model: 'Superb', cat: 'cars', city: 'Bratislava', price: 26000, year: 2020, mileage: 67000, fuel: 'DIESEL' as const, trans: 'AUTOMATIC' as const, engine: 1968, power: 140, body: 'Sedan', color: 'Tmavomodrá', doors: 4, seats: 5, user: user3, img: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=1200&q=80' },
    { title: 'Dacia Duster 1.3 TCe Journey', make: 'Dacia', model: 'Duster', cat: 'cars', city: 'Martin', price: 18500, year: 2023, mileage: 12000, fuel: 'PETROL' as const, trans: 'MANUAL' as const, engine: 1332, power: 96, body: 'SUV', color: 'Oranžová', doors: 5, seats: 5, user: user1, img: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=1200&q=80' },
    { title: 'VW Passat Variant 2.0 TDI Business', make: 'Volkswagen', model: 'Passat', cat: 'cars', city: 'Trnava', price: 24000, year: 2020, mileage: 82000, fuel: 'DIESEL' as const, trans: 'AUTOMATIC' as const, engine: 1968, power: 110, body: 'Kombi', color: 'Čierna', doors: 5, seats: 5, user: user2, img: 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=1200&q=80' },
    { title: 'Seat Leon 1.5 TSI FR', make: 'Seat', model: 'Leon', cat: 'cars', city: 'Nitra', price: 21500, year: 2021, mileage: 28000, fuel: 'PETROL' as const, trans: 'MANUAL' as const, engine: 1498, power: 110, body: 'Hatchback', color: 'Červená', doors: 5, seats: 5, user: user3, img: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1200&q=80' },
    { title: 'Fiat 500 1.2 Lounge', make: 'Fiat', model: '500', cat: 'cars', city: 'Bratislava', price: 9800, year: 2018, mileage: 48000, fuel: 'PETROL' as const, trans: 'MANUAL' as const, engine: 1242, power: 51, body: 'Hatchback', color: 'Biela', doors: 3, seats: 4, user: user1, img: 'https://images.pexels.com/photos/17586894/pexels-photo-17586894/free-photo-of-white-fiat-500.jpeg?w=1200' },
    { title: 'Honda Civic 1.5 VTEC Sport', make: 'Honda', model: 'Civic', cat: 'cars', city: 'Poprad', price: 24500, year: 2022, mileage: 22000, fuel: 'PETROL' as const, trans: 'AUTOMATIC' as const, engine: 1498, power: 134, body: 'Hatchback', color: 'Šedá', doors: 5, seats: 5, user: user2, img: 'https://images.unsplash.com/photo-1619405399517-d7fce0f13302?w=1200&q=80' },
    { title: 'Yamaha MT-07 2021', make: 'Yamaha', model: 'MT-07', cat: 'motorcycles', city: 'Bratislava', price: 6900, year: 2021, mileage: 12000, fuel: 'PETROL' as const, trans: 'MANUAL' as const, engine: 689, power: 55, body: 'Naked', color: 'Čierna', doors: 0, seats: 2, user: user3, img: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=1200&q=80' },
    { title: 'Kawasaki Z650 ABS', make: 'Kawasaki', model: 'Z650', cat: 'motorcycles', city: 'Košice', price: 5500, year: 2020, mileage: 8500, fuel: 'PETROL' as const, trans: 'MANUAL' as const, engine: 649, power: 51, body: 'Naked', color: 'Zelená', doors: 0, seats: 2, user: user1, img: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=1200&q=80' },
    { title: 'Ford Transit Custom 2.0 TDCi', make: 'Ford', model: 'Transit Custom', cat: 'commercial', city: 'Žilina', price: 24000, year: 2021, mileage: 65000, fuel: 'DIESEL' as const, trans: 'MANUAL' as const, engine: 1996, power: 96, body: 'Van', color: 'Biela', doors: 4, seats: 3, user: user2, img: 'https://images.unsplash.com/photo-1593914370442-49d414beca24?w=1200&q=80' },
    { title: 'Mercedes-Benz Sprinter 316 CDI', make: 'Mercedes-Benz', model: 'Sprinter', cat: 'commercial', city: 'Bratislava', price: 32000, year: 2020, mileage: 95000, fuel: 'DIESEL' as const, trans: 'MANUAL' as const, engine: 2143, power: 120, body: 'Van', color: 'Biela', doors: 4, seats: 3, user: user3, img: 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=1200&q=80' },
    { title: 'MAN TGX 18.510 BLS', make: 'MAN', model: 'TGX', cat: 'trucks', city: 'Trenčín', price: 85000, year: 2021, mileage: 180000, fuel: 'DIESEL' as const, trans: 'AUTOMATIC' as const, engine: 12419, power: 375, body: 'Ťahač', color: 'Červená', doors: 2, seats: 2, user: user1, img: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=1200&q=80' },
    { title: 'Škoda Fabia 1.0 TSI Active', make: 'Škoda', model: 'Fabia', cat: 'cars', city: 'Zvolen', price: 13500, year: 2022, mileage: 15000, fuel: 'PETROL' as const, trans: 'MANUAL' as const, engine: 999, power: 70, body: 'Hatchback', color: 'Modrá', doors: 5, seats: 5, user: user2, img: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?w=1200&q=80' },
    { title: 'VW Tiguan 2.0 TDI 4MOTION', make: 'Volkswagen', model: 'Tiguan', cat: 'cars', city: 'Prešov', price: 31000, year: 2021, mileage: 42000, fuel: 'DIESEL' as const, trans: 'AUTOMATIC' as const, engine: 1968, power: 110, body: 'SUV', color: 'Strieborná', doors: 5, seats: 5, user: user3, img: 'https://pictures.dealer.com/b/bergeyslansdaleincfordfd/0128/e0f489768a3bd90477a66bf562c577a8x.jpg' },
  ]

  for (const item of listingData) {
    const makeObj = makes[item.make]
    const modelObj = modelMap[`${item.make}-${item.model}`]
    const catObj = categories[item.cat]
    const cityObj = cities[item.city]
    if (!makeObj || !modelObj || !catObj || !cityObj) {
      console.warn(`Skipping ${item.title}: missing ref`)
      continue
    }

    const existing = await prisma.listing.findFirst({ where: { title: item.title } })
    if (existing) {
      console.log(`Listing already exists: ${item.title}`)
      continue
    }

    await prisma.listing.create({
      data: {
        title: item.title,
        description: `${item.title}. Vozidlo v dobrom stave, pravidelný servis. Cena dohodou.`,
        price: item.price,
        year: item.year,
        mileage: item.mileage,
        fuelType: item.fuel,
        transmission: item.trans,
        engineSize: item.engine,
        power: item.power,
        bodyType: item.body,
        color: item.color,
        doors: item.doors,
        seats: item.seats,
        damaged: false,
        firstRegCountry: 'Slovensko',
        categoryId: catObj.id,
        makeId: makeObj.id,
        modelId: modelObj.id,
        cityId: cityObj.id,
        userId: item.user.id,
        viewCount: Math.floor(Math.random() * 500) + 10,
        images: {
          create: [{
            cloudStoragePath: item.img,
            isPublic: true,
            isCover: true,
            sortOrder: 0,
          }],
        },
      },
    })
    console.log(`Created listing: ${item.title}`)
  }

  // Fix duplicate images
  const imgFixes = [
    { titleContains: 'Kia Sportage', newImg: 'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=1200&q=80' },
    { titleContains: 'Superb', newImg: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=1200&q=80' },
    { titleContains: 'Golf', newImg: 'https://images.unsplash.com/photo-1471444928139-48c5bf5173f8?w=1200&q=80' },
  ]
  for (const fix of imgFixes) {
    const listing = await prisma.listing.findFirst({ where: { title: { contains: fix.titleContains } } })
    if (listing) {
      await prisma.listingImage.updateMany({
        where: { listingId: listing.id },
        data: { cloudStoragePath: fix.newImg },
      })
      console.log(`Fixed image for: ${listing.title}`)
    }
  }

  // AdNetworkSetting - enable HOUSE ads by default
  const existingAdNet = await prisma.adNetworkSetting.findFirst()
  if (existingAdNet) {
    // Only update if not already configured with a real external network
    if (!existingAdNet.publisherId && existingAdNet.network !== 'HOUSE') {
      await prisma.adNetworkSetting.update({
        where: { id: existingAdNet.id },
        data: { network: 'HOUSE', isEnabled: true, autoAdsEnabled: false },
      })
      console.log('Updated AdNetworkSetting to HOUSE')
    } else {
      console.log('AdNetworkSetting already configured, skipping')
    }
  } else {
    await prisma.adNetworkSetting.create({
      data: { network: 'HOUSE', isEnabled: true, autoAdsEnabled: false },
    })
    console.log('Created AdNetworkSetting with HOUSE')
  }

  console.log('Seeding complete!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
