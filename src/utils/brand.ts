import type { ApiBrand } from "@/types/brand-api.type";
import type { BrandCardItem } from "@/types/brand.type";

export const mapApiBrandToCardItem = (brand: ApiBrand): BrandCardItem => ({
  id: brand.id,
  title: brand.name,
  logoUrl: brand.logo_url,
  keywords: brand.keywords.map((keyword) => keyword.text),
});
