
import { useEffect, useState } from "react";
import {
  RefreshCw,
  Package,
  RotateCcw,
  Calendar,
  User,
  Search,
  CheckCircle,
  Clock,
  AlertTriangle,
} from "lucide-react";

import api from "../../services/api";

export default function ReturnManagement() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [returningId, setReturningId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("approved");

  // Fetch all issue requests
  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/issue-requests");

      setRequests(response.data.requests || []);
    } catch (err) {
      console.error("Return Management Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to fetch issue requests"
      );
    } finally {
      setLoading(false);
    }
  };

  // Initial loading
  useEffect(() => {
    fetchRequests();
  }, []);

  // Mark request as returned
  const handleReturn = async (requestId) => {
    const confirmed = window.confirm(
      "Are you sure you want to mark this request as returned?"
    );

    if (!confirmed) return;

    try {
      setReturningId(requestId);
      setError("");
      setSuccess("");

      const response = await api.put(
        `/issue-requests/${requestId}/return`
      );

      setSuccess(
        response.data.message ||
          "Components returned successfully!"
      );

      // Refresh updated requests
      await fetchRequests();
    } catch (err) {
      console.error("Return Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to process component return"
      );
    } finally {
      setReturningId(null);
    }
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Check overdue
  const isOverdue = (request) => {
    if (!request.dueDate || request.status !== "approved") {
      return false;
    }

    return new Date(request.dueDate) < new Date();
  };

  // Filter requests
  const filteredRequests = requests.filter((request) => {
    const matchesFilter =
      activeFilter === "all"
        ? true
        : request.status === activeFilter;

    const searchText = search.toLowerCase();

    const matchesSearch =
      (request.name || "").toLowerCase().includes(searchText) ||
      (request.rollNo || "").toLowerCase().includes(searchText) ||
      (request.email || "").toLowerCase().includes(searchText) ||
      (request.items || []).some((item) =>
        (
          item.componentName ||
          item.component?.name ||
          ""
        )
          .toLowerCase()
          .includes(searchText)
      );

    return matchesFilter && matchesSearch;
  });

  const approvedCount = requests.filter(
    (request) => request.status === "approved"
  ).length;

  const returnedCount = requests.filter(
    (request) => request.status === "returned"
  ).length;

  const overdueCount = requests.filter(
    (request) => isOverdue(request)
  ).length;

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#102C57]">
            Return Management
          </h2>

          <p className="mt-1 text-slate-500">
            Manage issued components and student returns.
          </p>
        </div>

        <button
          onClick={fetchRequests}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-[#102C57] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-900 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Success Message */}
      {success && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle size={18} />
          {success}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          <AlertTriangle size={18} />
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Currently Issued
            </p>
            <Package className="text-blue-600" size={23} />
          </div>

          <h3 className="mt-3 text-3xl font-bold text-[#102C57]">
            {loading ? "..." : approvedCount}
          </h3>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Returned Requests
            </p>
            <CheckCircle className="text-green-600" size={23} />
          </div>

          <h3 className="mt-3 text-3xl font-bold text-green-600">
            {loading ? "..." : returnedCount}
          </h3>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Overdue Requests
            </p>
            <AlertTriangle className="text-red-600" size={23} />
          </div>

          <h3 className="mt-3 text-3xl font-bold text-red-600">
            {loading ? "..." : overdueCount}
          </h3>
        </div>

      </div>

      {/* Search and Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

          <div className="relative w-full lg:max-w-md">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search student or component..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex flex-wrap gap-2">

            {[
              { label: "Issued", value: "approved" },
              { label: "Returned", value: "returned" },
              { label: "All", value: "all" },
            ].map((filter) => (
              <button
                key={filter.value}
                onClick={() => setActiveFilter(filter.value)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  activeFilter === filter.value
                    ? "bg-[#102C57] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {filter.label}
              </button>
            ))}

          </div>
        </div>
      </div>

      {/* Request List */}
      <div className="space-y-5">

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <RefreshCw
              className="mx-auto mb-3 animate-spin text-blue-600"
              size={30}
            />

            <p className="text-slate-500">
              Loading return requests...
            </p>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <Package
              className="mx-auto mb-3 text-slate-400"
              size={40}
            />

            <h3 className="font-semibold text-slate-700">
              No requests found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              No matching requests available in this section.
            </p>
          </div>
        ) : (
          filteredRequests.map((request) => {
            const overdue = isOverdue(request);
            const isReturned = request.status === "returned";

            return (
              <div
                key={request._id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
              >

                {/* Request Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">

                  <div>
                    <h3 className="font-bold text-[#102C57]">
                      {request.name || "Student"}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      Roll No: {request.rollNo || "Not available"}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      isReturned
                        ? "bg-green-100 text-green-700"
                        : overdue
                        ? "bg-red-100 text-red-700"
                        : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {isReturned
                      ? "Returned"
                      : overdue
                      ? "Overdue"
                      : "Issued"}
                  </span>

                </div>

                {/* Student Information */}
                <div className="grid gap-4 border-b border-slate-100 p-5 sm:grid-cols-2 lg:grid-cols-3">

                  <div className="flex items-center gap-3">
                    <User size={19} className="text-slate-400" />

                    <div>
                      <p className="text-xs text-slate-500">
                        Student Email
                      </p>

                      <p className="text-sm font-medium text-slate-700">
                        {request.email || "Not available"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Calendar size={19} className="text-slate-400" />

                    <div>
                      <p className="text-xs text-slate-500">
                        Issued Date
                      </p>

                      <p className="text-sm font-medium text-slate-700">
                        {formatDate(
                          request.issuedAt || request.approvedAt
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock size={19} className="text-slate-400" />

                    <div>
                      <p className="text-xs text-slate-500">
                        Due Date
                      </p>

                      <p
                        className={`text-sm font-medium ${
                          overdue ? "text-red-600" : "text-slate-700"
                        }`}
                      >
                        {formatDate(request.dueDate)}
                      </p>
                    </div>
                  </div>

                </div>

                {/* Components */}
                <div className="p-5">

                  <h4 className="mb-4 font-semibold text-slate-800">
                    Issued Components
                  </h4>

                  <div className="space-y-3">
                    {(request.items || []).map((item, index) => (
                      <div
                        key={item._id || index}
                        className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 p-3"
                      >
                        <div className="flex items-center gap-3">
                          <Package
                            size={20}
                            className="text-blue-600"
                          />

                          <span className="text-sm font-medium text-slate-700">
                            {item.componentName ||
                              item.component?.name ||
                              "Component"}
                          </span>
                        </div>

                        <span className="rounded-md bg-white px-3 py-1 text-sm font-semibold text-slate-700">
                          Qty: {item.quantity}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Reason */}
                  {request.reason && (
                    <div className="mt-4">
                      <p className="text-xs font-semibold text-slate-500">
                        Issue Reason
                      </p>

                      <p className="mt-1 text-sm text-slate-700">
                        {request.reason}
                      </p>
                    </div>
                  )}

                  {/* Returned Date */}
                  {isReturned && (
                    <div className="mt-4 rounded-lg bg-green-50 p-3">
                      <p className="text-sm font-medium text-green-700">
                        Returned on: {formatDate(request.returnedAt)}
                      </p>
                    </div>
                  )}

                  {/* Return Button */}
                  {!isReturned && (
                    <div className="mt-5 flex justify-end">
                      <button
                        onClick={() => handleReturn(request._id)}
                        disabled={returningId === request._id}
                        className="flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {returningId === request._id ? (
                          <>
                            <RefreshCw
                              size={17}
                              className="animate-spin"
                            />
                            Processing...
                          </>
                        ) : (
                          <>
                            <RotateCcw size={17} />
                            Mark as Returned
                          </>
                        )}
                      </button>
                    </div>
                  )}

                </div>
              </div>
            );
          })
        )}

      </div>
    </div>
  );
}
