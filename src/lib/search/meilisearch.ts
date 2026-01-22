import { MeiliSearch } from 'meilisearch';
import type { Listing } from '@/lib/db/schema';

const client = new MeiliSearch({
  host: process.env.MEILISEARCH_HOST || 'http://localhost:7700',
  apiKey: process.env.MEILISEARCH_API_KEY,
});

export const LISTINGS_INDEX = 'listings';

export async function initSearchIndex() {
  const index = client.index(LISTINGS_INDEX);

  await index.updateSettings({
    searchableAttributes: [
      'titleKa',
      'titleTr',
      'titleRu',
      'titleAz',
      'titleEn',
      'titleHy',
      'descriptionKa',
      'descriptionTr',
      'descriptionRu',
      'descriptionAz',
      'descriptionEn',
      'descriptionHy',
      'make',
      'model',
      'locationName',
    ],
    filterableAttributes: [
      'categoryId',
      'categorySlug',
      'locationId',
      'locationSlug',
      'status',
      'price',
      'year',
      'make',
      'model',
      'fuelType',
      'transmission',
      'propertyType',
      'rooms',
      'areaSqm',
    ],
    sortableAttributes: [
      'price',
      'createdAt',
      'year',
      'mileage',
      'promotedUntil',
    ],
    rankingRules: [
      'words',
      'typo',
      'proximity',
      'attribute',
      'sort',
      'exactness',
      'promotedUntil:desc',
    ],
  });

  return index;
}

export interface SearchDocument {
  id: string;
  slug: string;
  titleKa: string;
  titleTr: string | null;
  titleRu: string | null;
  titleAz: string | null;
  titleEn: string | null;
  titleHy: string | null;
  descriptionKa: string | null;
  descriptionTr: string | null;
  descriptionRu: string | null;
  descriptionAz: string | null;
  descriptionEn: string | null;
  descriptionHy: string | null;
  price: number;
  currency: string;
  categoryId: number;
  categorySlug: string;
  locationId: number;
  locationSlug: string;
  locationName: string;
  status: string;
  make: string | null;
  model: string | null;
  year: number | null;
  mileage: number | null;
  fuelType: string | null;
  transmission: string | null;
  propertyType: string | null;
  rooms: number | null;
  areaSqm: number | null;
  thumbnail: string | null;
  viewsCount: number;
  images: string[];
  promotedUntil: number | null;
  promotionTier: 'standard' | 'featured' | 'vip' | 'premium';
  createdAt: number;
}

export function listingToSearchDocument(
  listing: Listing & {
    category?: { slug: string } | null;
    location?: { slug: string; nameKa: string } | null;
  }
): SearchDocument {
  return {
    id: listing.id,
    slug: listing.slug,
    titleKa: listing.titleKa,
    titleTr: listing.titleTr,
    titleRu: listing.titleRu,
    titleAz: listing.titleAz,
    titleEn: listing.titleEn,
    titleHy: listing.titleHy,
    descriptionKa: listing.descriptionKa,
    descriptionTr: listing.descriptionTr,
    descriptionRu: listing.descriptionRu,
    descriptionAz: listing.descriptionAz,
    descriptionEn: listing.descriptionEn,
    descriptionHy: listing.descriptionHy,
    price: listing.price,
    currency: listing.currency || 'GEL',
    categoryId: listing.categoryId || 0,
    categorySlug: listing.category?.slug || '',
    locationId: listing.locationId || 0,
    locationSlug: listing.location?.slug || '',
    locationName: listing.location?.nameKa || '',
    status: listing.status || 'active',
    make: listing.make,
    model: listing.model,
    year: listing.year,
    mileage: listing.mileage,
    fuelType: listing.fuelType,
    transmission: listing.transmission,
    propertyType: listing.propertyType,
    rooms: listing.rooms,
    areaSqm: listing.areaSqm,
    thumbnail: listing.thumbnail,
    viewsCount: listing.viewsCount || 0,
    images: listing.images || [],
    promotedUntil: listing.promotedUntil ? new Date(listing.promotedUntil).getTime() : null,
    promotionTier: (listing as { promotionTier?: string }).promotionTier as 'standard' | 'featured' | 'vip' | 'premium' || 'standard',
    createdAt: listing.createdAt ? new Date(listing.createdAt).getTime() : Date.now(),
  };
}

export async function indexListings(listings: SearchDocument[]) {
  const index = client.index(LISTINGS_INDEX);
  await index.addDocuments(listings, { primaryKey: 'id' });
}

export interface SearchParams {
  q?: string;
  categorySlug?: string;
  locationSlug?: string;
  minPrice?: number;
  maxPrice?: number;
  make?: string;
  model?: string;
  yearFrom?: number;
  yearTo?: number;
  fuelType?: string;
  transmission?: string;
  propertyType?: string;
  rooms?: number;
  areaMin?: number;
  areaMax?: number;
  sort?: 'price_asc' | 'price_desc' | 'newest' | 'oldest';
  page?: number;
  limit?: number;
}

export async function searchListings(params: SearchParams) {
  const index = client.index(LISTINGS_INDEX);

  const filters: string[] = ['status = "active"'];

  if (params.categorySlug) {
    filters.push(`categorySlug = "${params.categorySlug}"`);
  }
  if (params.locationSlug) {
    filters.push(`locationSlug = "${params.locationSlug}"`);
  }
  if (params.minPrice !== undefined) {
    filters.push(`price >= ${params.minPrice}`);
  }
  if (params.maxPrice !== undefined) {
    filters.push(`price <= ${params.maxPrice}`);
  }
  if (params.make) {
    filters.push(`make = "${params.make}"`);
  }
  if (params.model) {
    filters.push(`model = "${params.model}"`);
  }
  if (params.yearFrom !== undefined) {
    filters.push(`year >= ${params.yearFrom}`);
  }
  if (params.yearTo !== undefined) {
    filters.push(`year <= ${params.yearTo}`);
  }
  if (params.fuelType) {
    filters.push(`fuelType = "${params.fuelType}"`);
  }
  if (params.transmission) {
    filters.push(`transmission = "${params.transmission}"`);
  }
  if (params.propertyType) {
    filters.push(`propertyType = "${params.propertyType}"`);
  }
  if (params.rooms !== undefined) {
    filters.push(`rooms = ${params.rooms}`);
  }
  if (params.areaMin !== undefined) {
    filters.push(`areaSqm >= ${params.areaMin}`);
  }
  if (params.areaMax !== undefined) {
    filters.push(`areaSqm <= ${params.areaMax}`);
  }

  let sort: string[] = [];
  switch (params.sort) {
    case 'price_asc':
      sort = ['price:asc'];
      break;
    case 'price_desc':
      sort = ['price:desc'];
      break;
    case 'newest':
      sort = ['createdAt:desc'];
      break;
    case 'oldest':
      sort = ['createdAt:asc'];
      break;
    default:
      sort = ['promotedUntil:desc', 'createdAt:desc'];
  }

  const page = params.page || 1;
  const limit = params.limit || 24;

  const result = await index.search(params.q || '', {
    filter: filters.join(' AND '),
    sort,
    offset: (page - 1) * limit,
    limit,
  });

  return {
    hits: result.hits as SearchDocument[],
    total: result.estimatedTotalHits || 0,
    page,
    totalPages: Math.ceil((result.estimatedTotalHits || 0) / limit),
  };
}

export { client as meiliClient };
