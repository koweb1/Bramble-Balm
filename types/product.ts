export type ProductImages = {
  front: string;
  angled: string;
  texture: string;
  alt: string;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  category: string;
  shortDescription: string;
  longDescription: string;
  ingredients: string[];
  directions: string;
  size: string;
  /** Integer kobo. Use formatNaira() to display. */
  price: number;
  stock: number;
  images: ProductImages;
  /** Path to the compressed GLB. Only the hero serum has one in the MVP. */
  model: string | null;
  active: boolean;
};

export type DeliveryZone = {
  id: string;
  name: string;
  /** Integer kobo. */
  fee: number;
};
