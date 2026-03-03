// Login.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CgClose } from "react-icons/cg";
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [step, setStep] = useState(1); // 1 = phone input, 2 = OTP input
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [verificationId, setVerificationId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSendOtp = async () => {
    if (phoneNumber.length !== 10 || !/^\d{10}$/.test(phoneNumber)) {
      return setError("Please enter a valid 10-digit phone number");
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      // Send OTP via backend
      const res = await fetch("http://localhost:3001/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber }),
      });

      const data = await res.json();

      if (data.success) {
        setVerificationId(data.verificationId);
        setStep(2);
        setSuccess(`OTP sent to +91-${phoneNumber}`);
      } else {
        setError(data.error || "Failed to send OTP. Try again.");
      }
    } catch (err) {
      console.error(err);
      setError("Server connection failed. Is backend running?");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.length !== 6 || !/^\d{6}$/.test(otp)) {
      return setError("Please enter a valid 6-digit OTP");
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("http://localhost:5000/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ verificationId, code: otp, phoneNumber }),
      });

      const data = await res.json();

      if (data.success) {
        // Login via context with user data from backend
        login(phoneNumber, data.user.name, data.user.email);

        setSuccess("Login successful! Redirecting...");
        setTimeout(() => navigate("/dashboard"), 1000);
      } else {
        setError(data.error || "Invalid OTP. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setError("Verification failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = () => {
    setOtp("");
    setError("");
    setSuccess("");
    setStep(1);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="bg-slate-950/50 backdrop-blur-md rounded-3xl shadow-2xl shadow-cyan-500/10 border border-slate-800 w-full max-w-md overflow-hidden">
        <div className="p-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-white">
              {step === 1 ? "Login with Phone" : "Enter OTP"}
            </h2>
            <Link to="/">
              <CgClose className="text-xl text-slate-400 hover:text-red-500 transition-colors" />
            </Link>
          </div>

          {error && (
            <div className="bg-red-500/10 border-l-4 border-red-500 p-4 mb-6 rounded-r">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {success && (
            <div className="bg-green-500/10 border-l-4 border-green-500 p-4 mb-6 rounded-r">
              <p className="text-green-400 text-sm font-medium">{success}</p>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">
                  Phone Number
                </label>
                <div className="flex border-b-2 border-slate-700 focus-within:border-cyan-500 transition-colors">
                  <span className="text-slate-400 pt-3 pr-2">+91</span>
                  <input
                    type="tel"
                    placeholder="9876543210"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    className="w-full p-3 outline-none bg-transparent text-white placeholder-slate-500"
                  />
                </div>
              </div>

              <button
                onClick={handleSendOtp}
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold rounded-xl disabled:opacity-50 transition-all duration-300 shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50"
              >
                {loading ? "Sending..." : "Get OTP"}
              </button>

              <p className="text-center text-sm text-slate-400">
                Don't have an account?{" "}
                <Link to="/signIn" className="text-cyan-400 hover:text-cyan-300 transition-colors">
                  Sign up
                </Link>
              </p>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <p className="text-sm text-slate-300">
                Enter the 6-digit code sent to <strong className="text-cyan-400">+91 {phoneNumber}</strong>
              </p>

              <input
                type="text"
                placeholder="••••••"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className="w-full p-4 text-center text-3xl tracking-widest border-2 border-slate-700 bg-slate-900/50 text-white rounded-lg focus:border-cyan-500 focus:outline-none transition-colors"
                maxLength={6}
              />

              <button
                onClick={handleVerifyOtp}
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white font-bold rounded-xl disabled:opacity-50 transition-all duration-300 shadow-lg shadow-green-500/30 hover:shadow-green-500/50"
              >
                {loading ? "Verifying..." : "Verify & Login"}
              </button>

              <div className="text-center space-y-2">
                <button
                  onClick={handleResendOtp}
                  className="text-cyan-400 hover:text-cyan-300 transition-colors text-sm"
                >
                  Resend OTP
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
