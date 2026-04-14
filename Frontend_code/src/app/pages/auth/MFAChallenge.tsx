import { useState } from "react";
import { useNavigate } from "react-router";
import { Shield } from "lucide-react";

export default function MFAChallenge() {
  const navigate = useNavigate();
  const [method, setMethod] = useState<"app" | "sms" | "email">("app");
  const [code, setCode] = useState(["", "", "", "", "", ""]);

  const handleCodeChange = (index: number, value: string) => {
    if (value.length > 1) value = value[0];
    if (!/^\d*$/.test(value)) return;

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`code-${index + 1}`);
      nextInput?.focus();
    }

    // Auto-submit when complete
    if (index === 5 && value && newCode.every(c => c !== "")) {
      setTimeout(() => navigate("/dashboard"), 500);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-xl p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield size={32} className="text-blue-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Two-Factor Authentication</h1>
        </div>

        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setMethod("app")}
            className={`flex-1 py-2 px-3 text-sm rounded-md transition-colors ${
              method === "app"
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Authenticator App
          </button>
          <button
            onClick={() => setMethod("sms")}
            className={`flex-1 py-2 px-3 text-sm rounded-md transition-colors ${
              method === "sms"
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            SMS Code
          </button>
          <button
            onClick={() => setMethod("email")}
            className={`flex-1 py-2 px-3 text-sm rounded-md transition-colors ${
              method === "email"
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Email Code
          </button>
        </div>

        <div className="mb-6">
          <p className="text-sm text-gray-600 text-center mb-4">
            Enter the 6-digit code from your {method === "app" ? "authenticator app" : method === "sms" ? "SMS" : "email"}
          </p>
          <div className="flex gap-2 justify-center">
            {code.map((digit, index) => (
              <input
                key={index}
                id={`code-${index}`}
                type="text"
                maxLength={1}
                value={digit}
                onChange={(e) => handleCodeChange(index, e.target.value)}
                className="w-12 h-14 text-center text-xl font-semibold border-2 border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
              />
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => navigate("/dashboard")}
            className="w-full py-3 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 transition-colors"
          >
            Verify
          </button>
          <button className="w-full py-2 text-blue-600 hover:underline text-sm">
            Use backup code
          </button>
          <button
            onClick={() => navigate("/")}
            className="w-full py-2 text-gray-600 hover:underline text-sm"
          >
            Cancel → back to login
          </button>
        </div>
      </div>
    </div>
  );
}
