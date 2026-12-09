import { useEffect, useState } from "react";

import {
  Boxes,
  CalendarDays,
  FolderKanban,
  Users,
  Clock,
  MapPin,
  ArrowRight,
} from "lucide-react";

import api from "../../services/api";

function Overview() {
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [projects, setProjects] = useState([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOverviewData = async () => {
      try {
        const results = await Promise.allSettled([
          api.get("/stats/public"),
          api.get("/events"),
          api.get("/projects"),
        ]);

        if (results[0].status === "fulfilled") {
          setStats(results[0].value.data.stats);
        }

        if (results[1].status === "fulfilled") {
          setEvents(results[1].value.data.events || []);
        }

        if (results[2].status === "fulfilled") {
          setProjects(results[2].value.data.projects || []);
        }
      } catch (error) {
        console.error("Error fetching homepage data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOverviewData();
  }, []);

  const statItems = [
    {
      title: "Total Inventory Items",
      value: stats?.totalComponents ?? "--",
      icon: Boxes,
    },
    {
      title: "Active Projects",
      value: stats?.activeProjects ?? "--",
      icon: FolderKanban,
    },
    {
      title: "Upcoming Events",
      value: stats?.upcomingEvents ?? "--",
      icon: CalendarDays,
    },
    {
      title: "Registered Users",
      value: stats?.registeredUsers ?? "--",
      icon: Users,
    },
  ];

  return (
    <section className="mx-auto max-w-[1600px] px-5 pb-12 sm:px-8 lg:px-12">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_1.2fr_1.2fr]">

        {/* Quick Stats */}

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <Boxes className="text-blue-600" size={22} />
            <h3 className="text-lg font-bold text-[#102C57]">
              Quick Stats
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-5">
            {statItems.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="border-b border-slate-100 pb-4"
                >
                  <Icon size={22} className="mb-3 text-blue-600" />

                  <p className="text-2xl font-bold text-[#102C57]">
                    {loading ? "..." : stat.value}
                  </p>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {stat.title}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming Events */}

        <div
          id="events"
          className="scroll-mt-24 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CalendarDays className="text-blue-600" size={22} />
              <h3 className="text-lg font-bold text-[#102C57]">
                Upcoming Events
              </h3>
            </div>

            <button
              onClick={() => alert("Events page coming soon!")}
              className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
            >
              View All
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {events.length > 0 ? (
              events.map((event) => {
                const eventDate = new Date(event.date);

                return (
                  <div
                    key={event._id}
                    className="flex gap-4 py-4 first:pt-0 last:pb-0"
                  >
                    <div className="flex h-[66px] w-[58px] shrink-0 flex-col items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                      <span className="text-xl font-bold">
                        {eventDate.getDate()}
                      </span>

                      <span className="text-[10px] font-bold">
                        {eventDate.toLocaleString("en-US", {
                          month: "short",
                        }).toUpperCase()}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-bold text-[#102C57]">
                        {event.title}
                      </h4>

                      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Clock size={12} />
                          {event.time}
                        </span>

                        <span className="flex items-center gap-1">
                          <MapPin size={12} />
                          {event.location}
                        </span>
                      </div>

                      <span className="mt-2 inline-block rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
                        {event.type}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="py-8 text-center text-sm text-slate-500">
                {loading ? "Loading events..." : "No upcoming events available."}
              </p>
            )}
          </div>
        </div>

        {/* Featured Projects */}

        <div
          id="projects"
          className="scroll-mt-24 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <FolderKanban className="text-blue-600" size={22} />

              <h3 className="text-lg font-bold text-[#102C57]">
                Featured Projects
              </h3>
            </div>

            <button
              onClick={() => alert("Projects page coming soon!")}
              className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
            >
              View All
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {projects.length > 0 ? (
              projects.map((project) => (
                <div
                  key={project._id}
                  className="flex gap-4 py-4 first:pt-0 last:pb-0"
                >
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-3xl">
                    {project.icon || "💡"}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h4 className="text-sm font-bold text-[#102C57]">
                        {project.title}
                      </h4>

                      <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-blue-700">
                        {project.status}
                      </span>
                    </div>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {project.description}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-8 text-center text-sm text-slate-500">
                {loading ? "Loading projects..." : "No featured projects available."}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Overview;