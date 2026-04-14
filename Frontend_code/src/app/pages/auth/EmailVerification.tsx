import { useNavigate } from "react-router";
import { Mail } from "lucide-react";

export default function EmailVerification() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-xl p-8 text-center">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Mail size={32} className="text-blue-600" />
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-4">Check Your Email</h1>
        
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-gray-700">
            We've sent a verification link to:
          </p>
          <p className="font-semibold text-gray-900 mt-1">user@firm.eu</p>
        </div>

        <p className="text-gray-600 mb-8">
          Click the link to activate your account. Expires in 24 hours.
        </p>

        <div className="space-y-3">
          <button className="w-full py-2 px-4 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
            Resend Verification Email
          </button>
          <button className="w-full py-2 px-4 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
            Change Email
          </button>
          <button
            onClick={() => navigate("/")}
            className="w-full py-2 px-4 text-blue-600 hover:underline"
          >
            Back to Login
          </button>
        </div>
      </div>
    </div>
  );
}
