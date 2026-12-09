
import {
  Cpu,
  Mail,
  MapPin,
  ArrowUpRight,
  Code2,
  GraduationCap,
  Users,
} from "lucide-react";

function Footer() {
  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const quickLinks = [
    { name: "Home", id: "home" },
    { name: "About Us", id: "about" },
    { name: "Projects", id: "projects" },
    { name: "Events", id: "events" },
    { name: "Inventory", id: "inventory" },
    { name: "IoT Lab", id: "iot-lab" },
  ];

  return (
    <footer className="relative overflow-hidden bg-[#071a35] text-white">
      {/* Background decoration */}
      <div className="absolute -left-32 top-10 h-72 w-72 rounded-full bg-blue-600/10 blur-3xl" />
      <div className="absolute -right-32 bottom-0 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />

      <div className="relative mx-auto max-w-[1600px] px-5 py-14 sm:px-8 lg:px-12">

        {/* Footer Top */}
        <div className="grid gap-10 border-b border-white/10 pb-12 md:grid-cols-2 lg:grid-cols-4">

          {/* Project Branding */}
          <div>
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 shadow-lg shadow-blue-500/20">
                <Cpu size={27} />
              </div>

              <div>
                <h2 className="text-lg font-bold">
                  SKIT IoT Inventory
                </h2>
                <p className="text-xs text-cyan-300">
                  Smart Inventory. Smarter Campus.
                </p>
              </div>
            </div>

            <p className="max-w-xs text-sm leading-7 text-slate-300">
              A smart inventory management platform designed to simplify
              IoT component tracking, resource management and student access
              at SKIT.
            </p>

            <a
              href="https://github.com/Navalkhurana12/SKIT-IOT-2023-2027-03"
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-slate-200 transition hover:border-cyan-400 hover:text-cyan-300"
            >
              <Code2 size={17} />
              GitHub
              <ArrowUpRight size={15} />
            </a>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-5 text-lg font-bold">
              Quick Links
            </h3>

            <div className="mb-4 h-1 w-10 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" />

            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.id}>
                  <button
                    onClick={() => scrollToSection(link.id)}
                    className="flex items-center gap-2 text-sm text-slate-300 transition hover:translate-x-1 hover:text-cyan-300"
                  >
                    <ArrowUpRight size={14} />
                    {link.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Project Team */}
          <div>
            <h3 className="mb-5 text-lg font-bold">
              Project Team
            </h3>

            <div className="mb-4 h-1 w-10 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" />

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-blue-500/15 p-2 text-cyan-300">
                  <GraduationCap size={20} />
                </div>

                <div>
                  <p className="text-sm font-semibold">
                    Project Mentor
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Dr. Yogendra Gupta
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-blue-500/15 p-2 text-cyan-300">
                  <Code2 size={20} />
                </div>

                <div>
                  <p className="text-sm font-semibold">
                    Developers
                  </p>
                   <div className="mt-2 flex flex-col gap-2">
                    <a
                      href="https://www.linkedin.com/in/naval-khurana-403511320/"
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-slate-400 transition hover:text-cyan-300"
                    >
                      Naval Khurana
                      <ArrowUpRight size={12} className="ml-1 inline" />
                    </a>

                    <a
                      href="https://www.linkedin.com/in/tanuj-gupta-2bbb132b9"
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-slate-400 transition hover:text-cyan-300"
                    >
                      Tanuj Gupta
                      <ArrowUpRight size={12} className="ml-1 inline" />
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-blue-500/15 p-2 text-cyan-300">
                  <Users size={20} />
                </div>

                <div>
                  <p className="text-sm font-semibold">
                    Contributors
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    SKIT IoT Lab Community
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-5 text-lg font-bold">
              Get In Touch
            </h3>

            <div className="mb-4 h-1 w-10 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" />

            <p className="mb-5 text-sm leading-6 text-slate-300">
              Have questions or suggestions? Feel free to connect with our
              project team.
            </p>

            <div className="space-y-4">
              <div className="flex items-start gap-3 text-sm text-slate-300">
                <MapPin size={19} className="shrink-0 text-cyan-300" />
                <span>
                  SKIT, Jaipur, Rajasthan, India
                </span>
              </div>

              <div className="flex items-center gap-3 text-sm text-slate-300">
                <Mail size={19} className="text-cyan-300" />
                <span>Contact Project Team</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="flex flex-col items-center justify-between gap-4 pt-7 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} SKIT IoT Inventory Management System.
            All rights reserved.
          </p>

          <p className="text-xs text-slate-400">
            Developed with <span className="text-red-400">♥</span> at SKIT Jaipur
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
