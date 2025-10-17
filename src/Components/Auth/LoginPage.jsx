import React, { useState } from "react";
import {
  auth,
  googleProvider,
  facebookProvider,
  twitterProvider,
} from "../../firebaseConfig";
import { signInWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import { Link, useNavigate } from "react-router-dom";

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;
      alert(`Welcome, ${user.displayName || "User"}!`);
      navigate("/");
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSocialLogin = async (provider) => {
    try {
      const userCredential = await signInWithPopup(auth, provider);
      const user = userCredential.user;
      alert(`Welcome, ${user.displayName || "User"}!`);
      navigate("/");
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center p-4 bg-gray-100">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6 relative overflow-hidden bg-[url('https://img.freepik.com/free-photo/arrangement-black-friday-shopping-carts-with-copy-space_23-2148667047.jpg')] bg-no-repeat bg-center backdrop-blur-sm bg-cover">
        {/* Foreground content */}
        <div className="relative z-10">
          <h2 className="text-2xl font-semibold text-center text-white mb-4">
            Login
          </h2>

          <form className="space-y-4">
            <input
              type="email"
              placeholder="Email"
              className="w-full px-4 py-2 my-2 rounded border text-white bg-transparent placeholder-white"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              type="password"
              placeholder="Password"
              className="w-full px-4 py-2 my-2 rounded border text-white bg-transparent placeholder-white"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="w-full py-2 my-2 bg-stone-600 text-white rounded hover:bg-stone-400"
              onClick={handleLogin}
            >
              Login
            </button>
          </form>

          {/* Social Logins */}
          <div className="flex flex-col gap-3 mt-5">
            <button
              className="flex items-center justify-center gap-2 w-full py-2 bg-white text-black rounded shadow"
              onClick={() => handleSocialLogin(googleProvider)}
              type="button"
            >
              <img
                src="https://img.icons8.com/?size=30&id=17949&format=png&color=000000"
                alt="Google"
                className="w-5 h-5"
              />
              <span>Sign in with Google</span>
            </button>

            <button
              className="flex items-center justify-center gap-2 w-full py-2 bg-blue-700 text-white rounded"
              onClick={() => handleSocialLogin(facebookProvider)}
              type="button"
            >
              <img
                src="https://img.icons8.com/?size=30&id=118497&format=png&color=000000"
                alt="Facebook"
                className="w-5 h-5"
              />
              <span>Sign in with Facebook</span>
            </button>

            <button
              className="flex items-center justify-center gap-2 w-full py-2 bg-sky-500 text-white rounded"
              onClick={() => handleSocialLogin(twitterProvider)}
              type="button"
            >
              <img
                src="https://img.icons8.com/?size=30&id=phOKFKYpe00C&format=png&color=000000"
                alt="Twitter"
                className="w-5 h-5"
              />
              <span>Sign in with Twitter</span>
            </button>
          </div>

          {/* Sign Up Redirect */}
          <div className="text-center mt-4 text-sm text-white">
            Don't have an account?{" "}
            <Link to="/signup" className="text-blue-300 hover:underline">
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
