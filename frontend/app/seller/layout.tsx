import Shell from "@/components/shell/Shell";

export const metadata = { title: "Seller" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell role="seller">{children}</Shell>;
}
