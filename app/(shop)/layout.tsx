import { CartProvider } from "@/components/shop/cart";
import { Footer } from "@/components/shop/Footer";
import { Header, MobileNav } from "@/components/shop/Header";
import { getStore } from "@/lib/shop";
import { whatsappLink } from "@/lib/utils";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const store = await getStore();
  return (
    <CartProvider>
      <div className="flex min-h-screen flex-col">
        <Header phone={store.phone} />
        <main className="wrap flex-1 py-3 sm:py-5">{children}</main>
        <Footer store={store} />
        <MobileNav whatsappUrl={store.whatsapp ? whatsappLink(store.whatsapp, "Hello Enkays, I would like to order.") : null} />
      </div>
    </CartProvider>
  );
}
