import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Mail, Clock, ArrowLeft, CheckCircle, Loader } from "lucide-react";
import { apiClient } from "../api/client";

export default function VerifyEmailNotification() {
  const [searchParams] = useSearchParams();
  const email = searchParams.get("email");
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [resendError, setResendError] = useState<string | null>(null);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [countdown]);

  const handleResendEmail = async () => {
    if (!canResend || resendLoading) return;

    setResendLoading(true);
    setResendError(null);
    setResendSuccess(false);

    try {
      await apiClient("/auths/verify_email/notification", "POST");

      setResendSuccess(true);
      setCountdown(60);
      setCanResend(false);

      setTimeout(() => {
        setResendSuccess(false);
      }, 3000);
    } catch (error: any) {
      console.error("Error resending verification email:", error);
      setResendError(
        error.response?.meta?.message ||
          error.message ||
          "Gagal mengirim ulang email verifikasi",
      );

      setTimeout(() => {
        setResendError(null);
      }, 5000);
    } finally {
      setResendLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("ACCESS_TOKEN");
    localStorage.removeItem("REFRESH_TOKEN");
    localStorage.removeItem("USER");
    localStorage.removeItem("LOGIN_TIMESTAMP");

    window.location.href = "/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
      <div className="absolute inset-0 opacity-10">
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
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-600 to-blue-500 rounded-2xl mb-4 shadow-lg">
              <Mail className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-100 to-gray-300 bg-clip-text text-transparent mb-2">
              Verifikasi Email Anda
            </h1>
            <p className="text-gray-400 text-sm">
              Kami telah mengirim tautan verifikasi ke email Anda
            </p>
          </div>

          {email && (
            <div className="bg-blue-900/20 border border-blue-700/50 rounded-xl p-4 mb-6">
              <p className="text-blue-300 text-center font-medium">{email}</p>
            </div>
          )}

          {resendSuccess && (
            <div className="mb-4 p-3 bg-green-900/30 border border-green-700/50 rounded-lg">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-green-400" />
                <p className="text-green-200 text-sm">
                  Email verifikasi berhasil dikirim ulang!
                </p>
              </div>
            </div>
          )}

          {resendError && (
            <div className="mb-4 p-3 bg-red-900/30 border border-red-700/50 rounded-lg">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-red-400" />
                <p className="text-red-200 text-sm">{resendError}</p>
              </div>
            </div>
          )}

          <div className="space-y-4 mb-6">
            <div className="flex items-start space-x-3">
              <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-gray-200 font-medium">
                  Cek kotak masuk Anda
                </p>
                <p className="text-gray-400 text-sm">
                  Cari email dari ModernNotes
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-gray-200 font-medium">
                  Klik tautan verifikasi
                </p>
                <p className="text-gray-400 text-sm">
                  Ini akan mengkonfirmasi alamat email Anda
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-gray-200 font-medium">
                  Mulai gunakan akun Anda
                </p>
                <p className="text-gray-400 text-sm">
                  Anda akan dialihkan ke login secara otomatis
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gray-700/50 rounded-xl p-4 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-gray-400" />
                <span className="text-gray-300 text-sm">
                  {canResend
                    ? "Siap untuk kirim ulang?"
                    : `Kirim ulang dalam ${countdown}s`}
                </span>
              </div>

              <button
                onClick={handleResendEmail}
                disabled={!canResend || resendLoading}
                className="px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
              >
                {resendLoading ? (
                  <>
                    <Loader className="w-3 h-3 mr-1 animate-spin" />
                    Mengirim...
                  </>
                ) : (
                  "Kirim Ulang"
                )}
              </button>
            </div>
          </div>

          <div className="text-center mb-6">
            <p className="text-gray-400 text-sm">
              Tidak menerima email? Cek folder spam atau{" "}
              <button
                onClick={handleResendEmail}
                disabled={!canResend || resendLoading}
                className="text-blue-400 hover:text-blue-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                kirim ulang email verifikasi
              </button>
            </p>
          </div>

          <div className="text-center">
            <button
              onClick={handleLogout}
              className="inline-flex items-center text-blue-400 hover:text-blue-300 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Kembali ke Login
            </button>
          </div>
        </div>

        <div className="absolute -top-4 -left-4 w-24 h-24 bg-blue-500/20 rounded-full blur-xl"></div>
        <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-purple-500/20 rounded-full blur-xl"></div>
      </div>
    </div>
  );
}
