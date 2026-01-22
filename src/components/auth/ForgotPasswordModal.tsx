import { useState } from "react";
import { Mail, MessageCircle, X, AlertCircle, Loader2 } from "lucide-react";
import { apiClient } from "../../api/client";

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMethod?: "email" | "whatsapp";
}

interface ForgotPasswordData {
  recipient_type?: "email_password" | "whatsapp_password";
  recipient?: string;
}

export default function ForgotPasswordModal({
  isOpen,
  onClose,
  defaultMethod = "email",
}: ForgotPasswordModalProps) {
  const [method, setMethod] = useState<"email" | "whatsapp">(defaultMethod);
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isAnimating, setIsAnimating] = useState(false);

  if (!isOpen) return null;

  const handleMethodChange = (newMethod: "email" | "whatsapp") => {
    if (newMethod === method || isAnimating) return;

    setIsAnimating(true);
    setTimeout(() => {
      setMethod(newMethod);
      setIsAnimating(false);
      setError("");
      setSuccess("");
    }, 300);
  };

  const formatPhoneNumber = (value: string): string => {
    const numbers = value.replace(/\D/g, "");

    if (numbers.startsWith("0")) {
      return "62" + numbers.substring(1);
    }

    if (numbers.startsWith("62")) {
      return numbers;
    }

    if (value.startsWith("+62")) {
      return numbers;
    }

    return "62" + numbers;
  };

  const handleWhatsAppChange = (value: string) => {
    const formatted = formatPhoneNumber(value);
    setWhatsapp(formatted);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (method === "email" && !email.trim()) {
      setError("Please enter your email address");
      return;
    }

    if (method === "whatsapp" && !whatsapp.trim()) {
      setError("Please enter your WhatsApp number");
      return;
    }

    setIsLoading(true);
    setError("");
    setSuccess("");

    try {
      const payload: ForgotPasswordData = {
        recipient_type:
          method === "email" ? "email_password" : "whatsapp_password",
        recipient:
          method === "email" ? email.trim() : formatPhoneNumber(whatsapp),
      };

      // if (method === "email") {
      //   payload.email = email.trim();
      // } else {
      //   payload.phone = formatPhoneNumber(whatsapp);
      // }

      await apiClient("/auths/forgot_password", "POST", payload);

      if (method === "email") {
        setSuccess(`Password reset instructions have been sent to ${email}`);
        setEmail("");
      } else {
        setSuccess(
          `Password reset instructions have been sent to +${formatPhoneNumber(
            whatsapp,
          )}`,
        );
        setWhatsapp("");
      }

      // Auto close setelah 3 detik jika sukses
      setTimeout(() => {
        onClose();
      }, 3000);
    } catch (err: any) {
      const errorMessage =
        err.response?.meta?.message ||
        err.message ||
        "Failed to send reset instructions. Please try again.";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setEmail("");
    setWhatsapp("");
    setError("");
    setSuccess("");
    setMethod(defaultMethod);
    onClose();
  };

  const displayWhatsApp = whatsapp ? `+${whatsapp}` : "";

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <div
        className="bg-gray-800/90 backdrop-blur-xl border border-gray-700/50 rounded-2xl shadow-2xl w-full max-w-md transform transition-all duration-300 animate-in slide-in-from-bottom-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700/50">
          <div>
            <h2 className="text-xl font-bold text-gray-100">Reset Password</h2>
            <p className="text-gray-400 text-sm mt-1">
              Receive reset instructions via email or WhatsApp
            </p>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-700/50 rounded-lg transition-colors text-gray-400 hover:text-gray-200 bg-transparent"
            disabled={isLoading}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {/* Method Toggle */}
          <div className="relative mb-8">
            <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gray-700/50"></div>
            <div
              className={`absolute bottom-0 h-[3px] transition-all duration-300 ease-out ${
                method === "email"
                  ? "w-1/2 left-0 bg-gradient-to-r from-blue-500 to-blue-400"
                  : "w-1/2 left-1/2 bg-gradient-to-r from-green-500 to-green-400"
              }`}
            />

            <div className="flex rounded-lg p-1">
              <button
                type="button"
                onClick={() => handleMethodChange("email")}
                disabled={isLoading || isAnimating}
                className={`relative flex-1 flex items-center justify-center space-x-2 py-3 rounded-md transition-all duration-200 bg-transparent ${
                  method === "email"
                    ? "bg-gradient-to-r from-blue-600/20 to-blue-500/20 text-blue-300"
                    : "text-gray-400 hover:text-gray-300 hover:bg-gray-700/50"
                }`}
              >
                <Mail
                  className={`w-5 h-5 transition-colors ${
                    method === "email" ? "text-blue-400" : "text-gray-400"
                  }`}
                />
                <span className="font-medium">Email</span>
              </button>

              <button
                type="button"
                onClick={() => handleMethodChange("whatsapp")}
                disabled={isLoading || isAnimating}
                className={`relative flex-1 flex items-center justify-center space-x-2 py-3 rounded-md transition-all duration-200 bg-transparent ${
                  method === "whatsapp"
                    ? "bg-gradient-to-r from-green-600/20 to-green-500/20 text-green-300"
                    : "text-gray-400 hover:text-gray-300 hover:bg-gray-700/50"
                }`}
              >
                <MessageCircle
                  className={`w-5 h-5 transition-colors ${
                    method === "whatsapp" ? "text-green-400" : "text-gray-400"
                  }`}
                />
                <span className="font-medium">WhatsApp</span>
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Dynamic Input Field */}
            <div className="relative min-h-[70px]">
              {/* Email Field */}
              <div
                className={`transition-all duration-300 ease-out ${
                  method === "email"
                    ? "opacity-100 visible translate-y-0"
                    : "opacity-0 invisible absolute -translate-y-4"
                }`}
                style={{
                  position: method === "email" ? "relative" : "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                }}
              >
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="email"
                      placeholder="you@example.com"
                      className="w-full pl-11 pr-4 py-3 bg-gray-700/50 border border-gray-600 text-gray-100 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder-gray-400 disabled:opacity-50"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={isLoading}
                      required={method === "email"}
                    />
                  </div>
                </div>
              </div>

              {/* WhatsApp Field */}
              <div
                className={`transition-all duration-300 ease-out ${
                  method === "whatsapp"
                    ? "opacity-100 visible translate-y-0"
                    : "opacity-0 invisible absolute translate-y-4"
                }`}
                style={{
                  position: method === "whatsapp" ? "relative" : "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                }}
              >
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    WhatsApp Number
                  </label>
                  <div className="relative">
                    <MessageCircle className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="tel"
                      placeholder="+62 812 3456 7890"
                      className="w-full pl-11 pr-4 py-3 bg-gray-700/50 border border-gray-600 text-gray-100 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all placeholder-gray-400 disabled:opacity-50"
                      value={displayWhatsApp}
                      onChange={(e) => handleWhatsAppChange(e.target.value)}
                      disabled={isLoading}
                      required={method === "whatsapp"}
                    />
                  </div>
                  <p className="text-gray-400 text-xs mt-1">
                    Format: 6281234567890 or +6281234567890
                  </p>
                </div>
              </div>
            </div>

            {/* Status Messages */}
            {error && (
              <div className="bg-red-900/30 border border-red-700/50 text-red-200 px-4 py-3 rounded-lg animate-in fade-in">
                <p className="text-sm flex items-start">
                  <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0 mt-0.5" />
                  {error}
                </p>
              </div>
            )}

            {success && (
              <div className="bg-green-900/30 border border-green-700/50 text-green-200 px-4 py-3 rounded-lg animate-in fade-in">
                <p className="text-sm">{success}</p>
                <p className="text-xs text-green-300/70 mt-1">
                  This window will close automatically...
                </p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={
                isLoading ||
                (method === "email" ? !email.trim() : !whatsapp.trim())
              }
              className={`w-full flex items-center justify-center space-x-2 px-6 py-3 text-white rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed ${
                method === "email"
                  ? "bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600"
                  : "bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600"
              }`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Sending instructions...</span>
                </>
              ) : (
                <>
                  {method === "email" ? (
                    <Mail className="w-5 h-5" />
                  ) : (
                    <MessageCircle className="w-5 h-5" />
                  )}
                  <span className="font-medium">
                    Send via {method === "email" ? "Email" : "WhatsApp"}
                  </span>
                </>
              )}
            </button>
          </form>

          {/* Information Box */}
          <div className="mt-6 p-4 bg-gray-700/30 rounded-lg border border-gray-600/50">
            <p className="text-gray-300 text-sm flex items-start">
              <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0 mt-0.5 text-blue-400" />
              You'll receive a secure link to reset your password. The link will
              expire in 1 hour for security reasons.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
