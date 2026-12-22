import Shell from "@/components/shell/Shell";

export const metadata = { title: "Buyer" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell role="buyer">{children}</Shell>;
}
