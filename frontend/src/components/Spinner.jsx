import React from "react";
import "../spinner.css"; // Add this CSS file

const Spinner = () => {
  return (
    <div className="spinner-container" role="status" aria-label="Loading">
      <div className="spinner"></div>
    </div>
  );
};

export default Spinner;
