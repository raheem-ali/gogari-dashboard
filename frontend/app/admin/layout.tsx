import Shell from "@/components/shell/Shell";

export const metadata = { title: "Admin" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell role="admin">{children}</Shell>;
}
