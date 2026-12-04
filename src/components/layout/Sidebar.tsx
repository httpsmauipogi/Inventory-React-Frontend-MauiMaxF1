import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Building2,
  Users,
  Truck,
  ShoppingCart,
  AlertCircle,
  LogOut,
  Menu,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Products", href: "/products", icon: Package },
  { name: "Categories", href: "/categories", icon: Building2 },
  { name: "Suppliers", href: "/suppliers", icon: Users },
  { name: "Customers", href: "/customers", icon: Users },
  { name: "Purchases", href: "/purchases", icon: Truck },
  { name: "Sales", href: "/sales", icon: ShoppingCart },
  { name: "Low Stock", href: "/low-stock", icon: AlertCircle },
];

export const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`fixed left-0 top-0 h-full border-r border-gray-200 bg-white transition-width duration-300 z-20 ${
        collapsed ? "w-16" : "w-64"
      }`}
    >
      <div className="flex items-center justify-between h-12 px-4">
        {!collapsed && (
          <span className="text-xl font-bold tracking-tight">Inventory</span>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(!collapsed)}
          className={collapsed ? "ml-auto" : "hidden md:hidden"}
        >
          <Menu className={collapsed ? "h-4 w-4" : "h-5 w-5"} />
        </Button>
      </div>
      <nav className="flex-1 px-2 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.href}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary text-white"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`
              }
            >
              <Icon className="h-5 w-5" />
              {!collapsed && item.name}
            </NavLink>
          );
        })}
      </nav>
      <div className="p-4 border-t border-gray-200">
        <button
          onClick={() => {
            localStorage.removeItem("inv_user");
            window.location.href = "/login";
          }}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
        >
          <LogOut className="h-5 w-5" />
          {!collapsed && "Sign out"}
        </button>
      </div>
    </aside>
  );
};
