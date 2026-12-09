
import { useEffect, useState } from "react";
import { Package, Search, LoaderCircle } from "lucide-react";
import api from "../../services/api";

function Inventory() {
  const [components, setComponents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchInventory = async () => {
      try {
        const response = await api.get("/components/public");
        setComponents(response.data.components || []);
      } catch (error) {
        console.error("Inventory fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchInventory();
  }, []);

  const filteredComponents = components.filter((item) =>
    `${item.name} ${item.category} ${item.location}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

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
              Showing {filteredComponents.length} of {components.length} components
            </p>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredComponents.map((item) => (
                <div
                  key={item._id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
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
          </>
        )}
      </div>
    </section>
  );
}

export default Inventory;
