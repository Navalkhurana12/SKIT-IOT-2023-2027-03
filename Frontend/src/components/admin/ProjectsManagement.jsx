
import { useEffect, useState } from "react";
import {
  FolderKanban,
  Plus,
  Pencil,
  Trash2,
  X,
  LoaderCircle,
  Star,
  StarOff,
} from "lucide-react";
import api from "../../services/api";

const initialForm = {
  title: "",
  description: "",
  status: "Planned",
  icon: "💡",
  isFeatured: false,
};

function ProjectsManagement() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await api.get("/projects/admin");
      setProjects(response.data.projects || []);
    } catch (error) {
      console.error("Fetch projects error:", error);
      alert(error.response?.data?.message || "Failed to fetch projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(initialForm);
    setShowForm(true);
  };

  const openEditForm = (project) => {
    setEditingId(project._id);

    setForm({
      title: project.title || "",
      description: project.description || "",
      status: project.status || "Planned",
      icon: project.icon || "💡",
      isFeatured: project.isFeatured || false,
    });

    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      if (editingId) {
        await api.put(`/projects/${editingId}`, form);
        alert("Project updated successfully");
      } else {
        await api.post("/projects", form);
        alert("Project created successfully");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(initialForm);
      await fetchProjects();
    } catch (error) {
      console.error("Save project error:", error);
      alert(error.response?.data?.message || "Failed to save project");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this project?")) {
      return;
    }

    try {
      await api.delete(`/projects/${id}`);
      setProjects((prev) => prev.filter((project) => project._id !== id));
      alert("Project deleted successfully");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete project");
    }
  };

  const togglePublish = async (project) => {
    try {
      const isPublished = !project.isPublished;

      await api.patch(`/projects/${project._id}/publish`, {
        isPublished,
      });

      setProjects((prev) =>
        prev.map((item) =>
          item._id === project._id
            ? { ...item, isPublished }
            : item
        )
      );
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update publish status");
    }
  };

  const toggleFeatured = async (project) => {
    try {
      const isFeatured = !project.isFeatured;

      await api.patch(`/projects/${project._id}/feature`, {
        isFeatured,
      });

      setProjects((prev) =>
        prev.map((item) =>
          item._id === project._id
            ? { ...item, isFeatured }
            : item
        )
      );
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update featured status");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#102C57]">
            Manage Projects
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create and manage student projects displayed on the homepage.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Add New Project
        </button>
      </div>

      {/* Project Form */}
      {showForm && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#102C57]">
              {editingId ? "Edit Project" : "Create New Project"}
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
                Project Title *
              </label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                placeholder="Enter project title"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Project Status
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
              >
                <option value="Planned">Planned</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Project Icon (Emoji)
              </label>
              <input
                name="icon"
                value={form.icon}
                onChange={handleChange}
                placeholder="💡"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-lg outline-none focus:border-blue-500"
              />
              <p className="mt-1 text-xs text-slate-400">
                Example: 💡 🚀 🤖 🌱 ⚡
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-lg border border-slate-200 px-4 py-3">
              <input
                id="isFeatured"
                type="checkbox"
                name="isFeatured"
                checked={form.isFeatured}
                onChange={handleChange}
                className="h-4 w-4 accent-blue-600"
              />
              <label
                htmlFor="isFeatured"
                className="text-sm font-medium text-slate-700"
              >
                Show as Featured Project
              </label>
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Project Description *
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                required
                rows={4}
                placeholder="Describe your project..."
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
                {editingId ? "Update Project" : "Create Project"}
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

      {/* Projects List */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h2 className="font-bold text-[#102C57]">All Projects</h2>
            <p className="mt-1 text-xs text-slate-500">
              {projects.length} projects in database
            </p>
          </div>

          <FolderKanban className="text-blue-600" size={25} />
        </div>

        {loading ? (
          <div className="flex justify-center py-14">
            <LoaderCircle className="animate-spin text-blue-600" size={30} />
          </div>
        ) : projects.length === 0 ? (
          <div className="py-14 text-center text-sm text-slate-500">
            No projects found. Click Add New Project to create one.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {projects.map((project) => (
              <div
                key={project._id}
                className="flex flex-col justify-between gap-5 p-5 lg:flex-row lg:items-center"
              >
                <div className="flex gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-2xl">
                    {project.icon || "💡"}
                  </div>

                  <div>
                    <h3 className="font-bold text-[#102C57]">
                      {project.title}
                    </h3>

                    <p className="mt-1 max-w-2xl text-sm text-slate-500">
                      {project.description}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                        {project.status}
                      </span>

                      {project.isFeatured && (
                        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                          Featured
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      project.isPublished
                        ? "bg-green-50 text-green-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {project.isPublished ? "Published" : "Draft"}
                  </span>

                  <button
                    onClick={() => togglePublish(project)}
                    title={project.isPublished ? "Unpublish" : "Publish"}
                    className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                      project.isPublished
                        ? "border border-slate-200 text-slate-600 hover:bg-slate-50"
                        : "bg-blue-600 text-white hover:bg-blue-700"
                    }`}
                  >
                    {project.isPublished ? "Unpublish" : "Publish"}
                  </button>

                  <button
                    onClick={() => toggleFeatured(project)}
                    title={project.isFeatured ? "Remove Featured" : "Mark Featured"}
                    className="rounded-lg border border-amber-100 p-2 text-amber-600 hover:bg-amber-50"
                  >
                    {project.isFeatured ? (
                      <StarOff size={17} />
                    ) : (
                      <Star size={17} />
                    )}
                  </button>

                  <button
                    onClick={() => openEditForm(project)}
                    className="rounded-lg border border-blue-100 p-2 text-blue-600 hover:bg-blue-50"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    onClick={() => handleDelete(project._id)}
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

export default ProjectsManagement;
