// SignIn.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CgClose } from "react-icons/cg";
import { useAuth } from '../context/AuthContext';

const SignIn = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleRegister = async () => {
    // Basic validation
    if (name.trim().length < 3) return setError("Please enter your full name");
    if (!email.includes('@') || !email.includes('.')) return setError("Please enter a valid email");
    if (phoneNumber.length !== 10 || !/^\d{10}$/.test(phoneNumber)) {
      return setError("Please enter a valid 10-digit phone number");
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("http://localhost:5000/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phoneNumber }),
      });

      const data = await res.json();

      if (!data.success) {
        setError(data.error || "Registration failed");
        setLoading(false);
        return;
      }

      // Auto-login after successful registration
      login(phoneNumber, name, email);

      setSuccess("Account created successfully! Redirecting...");
      setTimeout(() => {
        navigate("/login");
      }, 1200);

    } catch (err) {
      console.error(err);
      setError("Cannot connect to server. Is backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="bg-slate-950/50 backdrop-blur-md rounded-3xl shadow-2xl shadow-cyan-500/10 border border-slate-800 w-full max-w-4xl overflow-hidden">
        <div className="flex flex-col md:flex-row">
          {/* Left - Testimonial with dark theme */}
          <div className="md:w-1/2 bg-gradient-to-br from-cyan-600 to-blue-700 p-8 text-white hidden md:flex flex-col justify-center">
            <h1 className="text-3xl font-bold mb-4">Plan smarter. Travel better.</h1>
            <p className="text-cyan-100 mb-6">Create your perfect trip with AI assistance.</p>
          </div>

          {/* Right - Form */}
          <div className="md:w-1/2 p-8">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold text-white">Create Account</h2>
              <Link to="/">
                <CgClose className="text-xl text-slate-400 hover:text-red-500 transition-colors" />
              </Link>
            </div>

            {error && (
              <div className="bg-red-500/10 border-l-4 border-red-500 p-4 mb-6 rounded-r-lg">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            {success && (
              <div className="bg-green-500/10 border-l-4 border-green-500 p-4 mb-6 rounded-r-lg">
                <p className="text-green-400 text-sm font-medium">{success}</p>
              </div>
            )}

            <div className="space-y-6">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Full Name</label>
                <input
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-3 border-b-2 border-slate-700 bg-transparent text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Email</label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-3 border-b-2 border-slate-700 bg-transparent text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Phone Number (will be your login ID)</label>
                <div className="flex border-b-2 border-slate-700 focus-within:border-cyan-500 transition-colors">
                  <span className="text-slate-400 pt-3 pr-2">+91</span>
                  <input
                    type="tel"
                    placeholder="9876543210"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, "").slice(0,10))}
                    className="w-full p-3 outline-none bg-transparent text-white placeholder-slate-500"
                  />
                </div>
              </div>

              <button
                onClick={handleRegister}
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold rounded-xl disabled:opacity-50 transition-all duration-300 shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50"
              >
                {loading ? "Creating..." : "Create Account & Login"}
              </button>

              <p className="text-center text-sm text-slate-400">
                Already have an account?{" "}
                <Link to="/login" className="text-cyan-400 hover:text-cyan-300 transition-colors">
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignIn;