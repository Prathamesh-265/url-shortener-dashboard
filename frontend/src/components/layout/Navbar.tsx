import { Link2, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-mint/10 text-mint">
            <Link2 size={22} />
          </div>
          <span className="font-display text-2xl font-semibold tracking-tight text-text">
            Snip
          </span>
        </div>
        {user && (
          <div className="flex items-center gap-2 sm:gap-4">
            <span className="hidden max-w-[140px] truncate text-sm text-muted sm:inline sm:max-w-none">
              {user.email}
            </span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm text-muted hover:text-text hover:bg-surface transition-colors sm:px-3"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}