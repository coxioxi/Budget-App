import { useEffect, useState, useSyncExternalStore } from "react";
import { useNavigate } from "react-router-dom";
import { UserAuth } from "../../context/AuthContext";
import SettingsWindow from "../settings/SettingsWindow";
import "./Sidebar.css";

const COLLAPSED_KEY = "budget-app.sidebar-collapsed";
const EXPANDED_WIDTH = "240px";
const COLLAPSED_WIDTH = "64px";
/* Matches the phone layout in Sidebar.css and pages/Dashboard.css. */
const PHONE_QUERY = "(max-width: 700px)";

function loadCollapsed(): boolean {
    try {
        return localStorage.getItem(COLLAPSED_KEY) === "true";
    } catch {
        return false;
    }
}

function subscribeToPhoneQuery(onChange: () => void) {
    const query = window.matchMedia(PHONE_QUERY);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
}

function isPhoneWidth() {
    return window.matchMedia(PHONE_QUERY).matches;
}

/**
 * The dashboard's left sidebar: who's signed in, Settings and Sign out.
 * Its width is published as --sidebar-width, which the dashboard cards add
 * to their left offset so the sidebar never covers them.
 *
 * On phones it becomes a drawer instead: a top bar with a menu button opens
 * it over the page, always at full width, and the collapse button is hidden.
 */
function Sidebar() {
    const { session, signOut } = UserAuth();
    const navigate = useNavigate();

    const [isCollapsed, setIsCollapsed] = useState(loadCollapsed);
    const [showSettings, setShowSettings] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const isPhone = useSyncExternalStore(subscribeToPhoneQuery, isPhoneWidth);
    const isDrawerOpen = isPhone && isMenuOpen;

    const email = session?.user.email ?? "";
    const initial = email.charAt(0).toUpperCase() || "?";

    useEffect(() => {
        document.documentElement.style.setProperty(
            "--sidebar-width",
            isCollapsed ? COLLAPSED_WIDTH : EXPANDED_WIDTH
        );

        try {
            localStorage.setItem(COLLAPSED_KEY, String(isCollapsed));
        } catch {
            // Not saved; the sidebar still works for this visit.
        }
    }, [isCollapsed]);

    // Escape closes the drawer.
    useEffect(() => {
        if (!isDrawerOpen) return;

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") setIsMenuOpen(false);
        }

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [isDrawerOpen]);

    function handleOpenSettings() {
        setIsMenuOpen(false);
        setShowSettings(true);
    }

    async function handleSignOut() {
        setIsMenuOpen(false);
        await signOut();
        navigate("/signin");
    }

    return (
        <>
            {/* Phones only (hidden by CSS on wider screens). */}
            <header className="mobile-topbar">
                <button
                    type="button"
                    className="mobile-menu-button"
                    aria-label="Open menu"
                    aria-expanded={isDrawerOpen}
                    aria-controls="account-sidebar"
                    onClick={() => setIsMenuOpen(true)}
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                </button>
                <span className="mobile-topbar-title">Budget App</span>
            </header>

            {isDrawerOpen && (
                <div
                    className="sidebar-backdrop"
                    aria-hidden="true"
                    onClick={() => setIsMenuOpen(false)}
                />
            )}

            <aside
                id="account-sidebar"
                className={`sidebar${isCollapsed && !isPhone ? " collapsed" : ""}${isDrawerOpen ? " open" : ""}`}
                aria-label="Account"
            >
                {/* The user on the left, the collapse button on the right;
                    stacked when collapsed. */}
                <div className="sidebar-header">
                    <div className="sidebar-user" title={email}>
                        <span className="sidebar-avatar" aria-hidden="true">
                            {initial}
                        </span>

                        <div className="sidebar-user-text">
                            <span className="sidebar-user-label">Signed in as</span>
                            <span className="sidebar-user-email">{email}</span>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="sidebar-toggle"
                        aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                        aria-expanded={!isCollapsed}
                        title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                        onClick={() => setIsCollapsed((collapsed) => !collapsed)}
                    >
                        <span aria-hidden="true">{isCollapsed ? "»" : "«"}</span>
                    </button>
                </div>

                <nav className="sidebar-actions" aria-label="Account actions">
                    <button
                        type="button"
                        className="sidebar-action"
                        aria-label="Settings"
                        title="Settings"
                        onClick={handleOpenSettings}
                    >
                        <svg className="sidebar-action-icon" viewBox="0 0 24 24" aria-hidden="true">
                            <circle cx="12" cy="12" r="3" />
                            <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
                        </svg>
                        <span className="sidebar-action-label">Settings</span>
                    </button>

                    <button
                        type="button"
                        className="sidebar-action sign-out"
                        aria-label="Sign out"
                        title="Sign out"
                        onClick={handleSignOut}
                    >
                        <svg className="sidebar-action-icon" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                            <path d="M16 17l5-5-5-5" />
                            <path d="M21 12H9" />
                        </svg>
                        <span className="sidebar-action-label">Sign out</span>
                    </button>
                </nav>
            </aside>

            {showSettings && <SettingsWindow onClose={() => setShowSettings(false)} />}
        </>
    );
}

export default Sidebar;
