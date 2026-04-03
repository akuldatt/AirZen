import { useAuth } from "../context/AuthContext";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useState, useEffect } from "react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navLinks = [
    { path: "/dashboard", label: "Dashboard", icon: "🌍" },
    { path: "/history", label: "History", icon: "📋" },
    { path: "/compare", label: "Compare", icon: "📊" },
    { path: "/profile", label: "Profile", icon: "👤" },
  ];

  return (
    <header className="glass-nav sticky top-0 z-20">
      <div className="container-main py-3 flex items-center justify-between">
        {/* Left — Logo */}
        <div className="flex items-center gap-2.5">
          <div
            className="flex items-center justify-center w-9 h-9
                          rounded-xl shadow-sm"
            style={{ background: "linear-gradient(135deg, #22c55e, #16a34a)" }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"
                fill="white"
                fillOpacity="0.3"
              />
              <path
                d="M8 12c0-2.21 1.79-4 4-4s4 1.79 4 4-1.79 4-4 4-4-1.79-4-4z"
                fill="white"
              />
              <path
                d="M12 6v2M12 16v2M6 12H8M16 12h2"
                stroke="white"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div>
            <p
              className="text-base font-bold leading-none"
              style={{ color: "#166534" }}
            >
              AirZen
            </p>
            <p
              className="text-xs leading-none mt-0.5"
              style={{ color: "#16a34a" }}
            >
              Air quality monitor
            </p>
          </div>
        </div>

        {/* Center — Nav links */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl
                         text-xs font-semibold transition-all duration-200"
              style={{
                background:
                  location.pathname === link.path
                    ? "rgba(34,197,94,0.12)"
                    : "transparent",
                color: location.pathname === link.path ? "#16a34a" : "#6b7280",
              }}
            >
              <span>{link.icon}</span>
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right — Live monitoring + time + user + logout */}
        <div className="flex items-center gap-3">
          {/* Live monitoring + date/time */}
          <div className="hidden lg:flex flex-col items-end gap-0.5">
            <div
              className="flex items-center gap-1.5 px-2.5 py-1
                            rounded-full text-xs font-semibold"
              style={{ background: "rgba(34,197,94,0.1)", color: "#16a34a" }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full bg-green-400
                               animate-pulse-dot"
              />
              Live monitoring
            </div>
            <p className="text-xs text-gray-400 font-medium">
              {time.toLocaleDateString("en-IN", {
                weekday: "short",
                day: "numeric",
                month: "short",
              })}
              {" · "}
              {time.toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              })}
            </p>
          </div>

          <div className="w-px h-8 bg-gray-200 hidden lg:block" />

          {/* Avatar + name */}
          <div className="flex items-center gap-2">
            <div
              className="w-9 h-9 rounded-full flex items-center
                            justify-center text-white text-sm font-bold
                            shadow-sm flex-shrink-0"
              style={{
                background: "linear-gradient(135deg, #3b82f6, #6366f1)",
              }}
            >
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-gray-700 leading-none">
                {user?.name}
              </p>
              <p className="text-xs text-gray-400 leading-none mt-0.5">
                {user?.email}
              </p>
            </div>
          </div>

          <div className="w-px h-6 bg-gray-200 hidden sm:block" />

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-xs px-3 py-2
                       rounded-lg font-medium border border-gray-200
                       text-gray-500 hover:bg-red-50 hover:text-red-500
                       hover:border-red-200 transition-all duration-200"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Logout
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      <div
        className="md:hidden flex items-center gap-1 px-6 pb-2
                overflow-x-auto"
      >
        {navLinks.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg
                       text-xs font-semibold whitespace-nowrap
                       transition-all duration-200 flex-shrink-0"
            style={{
              background:
                location.pathname === link.path
                  ? "rgba(34,197,94,0.12)"
                  : "transparent",
              color: location.pathname === link.path ? "#16a34a" : "#6b7280",
            }}
          >
            <span>{link.icon}</span>
            {link.label}
          </Link>
        ))}
      </div>
    </header>
  );
}
