
import React, { useEffect, useState } from "react";
import {
  Users,
  ClipboardList,
  AlertTriangle,
  Search,
  RefreshCw,
  Package,
  Calendar,
  Phone,
} from "lucide-react";
import api from "../../services/api";

const StudentReports = () => {
  const [students, setStudents] = useState([]);
  const [summary, setSummary] = useState({
    totalStudents: 0,
    totalRequests: 0,
    overdueRequests: 0,
  });

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/issue-requests/student-reports"
      );

      setStudents(response.data.students || []);
      setSummary(
        response.data.summary || {
          totalStudents: 0,
          totalRequests: 0,
          overdueRequests: 0,
        }
      );
    } catch (err) {
      console.error("Student reports error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load student reports"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const filteredStudents = students.filter((student) => {
    const searchText = search.toLowerCase();

    return (
      (student.name || "").toLowerCase().includes(searchText) ||
      (student.rollNo || "").toLowerCase().includes(searchText) ||
      (student.phone || "").toLowerCase().includes(searchText) ||
      (student.email || "").toLowerCase().includes(searchText)
    );
  });

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusStyle = (status) => {
    switch ((status || "").toLowerCase()) {
      case "approved":
        return "bg-blue-100 text-blue-700";

      case "returned":
        return "bg-green-100 text-green-700";

      case "pending":
        return "bg-yellow-100 text-yellow-700";

      case "rejected":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[300px]">
        <RefreshCw className="animate-spin text-blue-600" size={30} />
        <span className="ml-3 text-gray-600">
          Loading student reports...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Student Usage Reports
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            View student-wise component usage and request history.
          </p>
        </div>

        <button
          onClick={fetchReports}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="p-4 rounded-lg bg-red-50 text-red-700 border border-red-200">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border flex items-center gap-4">
          <div className="p-3 rounded-lg bg-blue-100 text-blue-600">
            <Users size={25} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Total Students</p>
            <h2 className="text-2xl font-bold text-gray-800">
              {summary.totalStudents}
            </h2>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border flex items-center gap-4">
          <div className="p-3 rounded-lg bg-green-100 text-green-600">
            <ClipboardList size={25} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Total Requests</p>
            <h2 className="text-2xl font-bold text-gray-800">
              {summary.totalRequests}
            </h2>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border flex items-center gap-4">
          <div className="p-3 rounded-lg bg-red-100 text-red-600">
            <AlertTriangle size={25} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Overdue Requests</p>
            <h2 className="text-2xl font-bold text-gray-800">
              {summary.overdueRequests}
            </h2>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-xl shadow-sm border">
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={19}
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, roll number, phone or email..."
            className="w-full pl-10 pr-4 py-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Student List */}
      <div className="space-y-5">
        {filteredStudents.length === 0 ? (
          <div className="bg-white rounded-xl border p-10 text-center">
            <Users className="mx-auto text-gray-300 mb-3" size={40} />

            <h3 className="font-semibold text-gray-700">
              No student records found
            </h3>

            <p className="text-sm text-gray-500 mt-1">
              {search
                ? "Try another search."
                : "Student reports will appear here."}
            </p>
          </div>
        ) : (
          filteredStudents.map((student, index) => (
            <div
              key={student._id || student.rollNo || index}
              className="bg-white rounded-xl shadow-sm border overflow-hidden"
            >
              {/* Student Details */}
              <div className="p-5 border-b">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">
                      {student.name || "Unknown Student"}
                    </h3>

                    <p className="text-sm text-gray-500 mt-1">
                      Roll No: {student.rollNo || "—"}
                    </p>

                    <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600">
                      <span className="flex items-center gap-2">
                        <Phone size={15} />
                        {student.phone || "—"}
                      </span>

                      {student.email && (
                        <span>{student.email}</span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-xs text-gray-500">
                        Total Requests
                      </p>
                      <p className="text-lg font-bold text-gray-800">
                        {student.totalRequests || 0}
                      </p>
                    </div>

                    <div className="bg-blue-50 p-3 rounded-lg">
                      <p className="text-xs text-blue-600">
                        Approved
                      </p>
                      <p className="text-lg font-bold text-blue-700">
                        {student.approvedRequests || 0}
                      </p>
                    </div>

                    <div className="bg-green-50 p-3 rounded-lg">
                      <p className="text-xs text-green-600">
                        Returned
                      </p>
                      <p className="text-lg font-bold text-green-700">
                        {student.returnedRequests || 0}
                      </p>
                    </div>

                    <div className="bg-red-50 p-3 rounded-lg">
                      <p className="text-xs text-red-600">
                        Overdue
                      </p>
                      <p className="text-lg font-bold text-red-700">
                        {student.overdueRequests || 0}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Component History */}
              <div className="p-5">
                <h4 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
                  <Package size={18} />
                  Component Usage History
                </h4>

                {!student.components ||
                student.components.length === 0 ? (
                  <p className="text-sm text-gray-500">
                    No component usage history available.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-gray-50 text-gray-600">
                        <tr>
                          <th className="p-3">Component</th>
                          <th className="p-3">Category</th>
                          <th className="p-3">Quantity</th>
                          <th className="p-3">Issue Date</th>
                          <th className="p-3">Due Date</th>
                          <th className="p-3">Return Date</th>
                          <th className="p-3">Status</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y">
                        {student.components.map((item, itemIndex) => (
                          <tr
                            key={
                              item.requestId ||
                              item.componentId ||
                              itemIndex
                            }
                            className="hover:bg-gray-50"
                          >
                            <td className="p-3 font-medium text-gray-800">
                              {item.componentName || "Unknown Component"}
                            </td>

                            <td className="p-3 text-gray-600">
                              {item.category || "—"}
                            </td>

                            <td className="p-3 text-gray-600">
                              {item.quantity ?? 0}
                            </td>

                            <td className="p-3 text-gray-600">
                              <span className="flex items-center gap-1">
                                <Calendar size={14} />
                                {formatDate(item.issuedAt)}
                              </span>
                            </td>

                            <td className="p-3 text-gray-600">
                              {formatDate(item.dueDate)}
                            </td>

                            <td className="p-3 text-gray-600">
                              {formatDate(item.returnedAt)}
                            </td>

                            <td className="p-3">
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(
                                  item.isOverdue
                                    ? "overdue"
                                    : item.status
                                )}`}
                              >
                                {item.isOverdue
                                  ? "Overdue"
                                  : item.status || "Unknown"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default StudentReports;
