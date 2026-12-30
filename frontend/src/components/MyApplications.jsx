import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  clearAllApplicationErrors,
  resetApplicationSlice,
  deleteApplication,
  fetchJobSeekerApplications,
} from "../store/slices/applicationSlice";
import Spinner from "../components/Spinner";

import ConfirmButton from "./ConfirmButton";

const MyApplications = () => {
  const { user, isAuthenticated } = useSelector((state) => state.user);
  const { loading, error, applications, message } = useSelector(
    (state) => state.applications
  );
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchJobSeekerApplications());
  }, []);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearAllApplicationErrors());
    }
    if (message) {
      toast.success(message);
      dispatch(resetApplicationSlice());
      dispatch(fetchJobSeekerApplications());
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
          <h2>You have not applied for any job</h2>
          <p>Open the Jobs page to find one.</p>
        </div>
      ) : (
        <div className="list">
          <h2>My applications</h2>
          {applications.map((element) => (
            <article className="job-card" key={element._id}>
              <div className="job-card-head">
                <div>
                    <h3>{element.jobInfo.jobTitle}</h3>
                    <p className="company">Applied as {element.jobSeekerInfo.name}</p>
                  </div>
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

export default MyApplications;
