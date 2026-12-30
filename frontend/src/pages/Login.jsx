/* eslint-disable react/no-unescaped-entities */
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { clearAllUserErrors, login } from "../store/slices/userSlice";
import { toast } from "react-toastify";

const Login = () => {
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { loading, isAuthenticated, error } = useSelector(
    (state) => state.user,
  );

  const dispatch = useDispatch();
  const navigateTo = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("role", role);
    formData.append("email", email);
    formData.append("password", password);

    dispatch(login(formData));
  };

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearAllUserErrors());
    }

    if (isAuthenticated) {
      navigateTo("/");
    }
  }, [dispatch, error, loading, isAuthenticated, navigateTo]);

  return (
    <section className="auth">
      <div className="auth-card">
        <h1>Log in to your account</h1>

        <form className="stack" onSubmit={handleLogin}>
          <fieldset className="role-picker">
            <legend>
              Log in as <span className="required-star">*</span>
            </legend>

            {["Job Seeker", "Employer"].map((value) => (
              <label
                key={value}
                className={role === value ? "is-selected" : ""}
              >
                <input
                  type="radio"
                  name="role"
                  value={value}
                  checked={role === value}
                  onChange={(e) => setRole(e.target.value)}
                  required
                />
                {value}
              </label>
            ))}
          </fieldset>

          <label className="field">
            <span>
              Email <span className="required-star">*</span>
            </span>
            <input
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="field">
            <span>
              Password <span className="required-star">*</span>
            </span>
            <input
              type="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          <button
            type="submit"
            className="button button-block"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="button-loader"></span>
                Logging in...
              </>
            ) : (
              "Log in"
            )}
          </button>
        </form>

        <p className="auth-switch">
          New to Talent Park? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </section>
  );
};

export default Login;
