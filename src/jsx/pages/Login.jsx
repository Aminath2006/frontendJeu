import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { IMAGES } from "../content/theme";
import { useAuth } from "../../context/AuthContext";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { login, loading, error } = useAuth();
  const navigate = useNavigate();

  const submitHandler = async (e) => {
    e.preventDefault();
    
    const success = await login(email, password);
    console.log(success);
    
    if (success) {
       console.log("Je vais rediriger vers /");
      navigate("/dashboard");
    }
  };

  return (
    <div className="fix-wrapper">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-5 col-md-6">
            <div className="card mb-0 h-auto">
              <div className="card-body">
                <div className="text-center mb-3">
                  <Link to={"/"}>
                    <img className="logo-auth" src={IMAGES.logofull} alt="logo" />
                  </Link>
                </div>
                <h4 className="text-center mb-3">Sign in your account</h4>
                
                {error && (
                  <div className="alert alert-danger" role="alert">
                    {error}
                  </div>
                )}
                
                <form onSubmit={submitHandler}>
                  <div className="form-group mb-4">
                    <label className="form-label">Email</label>
                    <input
                      type="email"
                      className="form-control"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  
                  <div className="form-group mb-3 mb-sm-4">
                    <label className="form-label">Password</label>
                    <div className="position-relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        className="form-control"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                      <span
                        className={`show-pass eye ${showPassword ? "active" : ""}`}
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        <i className="fa fa-eye-slash" />
                        <i className="fa fa-eye" />
                      </span>
                    </div>
                  </div>
                  
                  <div className="form-row d-flex flex-wrap justify-content-between align-items-baseline mb-2">
                    <div className="form-group mb-sm-4 mb-1">
                      <div className="form-check custom-checkbox ms-1">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          id="basic_checkbox_1"
                        />
                        <label className="form-check-label" htmlFor="basic_checkbox_1">
                          Remember my preference
                        </label>
                      </div>
                    </div>
                    <div className="form-group">
                      <Link to="/page-forgot-password">Forgot Password?</Link>
                    </div>
                  </div>
                  
                  <div className="text-center">
                    <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                      {loading ? "Loading..." : "Sign In"}
                    </button>
                  </div>
                </form>
                
                <div className="new-account mt-3">
                  <p>
                    Don't have an account?{" "}
                    <Link className="text-primary" to="/page-register">
                      Sign up
                    </Link>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;