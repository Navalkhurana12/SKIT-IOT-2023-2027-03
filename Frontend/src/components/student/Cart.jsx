
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

const CART_KEY = "iot_inventory_cart";

const Cart = () => {
  const navigate = useNavigate();

  // Load cart from LocalStorage safely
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

  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Save cart whenever it changes
  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  // Update quantity
  const updateQuantity = (id, value) => {
    setError("");
    setSuccess("");

    if (value === "") {
      setCart((previous) =>
        previous.map((item) =>
          item._id === id
            ? { ...item, quantity: "" }
            : item
        )
      );
      return;
    }

    const quantity = Number(value);

    if (!Number.isInteger(quantity) || quantity < 1) {
      return;
    }

    setCart((previous) =>
      previous.map((item) => {
        if (item._id !== id) return item;

        return {
          ...item,
          quantity: Math.min(
            quantity,
            Number(item.availableStock)
          ),
        };
      })
    );
  };

  // Remove item
  const removeItem = (id) => {
    setCart((previous) =>
      previous.filter((item) => item._id !== id)
    );

    setError("");
    setSuccess("");
  };

  // Submit issue request
  const submitRequest = async () => {
    setError("");
    setSuccess("");

    if (cart.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    if (!reason.trim()) {
      setError("Please enter a reason for your request.");
      return;
    }

    const invalidItem = cart.find((item) => {
      const quantity = Number(item.quantity);
      const stock = Number(item.availableStock);

      return (
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > stock
      );
    });

    if (invalidItem) {
      setError(
        `Please enter a valid quantity for ${invalidItem.name}.`
      );
      return;
    }

    const payload = {
      items: cart.map((item) => ({
        component: item._id,
        quantity: Number(item.quantity),
      })),
      reason: reason.trim(),
    };

    try {
      setLoading(true);

      const response = await api.post(
        "/issue-requests",
        payload
      );

      setSuccess(
        response.data.message ||
        "Your issue request was submitted successfully."
      );

      setCart([]);
      setReason("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to submit your request. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const totalItems = cart.reduce(
    (total, item) => total + (Number(item.quantity) || 0),
    0
  );

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="mx-auto max-w-5xl space-y-6">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              My Cart
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Review your components before submitting a request.
            </p>
          </div>

          <button
            onClick={() =>
              navigate("/student/browse-components")
            }
            className="rounded-lg border border-blue-600 px-4 py-2 text-blue-600 hover:bg-blue-50"
          >
            Browse More
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* Empty Cart */}
        {cart.length === 0 ? (
          <div className="rounded-xl border bg-white p-10 text-center">
            <h2 className="text-lg font-semibold text-gray-700">
              Your cart is empty
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Browse components and add the ones you need.
            </p>

            <button
              onClick={() =>
                navigate("/student/browse-components")
              }
              className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-white hover:bg-blue-700"
            >
              Browse Components
            </button>
          </div>
        ) : (
          <>
            {/* Cart Items */}
            <div className="space-y-4">
              {cart.map((item) => (
                <div
                  key={item._id}
                  className="flex flex-col gap-4 rounded-xl border bg-white p-4 sm:flex-row sm:items-center"
                >
                  {/* Image */}
                  <div className="flex h-24 w-full items-center justify-center rounded-lg bg-gray-50 p-2 sm:w-28">
                    {item.image?.url ? (
                      <img
                        src={item.image.url}
                        alt={item.name || "Component"}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <span className="text-xs text-gray-400">
                        No image
                      </span>
                    )}
                  </div>

                  {/* Component Details */}
                  <div className="flex-1">
                    <h2 className="font-semibold text-gray-800">
                      {item.name}
                    </h2>

                    <p className="text-sm text-gray-500">
                      {item.category}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Available: {item.availableStock}
                    </p>
                  </div>

                  {/* Quantity */}
                  <div className="flex items-center gap-3">
                    <label className="text-sm text-gray-600">
                      Quantity
                    </label>

                    <input
                      type="number"
                      min="1"
                      max={item.availableStock}
                      value={item.quantity}
                      onChange={(e) =>
                        updateQuantity(item._id, e.target.value)
                      }
                      className="w-20 rounded-lg border px-3 py-2 outline-none focus:border-blue-500"
                    />
                  </div>

                  {/* Remove */}
                  <button
                    onClick={() => removeItem(item._id)}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            {/* Request Summary */}
            <div className="rounded-xl border bg-white p-5">
              <div className="mb-4 flex justify-between text-sm text-gray-600">
                <span>Different components</span>
                <span>{cart.length}</span>
              </div>

              <div className="mb-5 flex justify-between font-semibold text-gray-800">
                <span>Total quantity</span>
                <span>{totalItems}</span>
              </div>

              {/* Reason */}
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Reason for request *
              </label>

              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={4}
                placeholder="Explain why you need these components..."
                className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500"
              />

              {/* Submit */}
              <button
                onClick={submitRequest}
                disabled={loading}
                className="mt-5 w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                {loading
                  ? "Submitting..."
                  : "Submit Issue Request"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Cart;
