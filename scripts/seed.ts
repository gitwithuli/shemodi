import { db as getDb, categories, locations, listings, users, type Category, type Location } from '../src/lib/db';

const db = getDb();
import { v4 as uuidv4 } from 'uuid';

const carMakes = ['BMW', 'Mercedes-Benz', 'Toyota', 'Lexus', 'Hyundai', 'Kia', 'Volkswagen', 'Audi', 'Ford', 'Honda'];
const carModels: Record<string, string[]> = {
  'BMW': ['X5', 'X3', '3 Series', '5 Series', 'X1', '7 Series'],
  'Mercedes-Benz': ['E-Class', 'C-Class', 'GLE', 'GLC', 'S-Class', 'A-Class'],
  'Toyota': ['Camry', 'RAV4', 'Prius', 'Land Cruiser', 'Corolla', 'Highlander'],
  'Lexus': ['RX 350', 'ES 350', 'NX', 'GX', 'IS', 'LX'],
  'Hyundai': ['Tucson', 'Santa Fe', 'Sonata', 'Elantra', 'Palisade', 'Kona'],
  'Kia': ['Sportage', 'Sorento', 'K5', 'Seltos', 'Carnival', 'Stinger'],
  'Volkswagen': ['Tiguan', 'Passat', 'Golf', 'Jetta', 'Atlas', 'ID.4'],
  'Audi': ['Q5', 'Q7', 'A4', 'A6', 'Q3', 'e-tron'],
  'Ford': ['Explorer', 'Mustang', 'F-150', 'Escape', 'Bronco', 'Edge'],
  'Honda': ['CR-V', 'Accord', 'Civic', 'HR-V', 'Pilot', 'Odyssey'],
};

const fuelTypes = ['petrol', 'diesel', 'hybrid', 'electric', 'gas'];
const transmissions = ['automatic', 'manual', 'tiptronic'];
const propertyTypes = ['apartment', 'house', 'commercial', 'land'];

const istanbulDistricts = [
  { slug: 'kadikoy', nameKa: 'ქადიქოი', nameTr: 'Kadıköy', nameAz: 'Kadıköy', nameHy: 'Kadikoy', nameEn: 'Kadikoy' },
  { slug: 'besiktas', nameKa: 'ბეშიქთაში', nameTr: 'Beşiktaş', nameAz: 'Beşiktaş', nameHy: 'Beshiktash', nameEn: 'Besiktas' },
  { slug: 'sisli', nameKa: 'შიშლი', nameTr: 'Şişli', nameAz: 'Şişli', nameHy: 'Shishli', nameEn: 'Sisli' },
  { slug: 'bakirkoy', nameKa: 'ბაქირქოი', nameTr: 'Bakırköy', nameAz: 'Bakırköy', nameHy: 'Bakirkoy', nameEn: 'Bakirkoy' },
  { slug: 'uskudar', nameKa: 'უსქუდარი', nameTr: 'Üsküdar', nameAz: 'Üsküdar', nameHy: 'Yuskudar', nameEn: 'Uskudar' },
  { slug: 'fatih', nameKa: 'ფატიჰი', nameTr: 'Fatih', nameAz: 'Fatih', nameHy: 'Fatih', nameEn: 'Fatih' },
  { slug: 'beyoglu', nameKa: 'ბეიოღლუ', nameTr: 'Beyoğlu', nameAz: 'Beyoğlu', nameHy: 'Beyoglu', nameEn: 'Beyoglu' },
  { slug: 'sariyer', nameKa: 'სარიიერი', nameTr: 'Sarıyer', nameAz: 'Sarıyer', nameHy: 'Sariyer', nameEn: 'Sariyer' },
];

function randomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function seedCategories() {
  console.log('Seeding categories...');

  const categoryData = [
    { slug: 'cars', nameKa: 'ავტომობილები', nameTr: 'Araçlar', nameAz: 'Avtomobillər', nameHy: 'Avtomekhenaner', nameEn: 'Cars', icon: 'truck', sortOrder: 1 },
    { slug: 'real-estate', nameKa: 'უძრავი ქონება', nameTr: 'Emlak', nameAz: 'Daşınmaz əmlak', nameHy: 'Ansharj guyq', nameEn: 'Real Estate', icon: 'building', sortOrder: 2 },
    { slug: 'electronics', nameKa: 'ელექტრონიკა', nameTr: 'Elektronik', nameAz: 'Elektronika', nameHy: 'Elektronika', nameEn: 'Electronics', icon: 'phone', sortOrder: 3 },
    { slug: 'furniture', nameKa: 'ავეჯი', nameTr: 'Mobilya', nameAz: 'Mebel', nameHy: 'Kahuyq', nameEn: 'Furniture', icon: 'home', sortOrder: 4 },
    { slug: 'clothing', nameKa: 'ტანსაცმელი', nameTr: 'Giyim', nameAz: 'Geyim', nameHy: 'Hagust', nameEn: 'Clothing', icon: 'shirt', sortOrder: 5 },
    { slug: 'services', nameKa: 'სერვისები', nameTr: 'Hizmetler', nameAz: 'Xidmətlər', nameHy: 'Tsarayutyunner', nameEn: 'Services', icon: 'wrench', sortOrder: 6 },
  ];

  for (const cat of categoryData) {
    await db.insert(categories).values(cat).onConflictDoNothing();
  }

  console.log(`Seeded ${categoryData.length} categories`);
}

