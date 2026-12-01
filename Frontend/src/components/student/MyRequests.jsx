
import React, { useEffect, useState } from "react";
import api from "../../services/api";

const MyRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMyRequests();
  }, []);

  const fetchMyRequests = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/issue-requests/my");

      setRequests(response.data.requests || []);
    } catch (err) {
      console.error("My Requests Error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to fetch your requests"
      );
    } finally {
      setLoading(false);
    }
  };

  const getStatusStyle = (status) => {
    const styles = {
      pending: "bg-yellow-100 text-yellow-700",
      approved: "bg-green-100 text-green-700",
      rejected: "bg-red-100 text-red-700",
      returned: "bg-blue-100 text-blue-700",
    };

    return styles[status] || "bg-gray-100 text-gray-700";
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-500">
        Loading your requests...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl bg-white p-8 text-center shadow">
        <p className="text-red-600">{error}</p>
        <button
          onClick={fetchMyRequests}
          className="mt-4 rounded-lg bg-[#102C57] px-5 py-2 text-white"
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
          My Requests
        </h2>
        <p className="mt-1 text-gray-500">
          Track all your component issue requests.
        </p>
      </div>

      {requests.length === 0 ? (
        <div className="rounded-xl bg-white p-10 text-center shadow-sm">
          <h3 className="text-lg font-semibold text-gray-700">
            No Requests Found
          </h3>
          <p className="mt-2 text-gray-500">
            You have not submitted any issue requests yet.
          </p>
        </div>
      ) : (
        requests.map((request) => (
          <div
            key={request._id}
            className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-gray-50 p-5">
              <div>
                <p className="text-sm text-gray-500">
                  Request ID
                </p>
                <p className="font-semibold text-[#102C57]">
                  {request._id}
                </p>
              </div>

              <span
                className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${getStatusStyle(
                  request.status
                )}`}
              >
                {request.status}
              </span>
            </div>

            <div className="space-y-4 p-5">
              <div>
                <p className="text-sm text-gray-500">
                  Requested On
                </p>
                <p className="font-medium">
                  {request.createdAt
                    ? new Date(request.createdAt).toLocaleDateString()
                    : "Not available"}
                </p>
              </div>

              <div>
                <h3 className="mb-3 font-semibold text-[#102C57]">
                  Requested Components
                </h3>

                <div className="overflow-x-auto">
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
                          <td className="p-3 font-medium">
                            {item.componentName ||
                              item.component?.name ||
                              "Deleted Component"}
                          </td>
                          <td className="p-3">
                            {item.quantity}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <p className="font-semibold text-[#102C57]">
                  Request Reason
                </p>
                <p className="mt-2 rounded-lg bg-gray-50 p-4 text-gray-700">
                  {request.reason}
                </p>
              </div>

              {request.dueDate && (
                <div>
                  <p className="text-sm text-gray-500">
                    Return Due Date
                  </p>
                  <p className="font-semibold text-orange-600">
                    {new Date(request.dueDate).toLocaleDateString()}
                  </p>
                </div>
              )}

              {request.rejectionReason && (
                <div className="rounded-lg bg-red-50 p-4">
                  <p className="font-semibold text-red-700">
                    Rejection Reason
                  </p>
                  <p className="mt-1 text-red-600">
                    {request.rejectionReason}
                  </p>
                </div>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default MyRequests;
