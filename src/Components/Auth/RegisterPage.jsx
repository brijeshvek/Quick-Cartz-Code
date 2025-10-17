import React, { useState } from "react";
import {
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithPopup,
} from "firebase/auth";
import { useNavigate, Link } from "react-router-dom";
import {
  auth,
  googleProvider,
  facebookProvider,
  twitterProvider,
  db,
} from "../../firebaseConfig";
import { doc, setDoc } from "firebase/firestore";

function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

    if (!passwordPattern.test(password)) {
      setError(
        "Password must be at least 8 characters, include at least 1 uppercase, 1 lowercase, and 1 number."
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setError("");

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;

      await updateProfile(user, {
        displayName: fullName,
      });

      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        name: fullName,
        email: user.email,
        provider: "email",
        createdAt: new Date(),
      });

      navigate("/");
    } catch (err) {
      console.error("Registration error:", err);
      setError(err.message);
    }
  };

  const handleSocialLogin = async (providerName) => {
    let provider;
    if (providerName === "google") provider = googleProvider;
    else if (providerName === "facebook") provider = facebookProvider;
    else if (providerName === "twitter") provider = twitterProvider;

    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        name: user.displayName || "Unknown",
        email: user.email || "",
        provider: providerName,
        createdAt: new Date(),
      });

      alert(`Welcome, ${user.displayName || "User"}!`);
      navigate("/");
    } catch (error) {
      console.error("Social login error:", error);
      alert("Login failed: " + error.message);
    }
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center p-4 bg-gray-100">
      <div
        className="w-full max-w-sm bg-white rounded-lg shadow-lg p-6 bg-[url('https://png.pngtree.com/thumb_back/fh260/background/20230613/pngtree-ecommerce-website-with-shopping-cart-with-the-shopping-cart-on-a-image_2975658.jpg')] bg-no-repeat bg-cover bg-center"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-2xl font-semibold text-white text-center mb-4">
          Sign Up
        </h2>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="text-sm font-medium text-white">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter full name"
              className="w-full px-3 py-2 rounded-md bg-white text-black"
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium text-white">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email"
              className="w-full px-3 py-2 rounded-md bg-white text-black"
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium text-white">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full px-3 py-2 rounded-md bg-white text-black"
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium text-white">
              Confirm Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm password"
              className="w-full px-3 py-2 rounded-md bg-white text-black"
              required
            />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button
            type="submit"
            className="w-full bg-stone-600 text-white py-2 rounded-md hover:bg-stone-500"
          >
            Register
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-black">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-stone-900 font-semibold hover:underline"
          >
            Login
          </Link>
        </p>

        <div className="mt-6 space-y-3 ">
          {[
            {
              name: "Google",
              icon: "https://img.icons8.com/?size=30&id=17949&format=png&color=000000",
              provider: "google",
            },
            {
              name: "Facebook",
              icon: "https://img.icons8.com/?size=30&id=118497&format=png&color=000000",
              provider: "facebook",
            },
            {
              name: "Twitter",
              icon: "https://img.icons8.com/?size=30&id=phOKFKYpe00C&format=png&color=000000",
              provider: "twitter",
            },
          ].map(({ name, icon, provider }) => (
            <button
              key={name}
              onClick={() => handleSocialLogin(provider)}
              className="flex items-center justify-center gap-3 w-full bg-blue-300 text-black py-2 my-2 rounded-md hover:bg-blue-400"
            >
              <img src={icon} alt={name} className="w-6 h-6" />
              <span>Continue with {name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
