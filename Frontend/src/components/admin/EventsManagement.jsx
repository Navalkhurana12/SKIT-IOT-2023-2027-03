
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Plus,
  Pencil,
  Trash2,
  MapPin,
  Clock,
  X,
  LoaderCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import api from "../../services/api";

const initialForm = {
  title: "",
  description: "",
  date: "",
  time: "",
  location: "",
  type: "Workshop",
};

function EventsManagement() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await api.get("/events/admin");
      setEvents(response.data.events || []);
    } catch (error) {
      console.error("Fetch events error:", error);
      alert(error.response?.data?.message || "Failed to fetch events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(initialForm);
    setShowForm(true);
  };

  const openEditForm = (event) => {
    setEditingId(event._id);

    setForm({
      title: event.title || "",
      description: event.description || "",
      date: event.date ? new Date(event.date).toISOString().slice(0, 10) : "",
      time: event.time || "",
      location: event.location || "",
      type: event.type || "Other",
    });

    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      if (editingId) {
        await api.put(`/events/${editingId}`, form);
        alert("Event updated successfully");
      } else {
        await api.post("/events", form);
        alert("Event created successfully");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(initialForm);
      await fetchEvents();
    } catch (error) {
      console.error("Save event error:", error);
      alert(error.response?.data?.message || "Failed to save event");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this event?")) {
      return;
    }

    try {
      await api.delete(`/events/${id}`);
      setEvents((prev) => prev.filter((event) => event._id !== id));
      alert("Event deleted successfully");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete event");
    }
  };

  const togglePublish = async (event) => {
    try {
      const isPublished = !event.isPublished;

      await api.patch(`/events/${event._id}/publish`, {
        isPublished,
      });

      setEvents((prev) =>
        prev.map((item) =>
          item._id === event._id
            ? { ...item, isPublished }
            : item
        )
      );
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update event status");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#102C57]">
            Manage Events
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create, update and manage SKIT IoT Lab events.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Add New Event
        </button>
      </div>

      {/* Event Form */}
      {showForm && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#102C57]">
              {editingId ? "Edit Event" : "Create New Event"}
            </h2>

            <button
              onClick={() => setShowForm(false)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Event Title *
              </label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                placeholder="Enter event title"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Event Type *
              </label>
              <select
                name="type"
                value={form.type}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
              >
                {["Workshop", "Hackathon", "Talk", "Seminar", "Other"].map(
                  (type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  )
                )}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Event Date *
              </label>
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Event Time *
              </label>
              <input
                type="text"
                name="time"
                value={form.time}
                onChange={handleChange}
                required
                placeholder="e.g. 10:00 AM"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Location *
              </label>
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                required
                placeholder="Enter event location"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Description
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                placeholder="Describe the event..."
                className="w-full resize-y rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex flex-wrap gap-3 md:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {saving && <LoaderCircle size={17} className="animate-spin" />}
                {editingId ? "Update Event" : "Create Event"}
              </button>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Events List */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h2 className="font-bold text-[#102C57]">All Events</h2>
            <p className="mt-1 text-xs text-slate-500">
              {events.length} events in database
            </p>
          </div>

          <CalendarDays className="text-blue-600" size={25} />
        </div>

        {loading ? (
          <div className="flex justify-center py-14">
            <LoaderCircle className="animate-spin text-blue-600" size={30} />
          </div>
        ) : events.length === 0 ? (
          <div className="py-14 text-center text-sm text-slate-500">
            No events found. Click Add New Event to create one.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {events.map((event) => (
              <div
                key={event._id}
                className="flex flex-col justify-between gap-5 p-5 lg:flex-row lg:items-center"
              >
                <div className="flex gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <CalendarDays size={23} />
                  </div>

                  <div>
                    <h3 className="font-bold text-[#102C57]">
                      {event.title}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      {event.description || "No description available"}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <CalendarDays size={14} />
                        {new Date(event.date).toLocaleDateString("en-IN")}
                      </span>

                      <span className="flex items-center gap-1">
                        <Clock size={14} />
                        {event.time}
                      </span>

                      <span className="flex items-center gap-1">
                        <MapPin size={14} />
                        {event.location}
                      </span>
                    </div>

                    <span className="mt-3 inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                      {event.type}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      event.isPublished
                        ? "bg-green-50 text-green-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {event.isPublished ? "Published" : "Draft"}
                  </span>

                  <button
                    onClick={() => togglePublish(event)}
                    title={event.isPublished ? "Unpublish" : "Publish"}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                  >
                    {event.isPublished ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>

                  <button
                    onClick={() => openEditForm(event)}
                    className="rounded-lg border border-blue-100 p-2 text-blue-600 hover:bg-blue-50"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    onClick={() => handleDelete(event._id)}
                    className="rounded-lg border border-red-100 p-2 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default EventsManagement;
