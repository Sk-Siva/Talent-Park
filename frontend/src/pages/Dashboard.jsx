import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { logout, clearAllUserErrors } from "../store/slices/userSlice";
import { FiUser, FiEdit3, FiLock, FiPlusCircle, FiBriefcase, FiInbox, FiFileText, FiLogOut, FiChevronDown } from "react-icons/fi";
import Spinner from "../components/Spinner";
import MyProfile from "../components/MyProfile";
import UpdateProfile from "../components/UpdateProfile";
import UpdatePassword from "../components/UpdatePassword";
import MyJobs from "../components/MyJobs";
import JobPost from "../components/JobPost";
import Applications from "../components/Applications";
import MyApplications from "../components/MyApplications";

const Dashboard = () => {
  const [show, setShow] = useState(false);
  const [componentName, setComponentName] = useState("My Profile");

  const { loading, isAuthenticated, authChecked, error, user } = useSelector(
    (state) => state.user
  );

  const dispatch = useDispatch();
  const navigateTo = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    toast.success("Logged out successfully.");
  };

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearAllUserErrors());
    }
    if (authChecked && !isAuthenticated) {
      navigateTo("/");
    }
  }, [dispatch, error, loading, isAuthenticated, authChecked, navigateTo]);

  if (!authChecked) return <Spinner />;

  const sections = [
    { name: "My Profile", label: "My profile", icon: <FiUser /> },
    { name: "Update Profile", label: "Update profile", icon: <FiEdit3 /> },
    { name: "Update Password", label: "Update password", icon: <FiLock /> },
    ...(user && user.role === "Employer"
      ? [
          { name: "Job Post", label: "Post new job", icon: <FiPlusCircle /> },
          { name: "My Jobs", label: "My jobs", icon: <FiBriefcase /> },
          { name: "Applications", label: "Applications", icon: <FiInbox /> },
        ]
      : []),
    ...(user && user.role === "Job Seeker"
      ? [{ name: "My Applications", label: "My applications", icon: <FiFileText /> }]
      : []),
  ];
  const current = sections.find((item) => item.name === componentName) || sections[0];

  return (
    <section className="page account">
      <header className="account-header">
        <h1>Welcome, {user && user.name}</h1>
        <p>Manage your account from here.</p>
      </header>
      <div className="account-layout">
        <nav className="sidebar" aria-label="Manage account">
          <button type="button" className="sidebar-toggle" aria-expanded={show} onClick={() => setShow(!show)}>
            <span>{current.icon}{current.label}</span>
            <FiChevronDown className="chevron" />
          </button>
          <ul className={show ? "sidebar-links is-open" : "sidebar-links"}>
            {sections.map((item) => (
              <li key={item.name}>
                <button
                  type="button"
                  className={item.name === componentName ? "is-active" : ""}
                  aria-current={item.name === componentName ? "page" : undefined}
                  onClick={() => { setComponentName(item.name); setShow(false); }}
                >
                  {item.icon}{item.label}
                </button>
              </li>
            ))}
            <li className="logout">
              <button type="button" onClick={handleLogout}><FiLogOut />Log out</button>
            </li>
          </ul>
        </nav>

        <div className="banner">
          {/* Render the selected component */}
          {(() => {
            switch (componentName) {
              case "My Profile":
                return <MyProfile />;
              case "Update Profile":
                return <UpdateProfile />;
              case "Update Password":
                return <UpdatePassword />;
              case "Job Post":
                return <JobPost />;
              case "My Jobs":
                return <MyJobs />;
              case "Applications":
                return <Applications />;
              case "My Applications":
                return <MyApplications />;
              default:
                return <MyProfile />; // ✅ Fixed: Ensures a component always renders
            }
          })()}
        </div>
      </div>
    </section>
  );
};

export default Dashboard;
