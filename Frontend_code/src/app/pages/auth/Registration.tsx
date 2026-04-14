import { useState } from "react";
import { useNavigate } from "react-router";
import { Eye, EyeOff, Check, X } from "lucide-react";
import { register } from "../../../api/auth";

export default function Registration() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [firmName, setFirmName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [country, setCountry] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedPlan, setSelectedPlan] = useState("Professional");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getPasswordStrength = () => {
    if (password.length === 0) return { strength: 0, label: "" };
    if (password.length < 8) return { strength: 25, label: "Weak" };
    if (password.length < 12) return { strength: 50, label: "Fair" };
    if (!/[A-Z]/.test(password) || !/[0-9]/.test(password)) return { strength: 60, label: "Good" };
    return { strength: 100, label: "Strong" };
  };

  const { strength, label } = getPasswordStrength();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setSubmitting(true);
      await register({
        full_name: fullName,
        email,
        password,
        confirm_password: confirmPassword,
        firm_name: firmName,
        job_title: jobTitle || null,
        country: country || null,
        phone: phone || null,
        plan: selectedPlan,
      });

      navigate("/verify-email");
    } catch (err: any) {
      setError(err?.message ?? "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-white rounded-lg shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create Your Account</h1>
          <p className="text-gray-600 mt-2">Start your ESRA subscription</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="border border-red-200 bg-red-50 text-red-700 rounded-md px-4 py-3">
              {error}
            </div>
          )}
          {/* Your Details */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Your Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                {password && (
                  <div className="mt-2">
                    <div className="w-full h-1 bg-gray-200 rounded">
                      <div
                        className={`h-1 rounded transition-all ${
                          strength < 50 ? "bg-red-500" : strength < 75 ? "bg-yellow-500" : "bg-green-500"
                        }`}
                        style={{ width: `${strength}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-600 mt-1">{label}</p>
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Confirm Password *
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                  >
                    {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Your Organisation */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Your Organisation (Tenant)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Firm / Company Name *
                </label>
                <input
                  type="text"
                  required
                  value={firmName}
                  onChange={(e) => setFirmName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Job Title *
                </label>
                <input
                  type="text"
                  required
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Country *
                </label>
                <select
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select country</option>
                  <option value="Germany">Germany</option>
                  <option value="France">France</option>
                  <option value="Spain">Spain</option>
                  <option value="Netherlands">Netherlands</option>
                  <option value="Italy">Italy</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Subscription Plan */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Subscription Plan</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { name: "Starter", price: "€199/mo", workspaces: "5 workspaces, 3 users" },
                { name: "Professional", price: "€499/mo", workspaces: "20 workspaces, 10 users" },
                { name: "Enterprise", price: "€1,299/mo", workspaces: "50 workspaces, 30 users" },
                { name: "Custom", price: "Contact sales", workspaces: "Unlimited" },
              ].map((plan) => (
                <label
                  key={plan.name}
                  className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                    selectedPlan === plan.name
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="plan"
                    value={plan.name}
                    checked={selectedPlan === plan.name}
                    onChange={(e) => setSelectedPlan(e.target.value)}
                    className="sr-only"
                  />
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold">{plan.name}</span>
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        selectedPlan === plan.name ? "border-blue-500 bg-blue-500" : "border-gray-300"
                      }`}
                    >
                      {selectedPlan === plan.name && <Check size={14} className="text-white" />}
                    </div>
                  </div>
                  <p className="text-sm font-medium text-gray-900">{plan.price}</p>
                  <p className="text-xs text-gray-600 mt-1">{plan.workspaces}</p>
                </label>
              ))}
            </div>
          </div>

          {/* Terms */}
          <div className="space-y-2">
            <label className="flex items-start">
              <input type="checkbox" required className="mt-1 mr-2" />
              <span className="text-sm text-gray-700">
                I accept the <a href="#" className="text-blue-600 hover:underline">Terms & Conditions</a> *
              </span>
            </label>
            <label className="flex items-start">
              <input type="checkbox" required className="mt-1 mr-2" />
              <span className="text-sm text-gray-700">
                I accept the <a href="#" className="text-blue-600 hover:underline">Privacy Policy (GDPR)</a> *
              </span>
            </label>
          </div>

          {/* Submit */}
          <div className="flex flex-col items-center gap-4 pt-4">
            <button
              type="submit"
              disabled={submitting}
              className="w-full md:w-auto px-8 py-3 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 transition-colors"
            >
              {submitting ? "Creating Account..." : "Create Account & Start Free Trial"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="text-blue-600 hover:underline text-sm"
            >
              Already have an account? Log in
            </button>
            <p className="text-xs text-gray-500">
              14-day free trial on all plans. No credit card required.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}