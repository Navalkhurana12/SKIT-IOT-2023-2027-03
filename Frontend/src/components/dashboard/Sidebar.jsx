import { useNavigate } from "react-router-dom";
import iotLogo from "../../assets/logo iot coe.png";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  ClipboardList,
  RotateCcw,
  Boxes,
  AlertTriangle,
  BarChart3,
  X,
  CalendarDays,
  FolderKanban,
} from "lucide-react";

export default function Sidebar({
  role,
  activePage,
  setActivePage,
  sidebarOpen,
  setSidebarOpen,
}) {
  const navigate = useNavigate();
  const isAdmin = role === "admin";

  const studentMenu = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Browse Components", icon: Package },
    { name: "Cart", icon: ShoppingCart },
    { name: "My Requests", icon: ClipboardList },
    { name: "Return Status", icon: RotateCcw },
  ];

  const adminMenu = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Inventory Management", icon: Boxes },
    { name: "Manage Events", icon: CalendarDays },
    { name: "Manage Projects", icon: FolderKanban },
    { name: "Low Stock Alerts", icon: AlertTriangle },
    { name: "Pending Requests", icon: ClipboardList },
    { name: "Return Management", icon: RotateCcw },
    { name: "Overdue Requests", icon: AlertTriangle },
    { name: "Student Reports", icon: BarChart3 },
  ];

  const menuItems = isAdmin ? adminMenu : studentMenu;

  return (
    <>
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-[#102C57] text-white transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-6">
          <button
            type="button"
            onClick={() => {
              setSidebarOpen(false);
              navigate("/");
            }}
            title="Go to Home"
            className="flex items-center gap-3 text-left"
          >
            <img
              src={iotLogo}
              alt="SKIT IoT Center of Excellence"
              className="h-14 w-14 rounded-full bg-white object-contain"
            />
            <div>
              <h1 className="text-xl font-bold">SKIT IoT</h1>
              <p className="text-sm text-blue-200">
                Inventory System
              </p>
            </div>
          </button>

          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden"
          >
            <X size={23} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-blue-300">
            {isAdmin ? "Admin Panel" : "Student Panel"}
          </p>

          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.name;

              return (
                <button
                  key={item.name}
                  onClick={() => {
                    setActivePage(item.name);
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm transition ${
                    active
                      ? "bg-white font-semibold text-[#102C57]"
                      : "text-blue-100 hover:bg-white/10"
                  }`}
                >
                  <Icon size={19} />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>
      </aside>
    </>
  );
}
