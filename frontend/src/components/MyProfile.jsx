import React from "react";
import { useSelector } from "react-redux";

const MyProfile = () => {
  const { user } = useSelector((state) => state.user);
  const joined =
    user && user.createdAt
      ? new Date(user.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
      : "";

  return (
    <div className="panel">
      <h2>My profile</h2>
      <dl className="details">
        <div><dt>Full name</dt><dd>{user && user.name}</dd></div>
        <div><dt>Email address</dt><dd>{user && user.email}</dd></div>
        <div><dt>Phone number</dt><dd>{user && user.phone}</dd></div>
        <div><dt>Address</dt><dd>{user && user.address}</dd></div>
        <div><dt>Role</dt><dd>{user && user.role}</dd></div>
        <div><dt>Joined on</dt><dd>{joined}</dd></div>
        {user && user.role === "Job Seeker" && (
          <div className="span-2">
            <dt>Preferred job domains</dt>
            <dd className="tags">
              {[user.niches?.firstNiche, user.niches?.secondNiche, user.niches?.thirdNiche]
                .filter(Boolean)
                .map((item, index) => <span className="tag" key={index}>{item}</span>)}
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
};

export default MyProfile;
