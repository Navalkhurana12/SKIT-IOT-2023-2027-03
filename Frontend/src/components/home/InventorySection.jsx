
import { useEffect, useState } from "react";
import { Package, Search, LoaderCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

const PREVIEW_LIMIT = 8;

function Inventory() {
  const [components, setComponents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  // Only 8 items (2 rows on large screens) are fetched; the rest live in the dashboard.
  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const response = await api.get("/components/public", {
          params: { limit: PREVIEW_LIMIT, search: search.trim() },
        });
        setComponents(response.data.components || []);
        setTotal(response.data.total ?? response.data.components?.length ?? 0);
      } catch (error) {
        console.error("Inventory fetch error:", error);
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  // Hard cap, even if the backend still returns everything (not restarted yet)
  const filteredComponents = components.slice(0, PREVIEW_LIMIT);

  // Keep exactly 2 rows at every breakpoint (1/2/3/4 columns)
  const rowClass = (index) => {
    if (index < 2) return "";
    if (index < 4) return "hidden sm:block";
    if (index < 6) return "hidden lg:block";
    return "hidden xl:block";
  };

  return (
    <section
      id="inventory"
      className="scroll-mt-24 border-t border-slate-200 bg-slate-50 px-5 py-16 sm:px-8 lg:px-12"
    >
      <div className="mx-auto max-w-[1600px]">

        <div className="mb-8 text-center">
          <Package className="mx-auto mb-3 text-blue-600" size={34} />

          <h2 className="text-3xl font-bold text-[#102C57]">
            IoT Inventory
          </h2>

          <p className="mt-3 text-slate-600">
            Explore all available components in the SKIT IoT Lab.
          </p>
        </div>

        {/* Search */}
        <div className="mx-auto mb-8 flex max-w-xl items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <Search className="text-slate-400" size={20} />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search components by name or category..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <LoaderCircle className="animate-spin text-blue-600" size={35} />
          </div>
        ) : filteredComponents.length === 0 ? (
          <div className="rounded-xl bg-white py-12 text-center text-slate-500">
            No inventory components found.
          </div>
        ) : (
          <>
            <p className="mb-5 text-sm font-medium text-slate-600">
              Showing a preview of {total} components
            </p>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredComponents.map((item, index) => (
                <div
                  key={item._id}
                  className={`overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg ${rowClass(index)}`}
                >
                  <div className="flex h-48 items-center justify-center bg-slate-100">
                    {item.image?.url ? (
                      <img
                        src={item.image.url}
                        alt={item.name}
                        className="h-full w-full object-contain p-4"
                      />
                    ) : (
                      <Package size={55} className="text-slate-300" />
                    )}
                  </div>

                  <div className="p-5">
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                      {item.category}
                    </span>

                    <h3 className="mt-4 text-lg font-bold text-[#102C57]">
                      {item.name}
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      {item.description || "No description available"}
                    </p>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                      <span className="text-sm text-slate-500">
                        Available Stock
                      </span>

                      <span className="font-bold text-blue-700">
                        {item.quantity}
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-slate-400">
                      Location: {item.location || "IoT Lab"}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 text-center">
              <button
                onClick={() => navigate("/dashboard")}
                className="rounded-xl bg-blue-600 px-8 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                Show All
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default Inventory;
