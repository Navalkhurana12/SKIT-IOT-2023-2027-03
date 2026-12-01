
import React, { useEffect, useState } from "react";
import api from "../../services/api";

const ReturnStatus = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchReturnStatus();
  }, []);

  const fetchReturnStatus = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/issue-requests/my");
      const allRequests = response.data.requests || [];

      // Only approved and returned requests
      const filtered = allRequests.filter(
        (request) =>
          request.status === "approved" ||
          request.status === "returned"
      );

      setRequests(filtered);
    } catch (err) {
      console.error("Return Status Error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to fetch return status"
      );
    } finally {
      setLoading(false);
    }
  };

  const isOverdue = (request) =>
    request.status === "approved" &&
    request.dueDate &&
    new Date(request.dueDate) < new Date();

  const getStatus = (request) => {
    if (request.status === "returned") return "Returned";
    if (isOverdue(request)) return "Overdue";
    return "Issued";
  };

  const getStatusStyle = (request) => {
    if (request.status === "returned")
      return "bg-blue-100 text-blue-700";

    if (isOverdue(request))
      return "bg-red-100 text-red-700";

    return "bg-green-100 text-green-700";
  };

  if (loading) {
    return <p className="p-8 text-center">Loading return status...</p>;
  }

  if (error) {
    return (
      <div className="rounded-xl bg-white p-6 text-center shadow">
        <p className="text-red-600">{error}</p>
        <button
          onClick={fetchReturnStatus}
          className="mt-3 rounded-lg bg-[#102C57] px-5 py-2 text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#102C57]">
          Return Status
        </h2>
        <p className="mt-1 text-gray-500">
          Track your issued components and their return dates.
        </p>
      </div>

      {requests.length === 0 ? (
        <div className="rounded-xl bg-white p-10 text-center shadow-sm">
          <h3 className="text-lg font-semibold text-gray-700">
            No Issued Components
          </h3>
          <p className="mt-2 text-gray-500">
            You currently have no approved or returned requests.
          </p>
        </div>
      ) : (
        requests.map((request) => (
          <div
            key={request._id}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm text-gray-500">Request ID</p>
                <p className="font-semibold text-[#102C57]">
                  {request._id}
                </p>
              </div>

              <span
                className={`rounded-full px-4 py-2 text-sm font-semibold ${getStatusStyle(request)}`}
              >
                {getStatus(request)}
              </span>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="p-3">Component</th>
                    <th className="p-3">Quantity</th>
                  </tr>
                </thead>
                <tbody>
                  {(request.items || []).map((item, index) => (
                    <tr key={index} className="border-b">
                      <td className="p-3">
                        {item.componentName ||
                          item.component?.name ||
                          "Deleted Component"}
                      </td>
                      <td className="p-3">{item.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-sm text-gray-500">Issued Date</p>
                <p className="font-medium">
                  {request.issuedAt
                    ? new Date(request.issuedAt).toLocaleDateString()
                    : "Not available"}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Due Date</p>
                <p className="font-medium">
                  {request.dueDate
                    ? new Date(request.dueDate).toLocaleDateString()
                    : "Not available"}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Returned Date</p>
                <p className="font-medium">
                  {request.returnedAt
                    ? new Date(request.returnedAt).toLocaleDateString()
                    : "Not returned yet"}
                </p>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default ReturnStatus;