async function seedLocations() {
  console.log('Seeding locations...');

  // Turkey
  const [turkey] = await db.insert(locations).values({
    slug: 'turkey',
    nameKa: 'თურქეთი',
    nameTr: 'Türkiye',
    nameAz: 'Türkiyə',
    nameHy: 'Turkia',
    nameEn: 'Turkey',
    kind: 'country',
    lat: '39.9334',
    lng: '32.8597',
  }).onConflictDoNothing().returning();

  // Cities
  const cities = [
    { slug: 'istanbul', nameKa: 'სტამბოლი', nameTr: 'İstanbul', nameAz: 'İstanbul', nameHy: 'Istanbul', nameEn: 'Istanbul', lat: '41.0082', lng: '28.9784' },
    { slug: 'ankara', nameKa: 'ანკარა', nameTr: 'Ankara', nameAz: 'Ankara', nameHy: 'Ankara', nameEn: 'Ankara', lat: '39.9334', lng: '32.8597' },
    { slug: 'izmir', nameKa: 'იზმირი', nameTr: 'İzmir', nameAz: 'İzmir', nameHy: 'Izmir', nameEn: 'Izmir', lat: '38.4237', lng: '27.1428' },
    { slug: 'baku', nameKa: 'ბაქუ', nameTr: 'Bakü', nameAz: 'Bakı', nameHy: 'Baqu', nameEn: 'Baku', lat: '40.4093', lng: '49.8671' },
    { slug: 'yerevan', nameKa: 'ერევანი', nameTr: 'Erivan', nameAz: 'Yerevan', nameHy: 'Yerevan', nameEn: 'Yerevan', lat: '40.1792', lng: '44.4991' },
  ];

  for (const city of cities) {
    const [inserted] = await db.insert(locations).values({
      ...city,
      kind: 'city',
      parentId: turkey?.id,
    }).onConflictDoNothing().returning();

    // Add Istanbul districts
    if (city.slug === 'istanbul' && inserted) {
      for (const district of istanbulDistricts) {
        await db.insert(locations).values({
          ...district,
          kind: 'district',
          parentId: inserted.id,
        }).onConflictDoNothing();
      }
    }
  }

  console.log('Seeded locations');
}

async function seedUsers() {
  console.log('Seeding users...');

  const userData: {
    id: string;
    email: string;
    phone: string;
    name: string;
    type: 'individual' | 'dealer';
    verified: boolean;
  }[] = [];
  for (let i = 1; i <= 20; i++) {
    userData.push({
      id: uuidv4(),
      email: `user${i}@gemarket.com`,
      phone: `+90 5${randomInt(10, 99)} ${randomInt(100, 999)} ${randomInt(10, 99)} ${randomInt(10, 99)}`,
      name: `User ${i}`,
      type: i <= 3 ? 'dealer' : 'individual',
      verified: i <= 10,
    });
  }

  for (const user of userData) {
    await db.insert(users).values(user).onConflictDoNothing();
  }

  console.log(`Seeded ${userData.length} users`);
  return userData;
}

async function seedCarListings(userIds: string[], categoryId: number, locationIds: number[]) {
  console.log('Seeding car listings...');

  const carListings = [];
  for (let i = 0; i < 50; i++) {
    const make = randomElement(carMakes);
    const model = randomElement(carModels[make]);
    const year = randomInt(2015, 2024);
    const price = randomInt(30000, 200000);
    const isPromoted = Math.random() < 0.2;

    carListings.push({
      id: uuidv4(),
      slug: slugify(`${make}-${model}-${year}-${i}`),
      userId: randomElement(userIds),
      categoryId,
      locationId: randomElement(locationIds),
      titleKa: `${make} ${model} ${year}`,
      titleTr: `${make} ${model} ${year}`,
      titleAz: `${make} ${model} ${year}`,
      titleHy: `${make} ${model} ${year}`,
      titleEn: `${make} ${model} ${year}`,
      descriptionKa: `${make} ${model} ${year} წელი, კარგ მდგომარეობაში.`,
      descriptionTr: `${make} ${model} ${year} model, iyi durumda.`,
      descriptionAz: `${make} ${model} ${year}-ci il, yaxşı vəziyyətdə.`,
      descriptionHy: `${make} ${model} ${year} tari, lav vichakum.`,
      descriptionEn: `${make} ${model} ${year}, good condition.`,
      price,
      currency: 'USD' as const,
      status: 'active' as const,
      make,
      model,
      year,
      mileage: randomInt(10000, 200000),
      fuelType: randomElement(fuelTypes),
      transmission: randomElement(transmissions),
      images: [`https://picsum.photos/seed/${i}/800/600`],
      thumbnail: `https://picsum.photos/seed/${i}/800/600`,
      promotedUntil: isPromoted ? new Date(Date.now() + randomInt(1, 14) * 24 * 60 * 60 * 1000) : null,
      viewsCount: randomInt(10, 500),
    });
  }

  for (const listing of carListings) {
    await db.insert(listings).values(listing).onConflictDoNothing();
  }

  console.log(`Seeded ${carListings.length} car listings`);
}

