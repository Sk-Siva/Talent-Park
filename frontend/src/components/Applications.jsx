/* eslint-disable react/no-unescaped-entities */
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  clearAllApplicationErrors,
  deleteApplication,
  fetchEmployerApplications,
  resetApplicationSlice,
} from "../store/slices/applicationSlice";
import Spinner from "./Spinner";
import { Link } from "react-router-dom";

import ConfirmButton from "./ConfirmButton";

const Applications = () => {
  const { applications, loading, error, message } = useSelector(
    (state) => state.applications
  );

  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchEmployerApplications());
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearAllApplicationErrors());
    }
    if (message) {
      toast.success(message);
      dispatch(resetApplicationSlice());
      dispatch(fetchEmployerApplications());
    }
  }, [dispatch, error, message]);

  const handleDeleteApplication = (id) => {
    dispatch(deleteApplication(id));
  };

  return (
    <>
      {loading ? (
        <Spinner />
      ) : applications && applications.length <= 0 ? (
        <div className="empty">
          <h2>No applications yet</h2>
          <p>Applications from job seekers will appear here.</p>
        </div>
      ) : (
        <div className="list">
          <h2>Applications for your jobs</h2>
          {applications.map((element) => (
            <article className="job-card" key={element._id}>
              <div className="job-card-head">
                <div>
                    <h3>{element.jobSeekerInfo.name}</h3>
                    <p className="company">Applied for {element.jobInfo.jobTitle}</p>
                  </div>
                  <span className="score">
                    Resume score
                    <strong>{element.resumeScore !== undefined ? `${element.resumeScore}/100` : "Pending"}</strong>
                  </span>
              </div>
              <dl className="details">
                <div><dt>Email</dt><dd>{element.jobSeekerInfo.email}</dd></div>
                <div><dt>Phone</dt><dd>{element.jobSeekerInfo.phone}</dd></div>
                <div className="span-2"><dt>Address</dt><dd>{element.jobSeekerInfo.address}</dd></div>
              </dl>
              <details>
                <summary>Cover letter</summary>
                <p>{element.jobSeekerInfo.coverLetter}</p>
              </details>
              <div className="actions">
                <ConfirmButton
                  label="Delete application"
                  title="Delete this application?"
                  message="This cannot be undone."
                  onConfirm={() => handleDeleteApplication(element._id)}
                />
                <Link
                  to={element.jobSeekerInfo && element.jobSeekerInfo.resume.url}
                  className="button"
                  target="_blank"
                >
                  View resume
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
};

export default Applications;
