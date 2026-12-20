import { getAllProducts } from "@/lib/data/catalog";
import { WishlistClient } from "@/components/WishlistClient";

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const products = await getAllProducts();
  return <WishlistClient allProducts={products} />;
}
