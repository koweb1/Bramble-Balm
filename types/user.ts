export type SavedAddress = {
  phone: string;
  line1: string;
  city: string;
  state: string;
};

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  role: "customer" | "admin";
  savedAddress: SavedAddress | null;
};
