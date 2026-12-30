import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "react-toastify";
import {
  clearAllJobErrors,
  deleteJob,
  getMyJobs,
  resetJobSlice,
} from "../store/slices/jobSlice";
import Spinner from "../components/Spinner";
import { IoMdCash } from "react-icons/io";
import { FaToolbox } from "react-icons/fa";
import { FaLocationDot } from "react-icons/fa6";

import ConfirmButton from "./ConfirmButton";

const MyJobs = () => {
  const { loading, error, myJobs, message } = useSelector(
    (state) => state.jobs
  );
  const dispatch = useDispatch();

  // ✅ Handle errors and messages separately to avoid unnecessary re-renders
  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearAllJobErrors());
    }
    if (message) {
      toast.success(message);
      dispatch(resetJobSlice());
      dispatch(getMyJobs());
    }
  }, [dispatch, error, message]);

  useEffect(() => {
    dispatch(getMyJobs());
  }, [dispatch]);

  const handleDeleteJob = (id) => {
    if (!id) {
      console.error("Invalid Job ID:", id);
      return;
    }
    dispatch(deleteJob(id));
  };

  return (
    <>
      {loading ? (
        <Spinner />
      ) : myJobs && myJobs.length === 0 ? (
        <div className="empty">
          <h2>You have not posted any jobs</h2>
          <p>Choose Post new job to add your first one.</p>
        </div>
      ) : (
        <div className="list">
          <h2>My jobs</h2>
          {myJobs.map((element) => (
            <article className="job-card" key={element._id}>
              <div className="job-card-head">
                <div>
                  <h3>{element.title}</h3>
                  <p className="company">{element.companyName}</p>
                </div>
                <span className="tag">{element.jobType}</span>
              </div>
              <ul className="meta">
                <li><FaLocationDot aria-hidden="true" />{element.location}</li>
                <li><IoMdCash aria-hidden="true" />Rs. {element.salary}</li>
                <li><FaToolbox aria-hidden="true" />{element.jobNiche}</li>
              </ul>
              <details>
                <summary>Full description</summary>
                <h4>Introduction</h4>
                <p>{element.introduction}</p>
                <h4>Qualifications</h4>
                <p>{element.qualifications}</p>
                <h4>Responsibilities</h4>
                <p>{element.responsibilities}</p>
                {element.offers && (
                  <>
                    <h4>What we offer</h4>
                    <p>{element.offers}</p>
                  </>
                )}
              </details>
              <div className="actions">
                <ConfirmButton
                  label="Delete job"
                  title="Delete this job?"
                  message="This cannot be undone."
                  onConfirm={() => handleDeleteJob(element._id)}
                />
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
};

export default MyJobs;
