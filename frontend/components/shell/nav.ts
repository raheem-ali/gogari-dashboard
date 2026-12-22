import {
  LayoutDashboard, Package, Heart, MapPin, Star, LifeBuoy, Bell, Settings, ShoppingBag, Boxes, BadgePercent, Truck, Wallet, LineChart, Store,
  Users, UserPlus, Layers, Image as ImageIcon, Banknote, FileBarChart, ShieldCheck, ScrollText, PlusCircle, Tags, type LucideIcon,
} from "lucide-react";

export type RoleKey = "buyer" | "seller" | "admin";
export type NavItem = { label: string; href: string; icon: LucideIcon; badge?: string };
export type NavGroup = { title: string; items: NavItem[] };

export const roles: Record<RoleKey, { label: string; base: string; groups: NavGroup[] }> = {
  buyer: {
    label: "Buyer", base: "/buyer",
    groups: [
      { title: "Overview", items: [{ label: "Dashboard", href: "/buyer", icon: LayoutDashboard }] },
      { title: "Shopping", items: [
        { label: "My orders", href: "/buyer/orders", icon: Package, badge: "3" },
        { label: "Wishlist", href: "/buyer/wishlist", icon: Heart },
        { label: "Addresses", href: "/buyer/addresses", icon: MapPin },
        { label: "My reviews", href: "/buyer/reviews", icon: Star },
      ] },
      { title: "Account", items: [
        { label: "Help & support", href: "/buyer/support", icon: LifeBuoy },
        { label: "Notifications", href: "/buyer/notifications", icon: Bell },
        { label: "Settings", href: "/buyer/settings", icon: Settings },
      ] },
    ],
  },
  seller: {
    label: "Seller", base: "/seller",
    groups: [
      { title: "Overview", items: [{ label: "Dashboard", href: "/seller", icon: LayoutDashboard }, { label: "Analytics", href: "/seller/analytics", icon: LineChart }] },
      { title: "Selling", items: [
        { label: "Orders", href: "/seller/orders", icon: ShoppingBag, badge: "5" },
        { label: "Products", href: "/seller/products", icon: Tags },
        { label: "Add product", href: "/seller/products/new", icon: PlusCircle },
        { label: "Inventory", href: "/seller/inventory", icon: Boxes },
        { label: "Deals", href: "/seller/deals", icon: BadgePercent },
        { label: "Delivery charges", href: "/seller/delivery", icon: Truck },
      ] },
      { title: "Shop", items: [
        { label: "Reviews", href: "/seller/reviews", icon: Star },
        { label: "Earnings", href: "/seller/earnings", icon: Wallet },
        { label: "Shop profile", href: "/seller/shop", icon: Store },
        { label: "Notifications", href: "/seller/notifications", icon: Bell },
        { label: "Settings", href: "/seller/settings", icon: Settings },
      ] },
    ],
  },
  admin: {
    label: "Admin", base: "/admin",
    groups: [
      { title: "Overview", items: [{ label: "Dashboard", href: "/admin", icon: LayoutDashboard }, { label: "Reports", href: "/admin/reports", icon: FileBarChart }] },
      { title: "Marketplace", items: [
        { label: "Applications", href: "/admin/applications", icon: UserPlus, badge: "3" },
        { label: "Shops", href: "/admin/sellers", icon: Store },
        { label: "Customers", href: "/admin/customers", icon: Users },
        { label: "Orders", href: "/admin/orders", icon: ShoppingBag },
        { label: "Products", href: "/admin/products", icon: Tags },
        { label: "Reviews", href: "/admin/reviews", icon: Star },
      ] },
      { title: "Storefront", items: [
        { label: "Catalogue", href: "/admin/catalog", icon: Layers },
        { label: "Home page", href: "/admin/storefront", icon: ImageIcon },
      ] },
      { title: "Money & care", items: [
        { label: "Payouts", href: "/admin/payouts", icon: Banknote },
        { label: "Support", href: "/admin/support", icon: LifeBuoy, badge: "2" },
      ] },
      { title: "System", items: [
        { label: "Staff & roles", href: "/admin/staff", icon: ShieldCheck },
        { label: "Audit log", href: "/admin/audit-logs", icon: ScrollText },
        { label: "Settings", href: "/admin/settings", icon: Settings },
      ] },
    ],
  },
};
export const roleHome = (r: RoleKey) => roles[r].base;
