import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <section className="page notfound">
      <h1>Page not found</h1>
      <p>The address may be wrong, or the page has moved.</p>
      <Link to={"/"} className="button">
        Back to home page
      </Link>
    </section>
  );
};

export default NotFound;
