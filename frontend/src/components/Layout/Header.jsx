import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

// Helper to get user from localStorage
const getLocalUser = () => {
  try {
    const userStr = localStorage.getItem("user");
    return userStr ? JSON.parse(userStr) : null;
  } catch (err) {
    console.error("[Header] Failed to parse user from localStorage:", err);
    return null;
  }
};

const styles = {
  appBar: {
    background: "linear-gradient(90deg, #1976d2 60%, #9c27b0 100%)",
    boxShadow: "0 4px 16px 0 rgba(31, 38, 135, 0.18)",
    padding: "0 16px",
    position: "static",
    width: "100%",
    zIndex: 100,
  },
  toolbar: {
    display: "flex",
    alignItems: "center",
    minHeight: 64,
    width: "100%",
    justifyContent: "space-between",
  },
  logoTitle: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    color: "white",
    textDecoration: "none",
    fontWeight: 700,
    letterSpacing: 1,
    fontSize: 28,
    transition: "color 0.2s",
  },
  logoTitleHover: {
    color: "#e1bee7",
  },
  navDesktop: {
    display: "flex",
    gap: 16,
    alignItems: "center",
  },
  navMobile: {
    display: "none",
    alignItems: "center",
  },
  button: {
    background: "none",
    border: "none",
    color: "white",
    fontWeight: 600,
    fontSize: 16,
    cursor: "pointer",
    padding: "8px 16px",
    borderRadius: 6,
    transition: "background 0.2s, color 0.2s",
  },
  buttonHover: {
    color: "#ffeb3b",
    background: "rgba(255,255,255,0.08)",
  },
  buttonContained: {
    background: "#9c27b0",
    color: "white",
    fontWeight: 700,
    border: "none",
    padding: "8px 20px",
    borderRadius: 6,
    cursor: "pointer",
    marginLeft: 8,
    transition: "background 0.2s",
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: "50%",
    background: "#9c27b0",
    color: "white",
    fontWeight: 700,
    fontSize: 18,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    marginLeft: 8,
    userSelect: "none",
  },
  dropdown: {
    position: "absolute",
    top: 60,
    right: 16,
    background: "white",
    borderRadius: 8,
    boxShadow: "0 2px 16px 0 rgba(31, 38, 135, 0.18)",
    minWidth: 220,
    zIndex: 200,
    padding: 0,
    overflow: "hidden",
    animation: "fadeIn 0.15s",
  },
  dropdownItem: {
    padding: "12px 20px",
    fontSize: 15,
    color: "#333",
    background: "none",
    border: "none",
    width: "100%",
    textAlign: "left",
    cursor: "pointer",
    transition: "background 0.15s",
  },
  dropdownItemDanger: {
    color: "#b71c1c",
    fontWeight: 600,
  },
  dropdownDivider: {
    height: 1,
    background: "#eee",
    margin: 0,
    border: "none",
  },
  dropdownUser: {
    padding: "12px 20px",
    background: "#f5f5f5",
    fontSize: 15,
    color: "#555",
    borderBottom: "1px solid #eee",
  },
  hamburger: {
    display: "none",
    background: "none",
    border: "none",
    color: "white",
    fontSize: 28,
    cursor: "pointer",
    marginLeft: 8,
  },
  mobileMenu: {
    position: "absolute",
    top: 60,
    right: 16,
    background: "white",
    borderRadius: 8,
    boxShadow: "0 2px 16px 0 rgba(31, 38, 135, 0.18)",
    minWidth: 180,
    zIndex: 200,
    padding: 0,
    overflow: "hidden",
    animation: "fadeIn 0.15s",
    display: "flex",
    flexDirection: "column",
  },
  "@media (max-width: 900px)": {
    navDesktop: { display: "none" },
    navMobile: { display: "flex" },
    hamburger: { display: "block" },
  },
};

function useResponsive() {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 900);
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 900);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return isMobile;
}

