
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  RefreshCw,
  Search,
  User,
  Calendar,
  Package,
  RotateCcw,
  CheckCircle,
} from "lucide-react";

import api from "../../services/api";

export default function OverdueRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [returningId, setReturningId] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch Overdue Requests
  const fetchOverdueRequests = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/issue-requests/overdue");

      setRequests(response.data.requests || []);
    } catch (err) {
      console.error("Overdue Requests Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load overdue requests"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverdueRequests();
  }, []);

  // Format Date
  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Calculate overdue days
  const getOverdueDays = (dueDate) => {
    if (!dueDate) return 0;

    const due = new Date(dueDate);
    const today = new Date();

    due.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    return Math.max(
      0,
      Math.floor((today - due) / (1000 * 60 * 60 * 24))
    );
  };

  // Mark as Returned
  const handleReturn = async (requestId) => {
    const confirmed = window.confirm(
      "Are you sure this component has been returned?"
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
        response.data.message || "Request marked as returned successfully!"
      );

      await fetchOverdueRequests();
    } catch (err) {
      console.error("Return Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to process return"
      );
    } finally {
      setReturningId(null);
    }
  };

  // Search Filter
  const filteredRequests = requests.filter((request) => {
    const student =
      request.student ||
      request.user ||
      {};

    const name =
      request.name ||
      student.name ||
      "";

    const rollNo =
      request.rollNo ||
      student.rollNo ||
      "";

    const email =
      request.email ||
      student.email ||
      "";

    const searchText = search.toLowerCase();

    const componentMatch = (request.items || []).some((item) => {
      const componentName =
        item.componentName ||
        item.component?.name ||
        "";

      return componentName.toLowerCase().includes(searchText);
    });

    return (
      name.toLowerCase().includes(searchText) ||
      rollNo.toLowerCase().includes(searchText) ||
      email.toLowerCase().includes(searchText) ||
      componentMatch
    );
  });

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-red-100 p-3">
              <AlertTriangle className="text-red-600" size={25} />
            </div>

            <h2 className="text-2xl font-bold text-[#102C57]">
              Overdue Requests
            </h2>
          </div>

          <p className="mt-2 text-slate-500">
            Track students who have not returned components before the due date.
          </p>
        </div>

        <button
          onClick={fetchOverdueRequests}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-[#102C57] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Success */}
      {success && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle size={18} />
          {success}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          <AlertTriangle size={18} />
          {error}
        </div>
      )}

      {/* Summary Card */}
      <div className="rounded-xl border border-red-100 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">
              Total Overdue Requests
            </p>

            <h3 className="mt-2 text-3xl font-bold text-red-600">
              {loading ? "..." : requests.length}
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Requests pending return after due date
            </p>
          </div>

          <div className="rounded-full bg-red-50 p-4">
            <AlertTriangle size={30} className="text-red-600" />
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student, roll number or component..."
            className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Requests */}
      <div className="space-y-5">

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <RefreshCw
              className="mx-auto mb-3 animate-spin text-blue-600"
              size={30}
            />

            <p className="text-slate-500">
              Loading overdue requests...
            </p>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <CheckCircle
              className="mx-auto mb-3 text-green-500"
              size={42}
            />

            <h3 className="font-semibold text-slate-800">
              No Overdue Requests
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {requests.length === 0
                ? "All components have been returned on time!"
                : "No matching requests found."}
            </p>
          </div>
        ) : (
          filteredRequests.map((request) => {
            const student =
              request.student ||
              request.user ||
              {};

            const studentName =
              request.name ||
              student.name ||
              "Student";

            const rollNo =
              request.rollNo ||
              student.rollNo ||
              "Not available";

            const email =
              request.email ||
              student.email ||
              "Not available";

            const overdueDays = getOverdueDays(request.dueDate);

            return (
              <div
                key={request._id}
                className="overflow-hidden rounded-xl border border-red-100 bg-white shadow-sm"
              >

                {/* Request Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
                  <div>
                    <h3 className="font-bold text-[#102C57]">
                      {studentName}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      Roll No: {rollNo}
                    </p>
                  </div>

                  <span className="rounded-full bg-red-100 px-3 py-1.5 text-xs font-bold text-red-700">
                    {overdueDays} Days Overdue
                  </span>
                </div>

                {/* Student Details */}
                <div className="grid gap-4 border-b border-slate-100 p-5 sm:grid-cols-2 lg:grid-cols-3">

                  <div className="flex items-center gap-3">
                    <User size={20} className="text-slate-400" />

                    <div>
                      <p className="text-xs text-slate-500">
                        Student Email
                      </p>

                      <p className="text-sm font-medium text-slate-700">
                        {email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Calendar size={20} className="text-slate-400" />

                    <div>
                      <p className="text-xs text-slate-500">
                        Due Date
                      </p>

                      <p className="text-sm font-semibold text-red-600">
                        {formatDate(request.dueDate)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Package size={20} className="text-slate-400" />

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

                </div>

                {/* Component Details */}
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

                  {/* Return Action */}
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

                </div>
              </div>
            );
          })
        )}

      </div>
    </div>
  );
}
