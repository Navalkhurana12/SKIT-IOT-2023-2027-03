
import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
  Package,
  Boxes,
  ClipboardList,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

import Sidebar from "../components/dashboard/Sidebar";
import Navbar from "../components/dashboard/Navbar";
import StatCard from "../components/dashboard/StatCard";

import ReturnManagement from "../components/admin/ReturnManagement";
import InventoryManagement from "../components/admin/InventoryManagement";
import PendingRequests from "../components/admin/PendingRequests";
import OverdueRequests from "../components/admin/OverdueRequests";
import StudentReports from "../components/admin/StudentReports";
import EventsManagement from "../components/admin/EventsManagement";
import ProjectsManagement from "../components/admin/ProjectsManagement";

import api from "../services/api";
import { logoutUser } from "../features/auth/authSlice";

export default function AdminDashboard() {
  const user = useSelector((state) => state.auth.user);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [components, setComponents] = useState([]);

  const [stats, setStats] = useState([
    {
      title: "Total Components",
      value: "—",
      icon: Package,
      color: "blue",
      description: "Different components in inventory",
    },
    {
      title: "Total Stock Units",
      value: "—",
      icon: Boxes,
      color: "green",
      description: "Total available units",
    },
    {
      title: "Pending Requests",
      value: "—",
      icon: ClipboardList,
      color: "orange",
      description: "Waiting for approval",
    },
    {
      title: "Overdue Requests",
      value: "—",
      icon: AlertTriangle,
      color: "red",
      description: "Requests past due date",
    },
  ]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch Dashboard Data
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        componentResponse,
        requestResponse,
        overdueResponse,
      ] = await Promise.all([
        api.get("/components"),
        api.get("/issue-requests"),
        api.get("/issue-requests/overdue"),
      ]);

      const componentData =
        componentResponse.data.components || [];

      const requests =
        requestResponse.data.requests || [];

      const overdueRequests =
        overdueResponse.data.requests || [];

      setComponents(componentData);

      const totalComponents = componentData.length;

      const totalStockUnits = componentData.reduce(
        (total, component) =>
          total + Number(component.quantity || 0),
        0
      );

      const pendingRequests = requests.filter(
        (request) => request.status === "pending"
      ).length;

      setStats([
        {
          title: "Total Components",
          value: totalComponents,
          icon: Package,
          color: "blue",
          description: "Different components in inventory",
        },
        {
          title: "Total Stock Units",
          value: totalStockUnits,
          icon: Boxes,
          color: "green",
          description: "Total available units",
        },
        {
          title: "Pending Requests",
          value: pendingRequests,
          icon: ClipboardList,
          color: "orange",
          description: "Waiting for approval",
        },
        {
          title: "Overdue Requests",
          value: overdueRequests.length,
          icon: AlertTriangle,
          color: "red",
          description: "Requests past due date",
        },
      ]);
    } catch (err) {
      console.error("Admin Dashboard API Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load admin dashboard data"
      );
    } finally {
      setLoading(false);
    }
  };

  // Low Stock Components
  const lowStockComponents = components.filter(
    (component) => {
      const quantity = Number(component.quantity || 0);
      const minStock = Number(component.minStock || 0);

      return quantity <= minStock;
    }
  );

  // Initial Dashboard Loading
  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Logout
  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (err) {
      console.error("Logout Error:", err);
    } finally {
      dispatch(logoutUser());
      navigate("/login", { replace: true });
    }
  };

  // Reusable Low Stock List
  const LowStockList = () => {
    if (loading) {
      return (
        <p className="py-8 text-center text-slate-500">
          Loading components...
        </p>
      );
    }

    if (lowStockComponents.length === 0) {
      return (
        <div className="rounded-lg bg-green-50 p-8 text-center">
          <Package
            className="mx-auto mb-3 text-green-600"
            size={36}
          />

          <h3 className="font-semibold text-green-700">
            All stock levels are healthy!
          </h3>

          <p className="mt-1 text-sm text-green-600">
            No components need restocking.
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {lowStockComponents.map((component) => {
          const quantity = Number(component.quantity || 0);
          const minStock = Number(component.minStock || 0);
          const outOfStock = quantity === 0;

          return (
            <div
              key={component._id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 p-4 transition hover:shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`rounded-lg p-3 ${
                    outOfStock
                      ? "bg-red-100"
                      : "bg-orange-100"
                  }`}
                >
                  <AlertTriangle
                    size={22}
                    className={
                      outOfStock
                        ? "text-red-600"
                        : "text-orange-600"
                    }
                  />
                </div>

                <div>
                  <h3 className="font-semibold text-slate-800">
                    {component.name}
                  </h3>

                  <p className="text-sm text-slate-500">
                    {component.category || "Uncategorized"}
                  </p>

                  {component.location && (
                    <p className="text-xs text-slate-400">
                      Location: {component.location}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="font-semibold text-slate-800">
                    {quantity} units left
                  </p>

                  <p className="text-sm text-slate-500">
                    Minimum: {minStock}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    outOfStock
                      ? "bg-red-100 text-red-700"
                      : "bg-orange-100 text-orange-700"
                  }`}
                >
                  {outOfStock ? "Out of Stock" : "Low Stock"}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // Dashboard Overview
  const DashboardOverview = () => {
    return (
      <>
        {/* Welcome Section */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#102C57]">
              Welcome, {user?.name || "Admin"}!
            </h2>

            <p className="mt-2 text-slate-500">
              Manage your IoT inventory, student requests and lab stock.
            </p>
          </div>

          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Statistics */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((item) => (
            <StatCard
              key={item.title}
              title={item.title}
              value={loading ? "..." : item.value}
              icon={item.icon}
              color={item.color}
              description={item.description}
            />
          ))}
        </div>

        {/* Low Stock Preview */}
        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-[#102C57]">
                Low Stock Alerts
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Components that need restocking
              </p>
            </div>

            <span className="rounded-full bg-red-50 px-3 py-1 text-sm font-semibold text-red-600">
              {loading ? "..." : lowStockComponents.length} Alerts
            </span>
          </div>

          <LowStockList />

          <button
            onClick={() => setActivePage("Low Stock Alerts")}
            className="mt-5 w-full rounded-lg border border-blue-200 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
          >
            View All Low Stock Components
          </button>
        </div>

        {/* Admin Information */}
        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-bold text-[#102C57]">
            Admin Information
          </h3>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-sm text-slate-500">Name</p>

              <p className="mt-1 font-semibold text-slate-800">
                {user?.name || "Administrator"}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Email</p>

              <p className="mt-1 font-semibold text-slate-800">
                {user?.email || "Not available"}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Role</p>

              <p className="mt-1 font-semibold text-slate-800">
                Administrator
              </p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8">
          <h3 className="mb-4 text-lg font-bold text-[#102C57]">
            Quick Actions
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <button
              onClick={() =>
                setActivePage("Inventory Management")
              }
              className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-blue-300 hover:shadow-md"
            >
              <Package className="text-blue-600" size={28} />

              <div>
                <h4 className="font-semibold text-slate-800">
                  Manage Inventory
                </h4>

                <p className="mt-1 text-sm text-slate-500">
                  Add and manage IoT components
                </p>
              </div>
            </button>

            <button
              onClick={() =>
                setActivePage("Pending Requests")
              }
              className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-blue-300 hover:shadow-md"
            >
              <ClipboardList
                className="text-purple-600"
                size={28}
              />

              <div>
                <h4 className="font-semibold text-slate-800">
                  Pending Requests
                </h4>

                <p className="mt-1 text-sm text-slate-500">
                  Review student issue requests
                </p>
              </div>
            </button>
          </div>
        </div>
      </>
    );
  };

  // Low Stock Alerts Page
  const LowStockAlerts = () => {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#102C57]">
              Low Stock Alerts
            </h2>

            <p className="mt-1 text-slate-500">
              Monitor components that need restocking.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-full bg-red-50 px-3 py-2 text-sm font-semibold text-red-600">
              {loading ? "..." : lowStockComponents.length} Alerts
            </span>

            <button
              onClick={fetchDashboardData}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg bg-[#102C57] px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-900 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="mt-6">
          <LowStockList />
        </div>

        <button
          onClick={() => setActivePage("Inventory Management")}
          className="mt-6 rounded-lg border border-blue-200 px-5 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-50"
        >
          Manage Inventory
        </button>
      </div>
    );
  };

  // Render Selected Section
  const renderContent = () => {
    switch (activePage) {
      case "Dashboard":
        return <DashboardOverview />;

      case "Inventory Management":
        return <InventoryManagement />;

      case "Low Stock Alerts":
        return <LowStockAlerts />;

      case "Pending Requests":
        return <PendingRequests />;

      case "Return Management":
        return <ReturnManagement />;

      case "Overdue Requests":
        return <OverdueRequests />;

      case "Student Reports":
        return <StudentReports />;

      case "Manage Events":
        return <EventsManagement />;

      case "Manage Projects":
        return <ProjectsManagement />;

      default:
        return (
          <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-bold text-[#102C57]">
              {activePage}
            </h2>

            <p className="mt-3 text-slate-500">
              This section will be connected in the next development step.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">

      {/* Sidebar - No Logout */}
      <Sidebar
        role="admin"
        activePage={activePage}
        setActivePage={setActivePage}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      {/* Main Content */}
      <div className="min-w-0 flex-1">

        {/* Navbar - Logout Dropdown */}
        <Navbar
          activePage={activePage}
          user={user}
          role="Admin"
          setSidebarOpen={setSidebarOpen}
          onLogout={handleLogout}
        />

        {/* Page Content */}
        <main className="mx-auto max-w-[1600px] px-5 py-8 sm:px-8">
          {renderContent()}
        </main>

      </div>
    </div>
  );
}
