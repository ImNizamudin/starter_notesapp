import { useState } from "react";
import { useAuthStore } from "../store/auth";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, MessageCircle } from "lucide-react";
import ForgotPasswordModal from "../components/auth/ForgotPasswordModal";

export default function Login() {
  const navigate = useNavigate();
  const [loginType, setLoginType] = useState<"email" | "whatsapp">("email");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const {
    login,
    loginWithGoogle,
    loading,
    error,
    oauthLoading,
    oauthError,
    clearOAuthError,
  } = useAuthStore();

  const handleTypeChange = (type: "email" | "whatsapp") => {
    if (type === loginType || isAnimating) return;

    setIsAnimating(true);
    setTimeout(() => {
      setLoginType(type);
      setIsAnimating(false);
    }, 300);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    let recipient = "";

    if (loginType === "email") {
      recipient = email;
    } else {
      recipient = whatsapp.replace(/^\+/, "").trim();
    }

    if (!recipient) {
      alert(
        `Please enter your ${loginType === "email" ? "email address" : "WhatsApp number"}`,
      );
      return;
    }

    if (!password) {
      alert("Please enter your password");
      return;
    }

    try {
      await login(
        loginType === "email" ? "email_password" : "whatsapp_password",
        recipient,
        password,
      );
      navigate("/");
    } catch (err: any) {
      console.log(err);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      clearOAuthError();
      await loginWithGoogle();
      navigate("/");
    } catch (e: any) {
      console.error("Google OAuth login error:", e);
    }
  };

  const formatPhoneNumber = (value: string) => {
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

  const displayWhatsApp = whatsapp ? `+${whatsapp}` : "";
  const isSubmitDisabled =
    loading || !password || (loginType === "email" ? !email : !whatsapp);

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
        <div className="absolute inset-0 opacity-10 -z-10">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `radial-gradient(circle at 25px 25px, rgba(255,255,255,0.1) 2px, transparent 0)`,
              backgroundSize: "50px 50px",
            }}
          ></div>
        </div>

        <div className="relative w-full max-w-md">
          <div className="bg-gray-800/80 backdrop-blur-xl border border-gray-700/50 rounded-2xl shadow-2xl p-8">
            <div className="text-center mb-6">
              <div
                className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 shadow-lg transition-all duration-300 ${
                  loginType === "email"
                    ? "bg-gradient-to-r from-blue-600 to-blue-500"
                    : "bg-gradient-to-r from-green-600 to-green-500"
                }`}
              >
                {loginType === "email" ? (
                  <Mail className="w-8 h-8 text-white" />
                ) : (
                  <MessageCircle className="w-8 h-8 text-white" />
                )}
              </div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-100 to-gray-300 bg-clip-text text-transparent mb-2">
                Welcome Back
              </h1>
              <p className="text-gray-400 text-sm">
                Sign in to access your account
              </p>
            </div>

            <div className="relative mb-6">
              <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gray-700/50"></div>
              <div
                className={`absolute bottom-0 h-[3px] transition-all duration-300 ease-out ${
                  loginType === "email"
                    ? "w-1/2 left-0 bg-gradient-to-r from-blue-500 to-blue-400"
                    : "w-1/2 left-1/2 bg-gradient-to-r from-green-500 to-green-400"
                }`}
              />

              <div className="flex">
                <button
                  type="button"
                  onClick={() => handleTypeChange("email")}
                  className="relative flex-1 flex items-center justify-center space-x-2 py-3 transition-colors duration-200 bg-transparent border-none cursor-pointer"
                >
                  <Mail
                    className={`w-5 h-5 transition-all duration-300 ${
                      loginType === "email"
                        ? "text-blue-400"
                        : "text-gray-400 hover:text-gray-300"
                    }`}
                  />
                  <span
                    className={`font-medium transition-all duration-300 ${
                      loginType === "email"
                        ? "text-blue-300"
                        : "text-gray-400 hover:text-gray-300"
                    }`}
                  >
                    Email
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleTypeChange("whatsapp")}
                  className="relative flex-1 flex items-center justify-center space-x-2 py-3 transition-colors duration-200 bg-transparent border-none cursor-pointer"
                >
                  <MessageCircle
                    className={`w-5 h-5 transition-all duration-300 ${
                      loginType === "whatsapp"
                        ? "text-green-400"
                        : "text-gray-400 hover:text-gray-300"
                    }`}
                  />
                  <span
                    className={`font-medium transition-all duration-300 ${
                      loginType === "whatsapp"
                        ? "text-green-300"
                        : "text-gray-400 hover:text-gray-300"
                    }`}
                  >
                    WhatsApp
                  </span>
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative min-h-[80px]">
                <div
                  className={`transition-all duration-300 ease-out ${
                    loginType === "email"
                      ? "opacity-100 visible translate-x-0"
                      : "opacity-0 invisible absolute -translate-x-full"
                  }`}
                  style={{
                    position: loginType === "email" ? "relative" : "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                  }}
                >
                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-gray-300">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="email"
                        placeholder="Enter your email address"
                        className="w-full pl-11 pr-4 py-3 bg-gray-700/50 border border-gray-600 text-gray-100 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder-gray-400"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required={loginType === "email"}
                      />
                    </div>
                  </div>
                </div>

                <div
                  className={`transition-all duration-300 ease-out ${
                    loginType === "whatsapp"
                      ? "opacity-100 visible translate-x-0"
                      : "opacity-0 invisible absolute translate-x-full"
                  }`}
                  style={{
                    position:
                      loginType === "whatsapp" ? "relative" : "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                  }}
                >
                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-gray-300">
                      WhatsApp Number
                    </label>
                    <div className="relative">
                      <MessageCircle className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="tel"
                        placeholder="Enter your WhatsApp number"
                        className="w-full pl-11 pr-4 py-3 bg-gray-700/50 border border-gray-600 text-gray-100 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all placeholder-gray-400"
                        value={displayWhatsApp}
                        onChange={(e) => handleWhatsAppChange(e.target.value)}
                        required={loginType === "whatsapp"}
                      />
                    </div>
                    <p className="text-gray-400 text-xs mt-1">
                      Format: 6281234567890 atau +6281234567890
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-sm font-medium text-gray-300">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    className="w-full pl-11 pr-11 py-3 bg-gray-700/50 border border-gray-600 text-gray-100 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder-gray-400"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-300 transition-colors bg-transparent border-none"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="text-right pt-1">
                <button
                  type="button"
                  onClick={() => setShowForgotPassword(true)}
                  className="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors bg-transparent border-none outline-none"
                >
                  Forgot your password?
                </button>
              </div>

              {error && (
                <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg">
                  <p className="text-sm">{error}</p>
                </div>
              )}

              {oauthError && (
                <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg">
                  <p className="text-sm">{oauthError}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitDisabled}
                className={`w-full flex items-center justify-center space-x-2 px-6 py-3 text-white rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed ${
                  loginType === "email"
                    ? "bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600"
                    : "bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600"
                }`}
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span className="text-sm">Signing in...</span>
                  </>
                ) : (
                  <>
                    {loginType === "email" ? (
                      <Mail className="w-5 h-5" />
                    ) : (
                      <MessageCircle className="w-5 h-5" />
                    )}
                    <span className="text-sm font-medium">
                      Sign In with{" "}
                      {loginType === "email" ? "Email" : "WhatsApp"}
                    </span>
                  </>
                )}
              </button>
            </form>

            {loginType === "email" && (
              <>
                <div className="flex items-center my-6">
                  <div className="flex-1 border-t border-gray-600"></div>
                  <span className="px-3 text-gray-400 text-sm">OR</span>
                  <div className="flex-1 border-t border-gray-600"></div>
                </div>

                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={oauthLoading || loading}
                  className="w-full flex items-center justify-center space-x-3 px-6 py-3 bg-white text-gray-800 rounded-lg hover:bg-gray-100 transition-all duration-200 shadow hover:shadow-white/10 disabled:opacity-50 disabled:cursor-not-allowed border border-gray-300"
                >
                  {oauthLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-600"></div>
                      <span className="text-sm font-medium">Connecting...</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        />
                      </svg>
                      <span className="text-sm font-medium">
                        Continue with Google
                      </span>
                    </>
                  )}
                </button>
              </>
            )}

            <div className="mt-8 text-center">
              <p className="text-gray-400 text-sm">
                Don't have an account?{" "}
                <Link
                  to="/register"
                  className="text-blue-400 hover:text-blue-300 font-medium transition-colors"
                >
                  Create one here
                </Link>
              </p>
            </div>
          </div>

          <div
            className={`absolute -top-4 -left-4 w-24 h-24 rounded-full blur-xl transition-all duration-300 ${
              loginType === "email" ? "bg-blue-500/20" : "bg-green-500/20"
            }`}
          ></div>
          <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-purple-500/20 rounded-full blur-xl"></div>
        </div>
      </div>

      <ForgotPasswordModal
        isOpen={showForgotPassword}
        onClose={() => setShowForgotPassword(false)}
        defaultMethod={loginType}
      />
    </>
  );
}
