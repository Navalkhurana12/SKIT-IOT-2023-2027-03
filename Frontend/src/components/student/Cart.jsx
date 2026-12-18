
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../../services/api";

const CART_KEY = "iot_inventory_cart";
const MAX_MEMBERS = 5;

const emptyMember = {
  name: "",
  branch: "",
  rollNo: "",
  mobile: "",
  email: "",
};

const Cart = () => {
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  // Request form (opens after clicking "Submit Issue Request")
  const [showForm, setShowForm] = useState(false);
  const [projectTitle, setProjectTitle] = useState("");
  const [members, setMembers] = useState(
    Array.from({ length: MAX_MEMBERS }, () => ({ ...emptyMember }))
  );
  const [formError, setFormError] = useState("");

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

  const updateMember = (index, field, value) => {
    setFormError("");
    setMembers((previous) =>
      previous.map((member, i) =>
        i === index ? { ...member, [field]: value } : member
      )
    );
  };

  // Step 1: validate cart, then open the form (first row prefilled from profile)
  const openForm = () => {
    setError("");
    setSuccess("");
    setFormError("");

    if (cart.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    const invalid = cart.find((item) => {
      const q = Number(item.quantity);
      return !Number.isInteger(q) || q < 1 || q > Number(item.availableStock);
    });

    if (invalid) {
      setError(`Please enter a valid quantity for ${invalid.name}.`);
      return;
    }

    setMembers((previous) => {
      if (previous[0].name || previous[0].rollNo) return previous;

      const next = [...previous];
      next[0] = {
        name: user?.name || "",
        branch: user?.branch || "",
        rollNo: user?.rollNo || "",
        mobile: user?.phone || "",
        email: user?.email || "",
      };
      return next;
    });

    setShowForm(true);
  };

  // Step 2: validate form and submit
  const submitRequest = async () => {
    setError("");
    setSuccess("");
    setFormError("");

    if (!projectTitle.trim()) {
      setFormError("Please enter the project title.");
      return;
    }

    // A row counts only if the student filled anything in it
    const filledMembers = members.filter((m) =>
      Object.values(m).some((v) => v.trim())
    );

    if (filledMembers.length === 0) {
      setFormError("Please add at least one student.");
      return;
    }

    const incomplete = filledMembers.find((m) =>
      Object.values(m).some((v) => !v.trim())
    );

    if (incomplete) {
      setFormError(
        "Fill all details (name, branch, roll no, mobile, email) for every student row."
      );
      return;
    }

    if (!reason.trim()) {
      setFormError("Please enter a reason for your request.");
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
      setFormError(
        `Please enter a valid quantity for ${invalidItem.name}.`
      );
      return;
    }

    const payload = {
      projectTitle: projectTitle.trim(),
      teamMembers: filledMembers.map((m) => ({
        name: m.name.trim(),
        branch: m.branch.trim(),
        rollNo: m.rollNo.trim(),
        mobile: m.mobile.trim(),
        email: m.email.trim(),
      })),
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
      setProjectTitle("");
      setMembers(
        Array.from({ length: MAX_MEMBERS }, () => ({ ...emptyMember }))
      );
      setShowForm(false);
    } catch (err) {
      setFormError(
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

              {/* Opens the request form */}
              <button
                onClick={openForm}
                className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
              >
                Submit Issue Request
              </button>
            </div>
          </>
        )}

        {/* Request Form */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4">
            <div className="my-6 w-full max-w-4xl rounded-xl bg-white p-6 shadow-xl">
              <div className="mb-5 text-center">
                <h2 className="text-base font-bold text-gray-600">
                  Swami Keshvanand Institute of Technology Management &amp; Gramothan
                </h2>
                <p className="text-sm font-bold text-gray-600">
                  Ramnagaria (Jagatpura), Jaipur
                </p>
                <p className="text-sm font-bold text-gray-600 underline">
                  IoT Centre of Excellence
                </p>
              </div>

              {formError && (
                <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {formError}
                </div>
              )}

              {/* 1. Project title */}
              <label className="mb-1 block text-sm font-semibold text-gray-800">
                1. Project Title *
              </label>
              <input
                type="text"
                value={projectTitle}
                onChange={(e) => {
                  setProjectTitle(e.target.value);
                  setFormError("");
                }}
                maxLength={150}
                className="mb-5 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />

              {/* 2. Students */}
              <p className="mb-2 text-sm font-semibold text-gray-800">
                2. Student&apos;s details * (max {MAX_MEMBERS})
              </p>

              <div className="mb-5 overflow-x-auto">
                <table className="w-full min-w-[640px] border border-gray-800 text-sm">
                  <thead>
                    <tr className="text-left">
                      {["Name", "Branch", "Roll No.", "Mobile No.", "Email Id"].map(
                        (head) => (
                          <th
                            key={head}
                            className="border border-gray-800 px-2 py-1 font-normal"
                          >
                            {head}
                          </th>
                        )
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {members.map((member, index) => (
                      <tr key={index}>
                        {[
                          ["name", "text"],
                          ["branch", "text"],
                          ["rollNo", "text"],
                          ["mobile", "tel"],
                          ["email", "email"],
                        ].map(([field, type]) => (
                          <td
                            key={field}
                            className="border border-gray-800 p-0"
                          >
                            <input
                              type={type}
                              value={member[field]}
                              onChange={(e) =>
                                updateMember(index, field, e.target.value)
                              }
                              maxLength={100}
                              className="h-10 w-full bg-transparent px-2 outline-none focus:bg-blue-50"
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 3. Components list */}
              <p className="mb-2 text-sm font-semibold text-gray-800">
                3. Components List
              </p>

              <ul className="mb-5 divide-y rounded-lg border text-sm">
                {cart.map((item, index) => (
                  <li
                    key={item._id}
                    className="flex justify-between px-3 py-2"
                  >
                    <span>
                      {index + 1}. {item.name}
                    </span>
                    <span className="font-semibold">
                      Qty: {item.quantity}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Reason */}
              <label className="mb-1 block text-sm font-semibold text-gray-800">
                4. Reason for request *
              </label>
              <textarea
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  setFormError("");
                }}
                rows={3}
                placeholder="Explain why you need these components..."
                className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-blue-500"
              />

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  onClick={() => setShowForm(false)}
                  disabled={loading}
                  className="rounded-lg border border-gray-300 px-5 py-2.5 font-medium text-gray-700 hover:bg-gray-50"
                >
                  Back to Cart
                </button>

                <button
                  onClick={submitRequest}
                  disabled={loading}
                  className="rounded-lg bg-blue-600 px-6 py-2.5 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                >
                  {loading ? "Submitting..." : "Submit Request"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