const Header = () => {
  const { logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Use a version counter to force re-render when session changes
  const [sessionUser, setSessionUser] = useState(getLocalUser());
  const [version, setVersion] = useState(0);

  // Dropdown state
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  // Ref to track last user string in localStorage
  const lastUserStr = useRef(localStorage.getItem("user"));

  // Listen for localStorage changes (other tabs or manual updates)
  useEffect(() => {
    const syncUser = () => {
      const userStr = localStorage.getItem("user");
      if (userStr !== lastUserStr.current) {
        lastUserStr.current = userStr;
        setSessionUser(getLocalUser());
        setVersion((v) => v + 1); // force re-render
      }
    };
    window.addEventListener("storage", syncUser);
    return () => window.removeEventListener("storage", syncUser);
  }, []);

  // Also poll for session changes in this tab (in case login/logout happens in this tab)
  useEffect(() => {
    const interval = setInterval(() => {
      const userStr = localStorage.getItem("user");
      if (userStr !== lastUserStr.current) {
        lastUserStr.current = userStr;
        setSessionUser(getLocalUser());
        setVersion((v) => v + 1);
      }
    }, 500);
    return () => clearInterval(interval);
  }, []);

  // Also update when isAuthenticated changes (from context)
  useEffect(() => {
    setSessionUser(getLocalUser());
    setVersion((v) => v + 1);
  }, [isAuthenticated]);

  const isUserAuthenticated =
    typeof isAuthenticated === "function" ? isAuthenticated() : false;
  const roles = sessionUser?.role
    ? Array.isArray(sessionUser.role)
      ? sessionUser.role
      : [sessionUser.role]
    : sessionUser?.roles || [];

  const getUserDisplayName = () =>
    sessionUser?.username || sessionUser?.email?.split("@")[0] || "Account";
  const getUserAvatarLetter = () =>
    (
      sessionUser?.username?.[0] ||
      sessionUser?.email?.[0] ||
      "U"
    ).toUpperCase();

  // Responsive
  const isMobile = useResponsive();

  // Dropdown handlers
  const handleAvatarClick = () => setShowDropdown((d) => !d);
  const handleDropdownClose = () => setShowDropdown(false);

  // Mobile menu handlers
  const handleHamburgerClick = () => setShowMobileMenu((m) => !m);
  const handleMobileMenuClose = () => setShowMobileMenu(false);

  // Logout
  const handleLogout = async () => {
    await logout();
    localStorage.removeItem("user");
    setSessionUser(null);
    setVersion((v) => v + 1);
    setShowDropdown(false);
    setShowMobileMenu(false);
    navigate("/login");
  };

  // Click outside to close dropdowns
  useEffect(() => {
    const handleClick = (e) => {
      if (
        !e.target.closest(".header-avatar-dropdown") &&
        !e.target.closest(".header-avatar") &&
        !e.target.closest(".header-hamburger") &&
        !e.target.closest(".header-mobile-menu")
      ) {
        setShowDropdown(false);
        setShowMobileMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Style helpers for hover
  const [hoveredBtn, setHoveredBtn] = useState(null);

  // Render
  return (
    <header style={styles.appBar}>
      <nav style={styles.toolbar}>
        {/* Logo & Title */}
        <Link
          to="/"
          style={styles.logoTitle}
          onMouseOver={(e) =>
            (e.currentTarget.style.color = styles.logoTitleHover.color)
          }
          onMouseOut={(e) =>
            (e.currentTarget.style.color = styles.logoTitle.color)
          }
        >
          <img src="/logo192.png" alt="Logo" width={32} height={32} />
          Eventify
        </Link>

        {/* Desktop Menu */}
        {!isMobile && (
          <div style={styles.navDesktop}>
            {isUserAuthenticated && sessionUser ? (
              <>
                <Link to="/" style={{...styles.button, ...(hoveredBtn === "home" ?styles.buttonHover:{}),}} >
                  Home
                </Link>
                <Link
                  to="/events"
                  style={{
                    ...styles.button,
                    ...(hoveredBtn === "events" ? styles.buttonHover : {}),
                  }}
                  onMouseOver={() => setHoveredBtn("events")}
                  onMouseOut={() => setHoveredBtn(null)}
                >
                  Events
                </Link>
                {roles.includes("organizer") ? (
                  <Link
                    to="/events/create"
                    style={{
                      ...styles.button,
                      ...(hoveredBtn === "my-events" ? styles.buttonHover : {}),
                    }}
                    onMouseOver={() => setHoveredBtn("my-events")}
                    onMouseOut={() => setHoveredBtn(null)}
                  >
                    My Events
                  </Link>
                ) : (
                  <Link
                    to="/booked-events"
                    style={{
                      ...styles.button,
                      ...(hoveredBtn === "my-events" ? styles.buttonHover : {}),
                    }}
                    onMouseOver={() => setHoveredBtn("my-events")}
                    onMouseOut={() => setHoveredBtn(null)}
                  >
                    My Events
                  </Link>
                )}

                {/* Avatar Dropdown */}
                <div
                  className="header-avatar"
                  style={styles.avatar}
                  onClick={handleAvatarClick}
                  tabIndex={0}
                  title="Account Settings"
                >
                  {getUserAvatarLetter()}
                </div>
                {showDropdown && (
                  <div
                    className="header-avatar-dropdown"
                    style={styles.dropdown}
                  >
                    <div style={styles.dropdownUser}>
                      <div style={{ fontWeight: 600 }}>
                        {getUserDisplayName()}
                      </div>
                      <div style={{ fontSize: 13, color: "#888" }}>
                        {sessionUser?.email}
                      </div>
                      <div style={{ fontSize: 12, color: "#aaa" }}>
                        Role: {roles.join(", ")}
                      </div>
                    </div>
                    <button
                      style={styles.dropdownItem}
                      onClick={() => {
                        handleDropdownClose();
                        navigate("/user/profile");
                      }}
                    >
                      Profile
                    </button>
                    <hr style={styles.dropdownDivider} />
                    <button
                      style={{
                        ...styles.dropdownItem,
                        ...styles.dropdownItemDanger,
                      }}
                      onClick={handleLogout}
                    >
                      Logout
                    </button>
                  </div>
                )}
              </>
            ) : (
              <>
                <Link to="/" style={styles.navDesktop}>
                  Home
                </Link>
                <Link
                  to="/login"
                  style={{
                    ...styles.button,
                    ...(hoveredBtn === "login" ? styles.buttonHover : {}),
                  }}
                  onMouseOver={() => setHoveredBtn("login")}
                  onMouseOut={() => setHoveredBtn(null)}
                >
                  Login
                </Link>
                <Link to="/register" style={styles.buttonContained}>
                  Register
                </Link>
              </>
            )}
          </div>
        )}

        {/* Mobile Hamburger Menu */}
        {isMobile && (
          <>
            <button
              className="header-hamburger"
              style={styles.hamburger}
              onClick={handleHamburgerClick}
              aria-label="Open menu"
            >
              &#9776;
            </button>
            {showMobileMenu && (
              <div className="header-mobile-menu" style={styles.mobileMenu}>
                {isUserAuthenticated && sessionUser ? (
                  <>
                    <Link
                      to="/events"
                      style={styles.dropdownItem}
                      onClick={handleMobileMenuClose}
                    >
                      Events
                    </Link>
                    {roles.includes("organizer") ? (
                      <Link
                        to="/events/create"
                        style={styles.dropdownItem}
                        onClick={handleMobileMenuClose}
                      >
                        My Events
                      </Link>
                    ) : (
                      <Link
                        to="/booked-events"
                        style={styles.dropdownItem}
                        onClick={handleMobileMenuClose}
                      >
                        My Events
                      </Link>
                    )}
                    <Link
                      to="/user/profile"
                      style={styles.dropdownItem}
                      onClick={handleMobileMenuClose}
                    >
                      Profile
                    </Link>
                    <hr style={styles.dropdownDivider} />
                    <button
                      style={{
                        ...styles.dropdownItem,
                        ...styles.dropdownItemDanger,
                      }}
                      onClick={handleLogout}
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      style={styles.dropdownItem}
                      onClick={handleMobileMenuClose}
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      style={styles.dropdownItem}
                      onClick={handleMobileMenuClose}
                    >
                      Register
                    </Link>
                  </>
                )}
              </div>
            )}
          </>
        )}
      </nav>
    </header>
  );
};

export default Header;
