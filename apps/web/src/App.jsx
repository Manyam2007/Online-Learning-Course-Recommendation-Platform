
import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  Bell,
  Settings,
  Search,
  LogOut,
  Menu,
  X,
  ArrowUpRight,
  Clock,
  Star,
  Play,
  CheckCircle2,
  Circle,
  TrendingUp,
  Users,
  Award,
  BookMarked,
  Plus,
  Trash2,
  UserCircle,
  Sparkles,
  BarChart3,
  ChevronRight,
  Target,
  RefreshCw,
} from "lucide-react";

import Login from "./Login";
import "./App.css";

const API = "http://localhost:3001";

const readStorage = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const getArray = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.value)) return data.value;
  if (Array.isArray(data?.courses)) return data.courses;
  if (Array.isArray(data?.enrollments)) return data.enrollments;
  return [];
};

const initialNotifications = [
  {
    id: 1,
    title: "Welcome to LearnHub!",
    description: "Your learning journey starts here. Explore courses and build new skills.",
    time: "Just now",
    read: false,
  },
];

const lessonTitles = [
  "Introduction and fundamentals",
  "Understanding the core concepts",
  "Practical examples and demonstrations",
  "Hands-on project",
  "Final assessment and review",
];

export default function App() {
  // Authentication
  const [authUser, setAuthUser] = useState(() =>
    readStorage("learnhub_user_session", null)
  );

  // Dashboard state
  const [studentName, setStudentName] = useState(authUser?.name || "Student");
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [tab, setTab] = useState("Overview");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [message, setMessage] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Course modal and progress
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [courseProgress, setCourseProgress] = useState(() =>
    readStorage("learnhub_progress", {})
  );

  // Notifications
  const [notifications, setNotifications] = useState(() =>
    readStorage("learnhub_notifications", initialNotifications)
  );

  const [showNotifications, setShowNotifications] = useState(false);

  // Persist local data
  useEffect(() => {
    localStorage.setItem("learnhub_progress", JSON.stringify(courseProgress));
  }, [courseProgress]);

  useEffect(() => {
    localStorage.setItem("learnhub_notifications", JSON.stringify(notifications));
  }, [notifications]);

  // Load courses
  const loadCourses = async () => {
    setLoading(true);
    setApiError("");

    try {
      const response = await fetch(`${API}/courses`);

      if (!response.ok) {
        throw new Error("Unable to load courses from the server.");
      }

      const data = await response.json();
      setCourses(getArray(data));
    } catch (error) {
      setApiError("Could not connect to the backend. Please check that your API is running on port 3001.");
      console.error("Course loading error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Load enrollments
  const loadEnrollments = async (name = studentName) => {
    if (!name || name === "Student") {
      setEnrollments([]);
      return;
    }

    try {
      const response = await fetch(
        `${API}/enrollments/${encodeURIComponent(name)}`
      );

      if (!response.ok) {
        setEnrollments([]);
        return;
      }

      const data = await response.json();
      setEnrollments(getArray(data));
    } catch (error) {
      console.error("Enrollment loading error:", error);
    }
  };

  useEffect(() => {
    if (authUser) {
      setStudentName(authUser.name || "Student");
      loadCourses();
      loadEnrollments(authUser.name || "Student");
    }
  }, [authUser]);

  // Login handler
  const handleLogin = (user) => {
    localStorage.setItem("learnhub_user_session", JSON.stringify(user));
    setAuthUser(user);
    setStudentName(user.name);
    setTab("Overview");
  };

  // Logout handler
  const handleLogout = () => {
    localStorage.removeItem("learnhub_user_session");
    setAuthUser(null);
    setStudentName("Student");
    setEnrollments([]);
    setTab("Overview");
    setSelectedCourse(null);
  };

  // Add notification
  const addNotification = (title, description) => {
    setNotifications((previous) => [
      {
        id: Date.now(),
        title,
        description,
        time: "Just now",
        read: false,
      },
      ...previous,
    ]);
  };

  const unreadCount = notifications.filter((item) => !item.read).length;

  const markAllRead = () => {
    setNotifications((previous) =>
      previous.map((item) => ({ ...item, read: true }))
    );
  };

  const deleteNotification = (id) => {
    setNotifications((previous) =>
      previous.filter((item) => item.id !== id)
    );
  };

  // Course enrollment
  const enrollCourse = async (course) => {
    if (!course?.id) {
      setMessage("This course does not have a valid course ID.");
      return;
    }

    try {
      const response = await fetch(`${API}/enrollments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          studentName,
          courseId: course.id,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || data.error || "Enrollment failed.");
      }

      setMessage("Successfully enrolled in " + course.title + "!");
      addNotification(
        "Course enrollment successful",
        `You enrolled in ${course.title}. Start learning today!`
      );

      await loadEnrollments();
    } catch (error) {
      setMessage(error.message || "Could not complete enrollment.");
    }
  };

  // Check enrollment
  const isEnrolled = (courseId) => {
    return enrollments.some(
      (item) =>
        String(item.courseId ?? item.course?.id ?? item.course_id) ===
        String(courseId)
    );
  };

  // Lesson progress
  const getProgress = (courseId) => {
    const completed = courseProgress[courseId] || [];
    return Math.round((completed.length / lessonTitles.length) * 100);
  };

  const toggleLesson = (courseId, lessonIndex) => {
    setCourseProgress((previous) => {
      const current = previous[courseId] || [];
      const updated = current.includes(lessonIndex)
        ? current.filter((item) => item !== lessonIndex)
        : [...current, lessonIndex];

      return {
        ...previous,
        [courseId]: updated,
      };
    });
  };

  // Course categories
  const categories = useMemo(() => {
    const values = courses
      .map((course) => course.category)
      .filter(Boolean);

    return ["All", ...new Set(values)];
  }, [courses]);

  // Filter courses
  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const matchesSearch =
        `${course.title || ""} ${course.description || ""} ${course.category || ""}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || course.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [courses, search, category]);

  const enrolledCourses = courses.filter((course) =>
    isEnrolled(course.id)
  );

  const totalCompletedLessons = Object.values(courseProgress).reduce(
    (total, lessons) => total + lessons.length,
    0
  );

  const completedCourses = enrolledCourses.filter(
    (course) => getProgress(course.id) === 100
  ).length;

  const averageProgress =
    enrolledCourses.length > 0
      ? Math.round(
          enrolledCourses.reduce(
            (total, course) => total + getProgress(course.id),
            0
          ) / enrolledCourses.length
        )
      : 0;

  // Recommended courses
  const recommendedCourses = courses.slice(0, 3);

  // Navigation
  const navigation = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Course Library", icon: BookOpen },
    { name: "My Learning", icon: GraduationCap },
    { name: "Admin Dashboard", icon: BarChart3 },
    { name: "Notifications", icon: Bell },
  ];

  const changeTab = (name) => {
    setTab(name);
    setSidebarOpen(false);
    setMessage("");

    if (name === "My Learning") {
      loadEnrollments();
    }
  };

  // Not logged in: show 3D login screen
  if (!authUser) {
    return <Login onLogin={handleLogin} />;
  }

  // Course card
  const CourseCard = ({ course }) => {
    const enrolled = isEnrolled(course.id);
    const progress = getProgress(course.id);

    return (
      <article className="course-card">
        <div className="course-card-top">
          <div className="course-category">
            {course.category || "General"}
          </div>
          <div className="course-rating">
            <Star size={14} fill="currentColor" />
            {course.rating || "4.8"}
          </div>
        </div>

        <div className="course-card-icon">
          <BookOpen size={29} />
        </div>

        <h3>{course.title || "Untitled Course"}</h3>
        <p>
          {course.description ||
            "Explore this course and develop valuable new skills."}
        </p>

        <div className="course-meta">
          <span><Clock size={14} /> Self-paced</span>
          <span>{course.level || "All levels"}</span>
        </div>

        {enrolled && (
          <div className="course-progress">
            <div className="progress-label">
              <span>Your progress</span>
              <strong>{progress}%</strong>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <div className="course-card-actions">
          <button
            className="course-details-btn"
            onClick={() => setSelectedCourse(course)}
          >
            {enrolled ? "Continue learning" : "View course"}
            <ArrowUpRight size={16} />
          </button>

          {!enrolled && (
            <button
              className="course-enroll-btn"
              onClick={() => enrollCourse(course)}
            >
              Enroll
            </button>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="app-shell">

      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-logo">
            <GraduationCap size={25} />
          </div>
          <div className="brand-name">
            Learn<span>Hub</span>
          </div>
          <button
            className="sidebar-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`side-link ${tab === item.name ? "active" : ""}`}
                onClick={() => changeTab(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>

                {item.name === "Notifications" && unreadCount > 0 && (
                  <span className="notification-count">
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-profile">
            <div className="profile-avatar">
              {(studentName || "S").charAt(0).toUpperCase()}
            </div>
            <div className="profile-info">
              <strong>{studentName}</strong>
              <span>Student account</span>
            </div>
          </div>

          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN AREA */}
      <main className="main-content">

        {/* TOPBAR */}
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={22} />
            </button>

            <div>
              <div className="breadcrumb">LEARNHUB / {tab.toUpperCase()}</div>
              <h2>{tab}</h2>
            </div>
          </div>

          <div className="topbar-actions">
            <button
              className="icon-action"
              title="Refresh courses"
              onClick={() => {
                loadCourses();
                loadEnrollments();
              }}
            >
              <RefreshCw size={18} />
            </button>

            <button
              className="icon-action notification-button"
              onClick={() => setShowNotifications(!showNotifications)}
              title="Notifications"
            >
              <Bell size={19} />
              {unreadCount > 0 && (
                <span className="notification-dot" />
              )}
            </button>

            <div className="topbar-user">
              <div className="profile-avatar">
                {(studentName || "S").charAt(0).toUpperCase()}
              </div>
              <span>{studentName}</span>
            </div>
          </div>

          {showNotifications && (
            <div className="notification-popover">
              <div className="popover-header">
                <strong>Notifications</strong>
                <button onClick={markAllRead}>Mark all read</button>
              </div>

              {notifications.slice(0, 4).length === 0 ? (
                <p className="empty-text">No notifications yet.</p>
              ) : (
                notifications.slice(0, 4).map((item) => (
                  <div className="popover-notification" key={item.id}>
                    <div className="notification-indicator" />
                    <div>
                      <strong>{item.title}</strong>
                      <p>{item.description}</p>
                      <small>{item.time}</small>
                    </div>
                  </div>
                ))
              )}

              <button
                className="view-all-notifications"
                onClick={() => {
                  setShowNotifications(false);
                  changeTab("Notifications");
                }}
              >
                View all notifications
                <ChevronRight size={15} />
              </button>
            </div>
          )}
        </header>

        <div className="page-content">

          {/* STATUS MESSAGE */}
          {message && (
            <div className="status-message">
              <span>{message}</span>
              <button onClick={() => setMessage("")}>
                <X size={16} />
              </button>
            </div>
          )}

          {apiError && (
            <div className="api-error">
              {apiError}
              <button onClick={loadCourses}>Retry</button>
            </div>
          )}

          {/* OVERVIEW */}
          {tab === "Overview" && (
            <>
              <section className="welcome-banner">
                <div className="welcome-content">
                  <div className="welcome-tag">
                    <Sparkles size={14} />
                    YOUR LEARNING SPACE
                  </div>

                  <h1>
                    Welcome back, {studentName.split(" ")[0]}!
                  </h1>

                  <p>
                    Every expert was once a beginner. Keep learning,
                    keep growing, and make today count.
                  </p>

                  <button
                    className="welcome-button"
                    onClick={() => changeTab("Course Library")}
                  >
                    Explore courses
                    <ArrowUpRight size={17} />
                  </button>
                </div>

                <div className="welcome-decoration">
                  <div className="welcome-circle circle-one" />
                  <div className="welcome-circle circle-two" />
                  <GraduationCap size={105} />
                </div>
              </section>

              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon"><BookOpen size={21} /></div>
                  <div className="stat-info">
                    <span>Enrolled courses</span>
                    <strong>{enrolledCourses.length}</strong>
                    <small>Your active courses</small>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon"><Target size={21} /></div>
                  <div className="stat-info">
                    <span>Average progress</span>
                    <strong>{averageProgress}%</strong>
                    <small>Across your courses</small>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon"><CheckCircle2 size={21} /></div>
                  <div className="stat-info">
                    <span>Completed courses</span>
                    <strong>{completedCourses}</strong>
                    <small>Courses finished</small>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon"><Award size={21} /></div>
                  <div className="stat-info">
                    <span>Lessons completed</span>
                    <strong>{totalCompletedLessons}</strong>
                    <small>Keep up the momentum</small>
                  </div>
                </div>
              </section>

              <section className="section-block">
                <div className="section-heading">
                  <div>
                    <span className="section-eyebrow">HANDPICKED FOR YOU</span>
                    <h2>Recommended courses</h2>
                    <p>Discover courses to take your skills further.</p>
                  </div>

                  <button
                    className="text-link"
                    onClick={() => changeTab("Course Library")}
                  >
                    View all <ArrowUpRight size={16} />
                  </button>
                </div>

                {loading ? (
                  <div className="loading-state">Loading courses...</div>
                ) : recommendedCourses.length === 0 ? (
                  <div className="empty-state">
                    <BookOpen size={35} />
                    <h3>No courses available</h3>
                    <p>Add courses through your backend API to see them here.</p>
                  </div>
                ) : (
                  <div className="course-grid">
                    {recommendedCourses.map((course) => (
                      <CourseCard key={course.id} course={course} />
                    ))}
                  </div>
                )}
              </section>

              <section className="section-block">
                <div className="section-heading">
                  <div>
                    <span className="section-eyebrow">YOUR ACTIVITY</span>
                    <h2>Learning progress</h2>
                    <p>Track your progress and keep moving forward.</p>
                  </div>

                  <button
                    className="text-link"
                    onClick={() => changeTab("My Learning")}
                  >
                    My learning <ArrowUpRight size={16} />
                  </button>
                </div>

                {enrolledCourses.length === 0 ? (
                  <div className="empty-state">
                    <GraduationCap size={35} />
                    <h3>Your learning journey starts here</h3>
                    <p>Enroll in a course to start tracking your progress.</p>
                    <button
                      className="primary-btn"
                      onClick={() => changeTab("Course Library")}
                    >
                      Browse courses
                    </button>
                  </div>
                ) : (
                  <div className="learning-list">
                    {enrolledCourses.slice(0, 4).map((course) => (
                      <div className="learning-row" key={course.id}>
                        <div className="learning-icon">
                          <BookMarked size={22} />
                        </div>

                        <div className="learning-details">
                          <strong>{course.title}</strong>
                          <span>{course.category || "General"}</span>
                          <div className="progress-track">
                            <div
                              className="progress-fill"
                              style={{ width: `${getProgress(course.id)}%` }}
                            />
                          </div>
                        </div>

                        <strong className="learning-percent">
                          {getProgress(course.id)}%
                        </strong>

                        <button
                          className="small-icon-btn"
                          onClick={() => setSelectedCourse(course)}
                        >
                          <ArrowUpRight size={17} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {/* COURSE LIBRARY */}
          {tab === "Course Library" && (
            <section className="section-block">
              <div className="section-heading">
                <div>
                  <span className="section-eyebrow">EXPLORE AND GROW</span>
                  <h2>Course library</h2>
                  <p>Find the right course for your next skill.</p>
                </div>
              </div>

              <div className="course-toolbar">
                <div className="search-box">
                  <Search size={18} />
                  <input
                    type="text"
                    placeholder="Search courses, topics or skills..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="category-select"
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>

              {loading ? (
                <div className="loading-state">Loading courses...</div>
              ) : filteredCourses.length === 0 ? (
                <div className="empty-state">
                  <Search size={35} />
                  <h3>No matching courses</h3>
                  <p>Try a different search term or category.</p>
                </div>
              ) : (
                <div className="course-grid">
                  {filteredCourses.map((course) => (
                    <CourseCard key={course.id} course={course} />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* MY LEARNING */}
          {tab === "My Learning" && (
            <section className="section-block">
              <div className="section-heading">
                <div>
                  <span className="section-eyebrow">YOUR PERSONAL WORKSPACE</span>
                  <h2>My learning</h2>
                  <p>Continue your courses and monitor your progress.</p>
                </div>
              </div>

              <div className="learning-summary">
                <div>
                  <BookOpen size={23} />
                  <span>Enrolled</span>
                  <strong>{enrolledCourses.length}</strong>
                </div>
                <div>
                  <TrendingUp size={23} />
                  <span>Average progress</span>
                  <strong>{averageProgress}%</strong>
                </div>
                <div>
                  <Award size={23} />
                  <span>Completed</span>
                  <strong>{completedCourses}</strong>
                </div>
              </div>

              {enrolledCourses.length === 0 ? (
                <div className="empty-state">
                  <GraduationCap size={40} />
                  <h3>No enrolled courses yet</h3>
                  <p>Browse the course library and enroll in your first course.</p>
                  <button
                    className="primary-btn"
                    onClick={() => changeTab("Course Library")}
                  >
                    Explore courses
                  </button>
                </div>
              ) : (
                <div className="course-grid">
                  {enrolledCourses.map((course) => (
                    <CourseCard key={course.id} course={course} />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* ADMIN DASHBOARD */}
          {tab === "Admin Dashboard" && (
            <section className="section-block">
              <div className="section-heading">
                <div>
                  <span className="section-eyebrow">PLATFORM OVERVIEW</span>
                  <h2>Admin dashboard</h2>
                  <p>Monitor course activity and learning statistics.</p>
                </div>
                <button className="secondary-btn" onClick={() => {
                  loadCourses();
                  loadEnrollments();
                }}>
                  <RefreshCw size={16} /> Refresh data
                </button>
              </div>

              <div className="admin-stats-grid">
                <div className="admin-stat-card">
                  <div className="stat-icon"><BookOpen size={22} /></div>
                  <span>Total courses</span>
                  <strong>{courses.length}</strong>
                  <small>Available in the library</small>
                </div>

                <div className="admin-stat-card">
                  <div className="stat-icon"><Users size={22} /></div>
                  <span>Current user enrollments</span>
                  <strong>{enrollments.length}</strong>
                  <small>For this logged-in account</small>
                </div>

                <div className="admin-stat-card">
                  <div className="stat-icon"><Award size={22} /></div>
                  <span>Completed courses</span>
                  <strong>{completedCourses}</strong>
                  <small>Based on lesson progress</small>
                </div>

                <div className="admin-stat-card">
                  <div className="stat-icon"><TrendingUp size={22} /></div>
                  <span>Average progress</span>
                  <strong>{averageProgress}%</strong>
                  <small>Current user learning progress</small>
                </div>
              </div>

              <div className="admin-panel">
                <div className="admin-panel-heading">
                  <div>
                    <h3>Course management overview</h3>
                    <p>Courses currently returned by the API.</p>
                  </div>
                  <span className="admin-live-label">LIVE API DATA</span>
                </div>

                {courses.length === 0 ? (
                  <div className="empty-text">No course records found.</div>
                ) : (
                  <div className="admin-course-list">
                    {courses.map((course) => (
                      <div className="admin-course-row" key={course.id}>
                        <div className="admin-course-icon">
                          <BookOpen size={19} />
                        </div>
                        <div className="admin-course-info">
                          <strong>{course.title}</strong>
                          <span>{course.category || "General"} · {course.level || "All levels"}</span>
                        </div>
                        <span className="admin-course-status">
                          {isEnrolled(course.id) ? "Enrolled" : "Available"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="admin-panel">
                <div className="admin-panel-heading">
                  <div>
                    <h3>Learning activity</h3>
                    <p>Progress saved in this browser.</p>
                  </div>
                </div>

                <div className="admin-progress-overview">
                  <div>
                    <span>Lessons completed</span>
                    <strong>{totalCompletedLessons}</strong>
                  </div>
                  <div>
                    <span>Courses in progress</span>
                    <strong>
                      {enrolledCourses.filter((c) => getProgress(c.id) > 0 && getProgress(c.id) < 100).length}
                    </strong>
                  </div>
                  <div>
                    <span>Completion rate</span>
                    <strong>{averageProgress}%</strong>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* NOTIFICATIONS */}
          {tab === "Notifications" && (
            <section className="section-block">
              <div className="section-heading">
                <div>
                  <span className="section-eyebrow">STAY UPDATED</span>
                  <h2>Notification center</h2>
                  <p>All your learning updates in one place.</p>
                </div>

                <button className="secondary-btn" onClick={markAllRead}>
                  <CheckCircle2 size={16} />
                  Mark all as read
                </button>
              </div>

              {notifications.length === 0 ? (
                <div className="empty-state">
                  <Bell size={38} />
                  <h3>You're all caught up!</h3>
                  <p>New learning updates will appear here.</p>
                </div>
              ) : (
                <div className="notifications-list">
                  {notifications.map((item) => (
                    <div
                      className={`notification-card ${item.read ? "read" : "unread"}`}
                      key={item.id}
                    >
                      <div className="notification-icon">
                        <Bell size={20} />
                      </div>

                      <div className="notification-content">
                        <strong>{item.title}</strong>
                        <p>{item.description}</p>
                        <small>{item.time}</small>
                      </div>

                      {!item.read && (
                        <span className="unread-label">NEW</span>
                      )}

                      <button
                        className="small-icon-btn"
                        title="Delete notification"
                        onClick={() => deleteNotification(item.id)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          <footer className="app-footer">
            <span>© 2026 LearnHub</span>
            <span>Learn something extraordinary.</span>
          </footer>
        </div>
      </main>

      {/* COURSE DETAILS / LESSON MODAL */}
      {selectedCourse && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedCourse(null)}
        >
          <div
            className="course-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setSelectedCourse(null)}
            >
              <X size={21} />
            </button>

            <div className="modal-course-icon">
              <GraduationCap size={31} />
            </div>

            <span className="section-eyebrow">
              {selectedCourse.category || "LEARNING COURSE"}
            </span>

            <h2>{selectedCourse.title}</h2>

            <p className="modal-description">
              {selectedCourse.description ||
                "Build your knowledge with this course and complete the lessons at your own pace."}
            </p>

            <div className="modal-progress">
              <div className="progress-label">
                <span>Your learning progress</span>
                <strong>{getProgress(selectedCourse.id)}%</strong>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${getProgress(selectedCourse.id)}%` }}
                />
              </div>
            </div>

            {!isEnrolled(selectedCourse.id) ? (
              <button
                className="primary-btn modal-enroll"
                onClick={() => enrollCourse(selectedCourse)}
              >
                <Plus size={18} /> Enroll in this course
              </button>
            ) : (
              <>
                <div className="lesson-heading">
                  <h3>Course lessons</h3>
                  <span>
                    {(courseProgress[selectedCourse.id] || []).length}/
                    {lessonTitles.length} completed
                  </span>
                </div>

                <div className="lesson-list">
                  {lessonTitles.map((lesson, index) => {
                    const completed = (
                      courseProgress[selectedCourse.id] || []
                    ).includes(index);

                    return (
                      <button
                        key={index}
                        className={`lesson-item ${completed ? "lesson-completed" : ""}`}
                        onClick={() => toggleLesson(selectedCourse.id, index)}
                      >
                        {completed ? (
                          <CheckCircle2 size={20} />
                        ) : (
                          <Circle size={20} />
                        )}

                        <span>
                          <strong>Lesson {index + 1}</strong>
                          <small>{lesson}</small>
                        </span>

                        {completed && <span className="completed-label">DONE</span>}
                      </button>
                    );
                  })}
                </div>

                <p className="lesson-note">
                  Select a lesson to mark it complete or incomplete.
                  Your progress is saved in this browser.
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