async function seedRealEstateListings(userIds: string[], categoryId: number, locationIds: number[]) {
  console.log('Seeding real estate listings...');

  const realEstateListings = [];
  for (let i = 0; i < 30; i++) {
    const type = randomElement(propertyTypes);
    const rooms = type === 'apartment' || type === 'house' ? randomInt(1, 6) : null;
    const area = randomInt(40, 300);
    const price = randomInt(50000, 500000);
    const isPromoted = Math.random() < 0.2;

    const typeKa = { apartment: 'ბინა', house: 'სახლი', commercial: 'კომერციული', land: 'მიწა' }[type];
    const typeTr = { apartment: 'Daire', house: 'Ev', commercial: 'Ticari', land: 'Arsa' }[type];
    const typeAz = { apartment: 'Mənzil', house: 'Ev', commercial: 'Kommersiya', land: 'Torpaq' }[type];
    const typeHy = { apartment: 'Bnakaran', house: 'Tun', commercial: 'Artserakan', land: 'Hogh' }[type];
    const typeEn = { apartment: 'Apartment', house: 'House', commercial: 'Commercial', land: 'Land' }[type];

    realEstateListings.push({
      id: uuidv4(),
      slug: slugify(`${typeEn}-${area}sqm-${i}`),
      userId: randomElement(userIds),
      categoryId,
      locationId: randomElement(locationIds),
      titleKa: rooms ? `${rooms} ოთახიანი ${typeKa} ${area}მ²` : `${typeKa} ${area}მ²`,
      titleTr: rooms ? `${rooms} Odalı ${typeTr} ${area}m²` : `${typeTr} ${area}m²`,
      titleAz: rooms ? `${rooms} otaqlı ${typeAz} ${area}m²` : `${typeAz} ${area}m²`,
      titleHy: rooms ? `${rooms} senyak ${typeHy} ${area}m²` : `${typeHy} ${area}m²`,
      titleEn: rooms ? `${rooms}-Room ${typeEn} ${area}sqm` : `${typeEn} ${area}sqm`,
      descriptionKa: 'თანამედროვე რემონტი, კარგი ლოკაცია.',
      descriptionTr: 'Modern tadilat, iyi lokasyon.',
      descriptionAz: 'Müasir təmir, yaxşı yer.',
      descriptionHy: 'Zhamanakakits veranorogum, lav teghavorutyun.',
      descriptionEn: 'Modern renovation, good location.',
      price,
      currency: 'USD' as const,
      status: 'active' as const,
      propertyType: type,
      rooms,
      areaSqm: area,
      floor: type === 'apartment' ? randomInt(1, 20) : null,
      totalFloors: type === 'apartment' ? randomInt(5, 25) : null,
      images: [`https://picsum.photos/seed/re${i}/800/600`],
      thumbnail: `https://picsum.photos/seed/re${i}/800/600`,
      promotedUntil: isPromoted ? new Date(Date.now() + randomInt(1, 14) * 24 * 60 * 60 * 1000) : null,
      viewsCount: randomInt(20, 300),
    });
  }

  for (const listing of realEstateListings) {
    await db.insert(listings).values(listing).onConflictDoNothing();
  }

  console.log(`Seeded ${realEstateListings.length} real estate listings`);
}

async function main() {
  console.log('Starting seed...\n');

  try {
    await seedCategories();
    await seedLocations();
    const seededUsers = await seedUsers();

    // Get category and location IDs
    const allCategories = await db.select().from(categories);
    const allLocations = await db.select().from(locations);

    const carsCategory = allCategories.find(c => c.slug === 'cars');
    const realEstateCategory = allCategories.find(c => c.slug === 'real-estate');
    const locationIds = allLocations.filter(l => l.kind === 'city' || l.kind === 'district').map(l => l.id);
    const userIds = seededUsers.map(u => u.id);

    if (carsCategory) {
      await seedCarListings(userIds, carsCategory.id, locationIds);
    }

    if (realEstateCategory) {
      await seedRealEstateListings(userIds, realEstateCategory.id, locationIds);
    }

    console.log('\n✅ Seed completed successfully!');
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
}

main();
