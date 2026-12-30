import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
  clearAllUpdateProfileErrors,
  updateProfile,
} from "../store/slices/updateProfileSlice";
import { toast } from "react-toastify";
import { getUser } from "../store/slices/userSlice";

const UpdateProfile = () => {
  const { user } = useSelector((state) => state.user);
  const { loading, error, isUpdated } = useSelector(
    (state) => state.updateProfile
  );

  const dispatch = useDispatch();
  const navigateTo = useNavigate();

  const [name, setName] = useState(user && user.name);
  const [email, setEmail] = useState(user && user.email);
  const [phone, setPhone] = useState(user && user.phone);
  const [address, setAddress] = useState(user && user.address);
  const [coverLetter, setCoverLetter] = useState(user && user.coverLetter);
  const [firstNiche, setFirstNiche] = useState(user && user.niches?.firstNiche);
  const [secondNiche, setSecondNiche] = useState(
    user && user.niches?.secondNiche
  );
  const [thirdNiche, setThirdNiche] = useState(user && user.niches?.thirdNiche);
  const [resume, setResume] = useState(null);
  const [resumePreview, setResumePreview] = useState(user && user.resume?.url);

  const handleUpdateProfile = () => {
    const formData = new FormData();
    formData.append("name", name);
    formData.append("email", email);
    formData.append("phone", phone);
    formData.append("address", address);
    if (user && user.role === "Job Seeker") {
      formData.append("firstNiche", firstNiche);
      formData.append("secondNiche", secondNiche);
      formData.append("thirdNiche", thirdNiche);
      formData.append("coverLetter", coverLetter);
    }
    if (resume) {
      formData.append("resume", resume);
    }
    dispatch(updateProfile(formData));
  };

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearAllUpdateProfileErrors());
    }
    if (isUpdated) {
      toast.success("Profile Updated.");
      dispatch(getUser());
      dispatch(clearAllUpdateProfileErrors());
    }
  }, [dispatch, loading, error, isUpdated, user]);

  const resumeHandler = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      setResumePreview(reader.result);
      setResume(file);
    };
  };

  const nichesArray = [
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

  return (
    <div className="panel stack">
      <h2>Update profile</h2>
      <div className="grid-2">
        <label className="field">
          <span>Full name</span>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="field">
          <span>Email address</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="field">
          <span>Phone number</span>
          <input type="number" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </label>
        <label className="field">
          <span>Address</span>
          <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} />
        </label>
      </div>

      {user && user.role === "Job Seeker" && (
        <>
          <div className="form-section">
            <h3>Preferred job domains</h3>
            <div className="grid-3">
            <label className="field">
              <span>Domain 1</span>
              <select value={firstNiche} onChange={(e) => setFirstNiche(e.target.value)}>
                {nichesArray.map((element, index) => (
                  <option value={element} key={index}>{element}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Domain 2</span>
              <select value={secondNiche} onChange={(e) => setSecondNiche(e.target.value)}>
                {nichesArray.map((element, index) => (
                  <option value={element} key={index}>{element}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Domain 3</span>
              <select value={thirdNiche} onChange={(e) => setThirdNiche(e.target.value)}>
                {nichesArray.map((element, index) => (
                  <option value={element} key={index}>{element}</option>
                ))}
              </select>
            </label>
            </div>
          </div>
          <div className="form-section">
            <h3>Application documents</h3>
            <label className="field">
              <span>Cover letter</span>
              <textarea value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} rows={6} />
            </label>
            <label className="field">
              <span>Upload a new resume</span>
              <input type="file" onChange={resumeHandler} />
            </label>
            {user && user.resume && (
              <Link to={user.resume && user.resume.url} target="_blank" className="button button-outline self-start">
                View current resume
              </Link>
            )}
          </div>
        </>
      )}
      <div className="actions">
        <button className="button" onClick={handleUpdateProfile} disabled={loading}>Save changes</button>
      </div>
    </div>
  );
};

export default UpdateProfile;
