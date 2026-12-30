import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { clearAllJobErrors, fetchJobs } from "../store/slices/jobSlice";
import Spinner from "../components/Spinner";
import { FaSearch, FaRegCalendar } from "react-icons/fa";
import { FaLocationDot } from "react-icons/fa6";
import { IoMdCash } from "react-icons/io";
import { Link } from "react-router-dom";

const Jobs = () => {
  const [city, setCity] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [niche, setNiche] = useState("");
  const [selectedNiche, setSelectedNiche] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");

  const keywordRef = useRef("");
  keywordRef.current = searchKeyword;

  const { jobs, loading, error } = useSelector((state) => state.jobs);
  const { isAuthenticated } = useSelector((state) => state.user);

  const dispatch = useDispatch();

  const cities = [
    "All",
    "Chennai",
    "Coimbatore",
    "Madurai",
    "Tiruchirappalli",
    "Thanjavur",
    "Salem",
    "Tirunelveli",
    "Erode",
    "Vellore",
    "Thoothukudi",
    "Dindigul",
    "Hosur",
    "Nagercoil",
    "Kanchipuram",
  ];

  const domains = [
    "All",
    "Software Development",
    "Web Development",
    "Cybersecurity",
    "Data Science",
    "Artificial Intelligence",
    "Cloud Computing",
    "DevOps",
    "Mobile App Development",
    "Blockchain",
    "Database Administration",
    "Network Administration",
    "UI/UX Design",
    "Game Development",
    "IoT (Internet of Things)",
    "Big Data",
    "Machine Learning",
    "IT Project Management",
    "IT Support and Helpdesk",
    "Systems Administration",
    "IT Consulting",
  ];

  // Fetch jobs for everyone, including visitors who are not logged in.
  useEffect(() => {
    dispatch(fetchJobs(city, niche, keywordRef.current));
  }, [dispatch, city, niche]);

  // Display API errors.
  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearAllJobErrors());
    }
  }, [dispatch, error]);

  // Search jobs for both authenticated and unauthenticated visitors.
  const handleSearch = () => {
    dispatch(fetchJobs(city, niche, searchKeyword));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const hasFilters = [city, niche].some((value) => value && value !== "All");

  const clearFilters = () => {
    setCity("");
    setSelectedCity("");
    setNiche("");
    setSelectedNiche("");
    setSearchKeyword("");
    dispatch(fetchJobs("", "", ""));
  };

  return (
    <section className="page jobs-page">
      <h1>Find your next job</h1>

      <div className="toolbar">
        <div className="searchbar">
          <FaSearch aria-hidden="true" />

          <input
            type="text"
            aria-label="Search by job title"
            placeholder="Search by job title"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            onKeyDown={handleKeyDown}
          />

          <button type="button" className="button" onClick={handleSearch}>
            Search
          </button>
        </div>

        <div className="filters">
          <label className="field">
            <span>City</span>

            <select
              name="city"
              value={selectedCity || "All"}
              onChange={(e) => {
                setCity(e.target.value === "All" ? "" : e.target.value);
                setSelectedCity(e.target.value);
              }}
            >
              {cities.map((option) => (
                <option key={option} value={option}>
                  {option === "All" ? "All cities" : option}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Domain</span>

            <select
              name="niche"
              value={selectedNiche || "All"}
              onChange={(e) => {
                setNiche(e.target.value === "All" ? "" : e.target.value);
                setSelectedNiche(e.target.value);
              }}
            >
              {domains.map((option) => (
                <option key={option} value={option}>
                  {option === "All" ? "All domains" : option}
                </option>
              ))}
            </select>
          </label>

          {hasFilters && (
            <button
              type="button"
              className="button button-outline"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      <div className="results">
        {loading ? (
          <Spinner />
        ) : jobs && jobs.length > 0 ? (
          <>
            <p className="results-count">
              {jobs.length} {jobs.length === 1 ? "job" : "jobs"} found
            </p>

            {jobs.map((job) => (
              <article className="job-card" key={job._id}>
                <div className="job-card-head">
                  <div>
                    <h2>{job.title}</h2>
                    <p className="company">{job.companyName}</p>
                  </div>

                  <span
                    className={
                      job.hiringMultipleCandidates === "Yes"
                        ? "tag tag-accent"
                        : "tag"
                    }
                  >
                    {job.hiringMultipleCandidates === "Yes"
                      ? "Hiring multiple candidates"
                      : "Hiring"}
                  </span>
                </div>

                <ul className="meta">
                  <li>
                    <FaLocationDot aria-hidden="true" />
                    {job.location}
                  </li>

                  <li>
                    <IoMdCash aria-hidden="true" />
                    Rs. {job.salary}
                  </li>

                  <li>
                    <FaRegCalendar aria-hidden="true" />
                    Posted {job.jobPostedOn?.substring(0, 10) || "Recently"}
                  </li>
                </ul>

                <Link
                  className="button"
                  to={
                    isAuthenticated ? `/post/application/${job._id}` : "/login"
                  }
                >
                  {isAuthenticated ? "Apply now" : "Login to apply"}
                </Link>
              </article>
            ))}
          </>
        ) : (
          <div className="empty">
            <h2>No jobs found</h2>
            <p>Try another title, or choose all cities and all domains.</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default Jobs;
