
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

const CART_KEY = "iot_inventory_cart";

const BrowseComponents = () => {
  const navigate = useNavigate();

  const [components, setComponents] = useState([]);
  const [cart, setCart] = useState(() => {
    try {
      const savedCart = JSON.parse(
        localStorage.getItem(CART_KEY) || "[]"
      );

      return Array.isArray(savedCart) ? savedCart : [];
    } catch {
      return [];
    }
  });

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Save cart in LocalStorage
  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  // Fetch components from backend
  useEffect(() => {
    const fetchComponents = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/components");

        const data = response.data?.components || [];
        setComponents(data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load components. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchComponents();
  }, []);

  // Get unique categories
  const categories = [
    "All",
    ...new Set(
      components
        .map((item) => item.category)
        .filter(Boolean)
    ),
  ];

  // Search and category filtering
  const filteredComponents = components.filter((item) => {
    const name = String(item.name || "").toLowerCase();
    const itemCategory = String(
      item.category || ""
    ).toLowerCase();

    const searchText = search.toLowerCase();

    const matchesSearch =
      name.includes(searchText) ||
      itemCategory.includes(searchText);

    const matchesCategory =
      category === "All" || item.category === category;

    return matchesSearch && matchesCategory;
  });

  // Add component to cart
  const addToCart = (component) => {
    setMessage("");

    const availableStock = Number(component.quantity || 0);

    if (availableStock <= 0) {
      setMessage("This component is currently out of stock.");
      return;
    }

    const existingItem = cart.find(
      (item) => item._id === component._id
    );

    if (existingItem) {
      setMessage("Component is already in your cart.");
      return;
    }

    const cartItem = {
      _id: component._id,
      name: component.name,
      category: component.category,
      image: component.image,
      availableStock,
      quantity: 1,
    };

    setCart((previous) => [...previous, cartItem]);

    setMessage(`${component.name} added to cart.`);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Browse Components
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Explore available IoT lab components.
            </p>
          </div>

          <button
            onClick={() => navigate("/student/cart")}
            className="rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700"
          >
            My Cart ({cart.length})
          </button>
        </div>

        {/* Search and Filter */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search components..."
            className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {/* Message */}
        {message && (
          <div className="mb-5 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
            {message}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="py-16 text-center text-gray-500">
            Loading components...
          </div>
        ) : filteredComponents.length === 0 ? (
          <div className="rounded-xl border bg-white p-10 text-center">
            <h2 className="text-lg font-semibold text-gray-700">
              No components found
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Try changing your search or category.
            </p>
          </div>
        ) : (
          /* Components Grid */
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredComponents.map((item) => {
              const alreadyAdded = cart.some(
                (cartItem) => cartItem._id === item._id
              );

              const outOfStock = Number(item.quantity) <= 0;

              return (
                <div
                  key={item._id}
                  className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  {/* Image */}
                  <div className="flex h-48 items-center justify-center bg-gray-50 p-4">
                    {item.image?.url ? (
                      <img
                        src={item.image.url}
                        alt={item.name || "Component"}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <span className="text-sm text-gray-400">
                        No image available
                      </span>
                    )}
                  </div>

                  {/* Details */}
                  <div className="p-5">
                    <h2 className="text-lg font-bold text-gray-800">
                      {item.name}
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      {item.category}
                    </p>

                    <p className="mt-3 text-sm text-gray-600">
                      {item.description || "No description available."}
                    </p>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-sm text-gray-500">
                        Available Stock
                      </span>

                      <span className={`font-semibold ${
                        outOfStock
                          ? "text-red-600"
                          : "text-green-600"
                      }`}>
                        {item.quantity}
                      </span>
                    </div>

                    {/* Add to Cart */}
                    <button
                      onClick={() => addToCart(item)}
                      disabled={alreadyAdded || outOfStock}
                      className="mt-5 w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                    >
                      {outOfStock
                        ? "Out of Stock"
                        : alreadyAdded
                        ? "Already Added"
                        : "Add to Cart"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default BrowseComponents;
