import { useState, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { EyeCloseIcon, EyeIcon } from "../../icons";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Checkbox from "../form/input/Checkbox";
import Button from "../ui/button/Button";
import axios from "axios";

export default function SignInForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const response = await axios.post(
        "http://localhost:5107/api/Auth/login",
        { email, password },
        { headers: { "Content-Type": "application/json" } }
      );
      const token = response.data.token;
      localStorage.setItem("token", token);
      navigate("/dashboard");
    } catch (err: unknown) {
      if (
        typeof err === "object" &&
        err !== null &&
        "response" in err &&
        (err as { response?: { data?: string } }).response?.data
      ) {
        setError((err as { response: { data: string } }).response.data);
      } else {
        setError("Greška pri prijavi");
      }
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 sm:p-6 relative overflow-hidden"
      style={{
        backgroundImage: `linear-gradient(to right bottom, rgba(8, 145, 178, 0.2), rgba(8, 145, 178, 0.05)), url(/ordinacija-slika.jpg)`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-blue-500/5 animate-pulse"></div>

      <div className="w-full max-w-md bg-white/95 backdrop-blur-xl rounded-2xl p-8 shadow-2xl shadow-cyan-500/20 relative transform transition-all duration-500 hover:shadow-cyan-500/30 hover:-translate-y-2">
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-cyan-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl"></div>

        <div className="mb-8 text-center space-y-4 animate-fade-in-down">
          <div className="inline-flex items-center gap-3 mb-6 relative group">
            <div className="absolute -inset-2 bg-cyan-500/10 rounded-full blur-lg group-hover:bg-cyan-500/20 transition-all"></div>
            <svg
              className="w-10 h-10 text-cyan-600 transform transition-all group-hover:rotate-12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M8 15c1.363-2.341 3.5-4 6-4s4.637 1.659 6 4M3 11l3-7 3 7m4-7h4m-2 0v6m5 3.01V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5.99" />
            </svg>
            <h1 className="text-3xl font-bold text-gray-800 tracking-tight">
              Premium{" "}
              <span className="bg-gradient-to-r from-cyan-600 to-blue-500 bg-clip-text text-transparent">
                Dental
              </span>
            </h1>
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Dobrodošli nazad
          </h2>
          <p className="text-sm text-gray-500/90 leading-relaxed">
            Unesite svoje podatke za pristup sistemu
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">
              Email adresa
            </Label>
            <div className="relative group w-full">
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-blue-500/5 rounded-xl transition-all group-hover:opacity-100 opacity-0"></div>
              <div className="relative flex items-center w-full">
                <Input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="office@premiumdental.rs"
                  className="w-full pl-12 pr-4 py-3.5 text-base border-2 border-gray-200/80 hover:border-cyan-500/30 focus:border-cyan-500/50 bg-white/95 backdrop-blur-sm transition-all"
                />
                <svg
                  className="w-6 h-6 absolute left-3 text-gray-400/80 group-hover:text-cyan-500 transition-colors"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Lozinka</Label>
            <div className="relative group w-full">
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-blue-500/5 rounded-xl transition-all group-hover:opacity-100 opacity-0"></div>
              <div className="relative flex items-center w-full">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-12 pr-12 py-3.5 text-base border-2 border-gray-200/80 hover:border-cyan-500/30 focus:border-cyan-500/50 bg-white/95 backdrop-blur-sm transition-all"
                />
                <svg
                  className="w-6 h-6 absolute left-3 text-gray-400/80 group-hover:text-cyan-500 transition-colors"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 p-1.5 rounded-lg hover:bg-cyan-500/10 transition-colors"
                >
                  {showPassword ? (
                    <EyeIcon className="w-6 h-6 text-gray-400/80 hover:text-cyan-600 transition-colors" />
                  ) : (
                    <EyeCloseIcon className="w-6 h-6 text-gray-400/80 hover:text-cyan-600 transition-colors" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Checkbox
                checked={isChecked}
                onChange={(checked: boolean) => setIsChecked(checked)}
                className="w-5 h-5 border-2 border-gray-300 checked:border-cyan-500 checked:bg-cyan-500/10 checked:before:bg-gradient-to-r checked:before:from-cyan-500 checked:before:to-blue-500"
              />
              <span className="text-sm text-gray-600/90">Zapamti me</span>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-50/80 border border-red-200 rounded-lg flex items-center gap-3 text-red-600 text-sm">
              <svg
                className="w-5 h-5 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          <Button
            className="w-full group bg-gradient-to-r from-cyan-600 to-blue-500 hover:from-cyan-600/90 hover:to-blue-500/90 text-white text-base font-semibold py-4 rounded-xl shadow-lg hover:shadow-cyan-500/30 transition-all transform hover:scale-[1.02]"
            size="md"
          >
            <span className="relative z-10">Prijavi se</span>
            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl"></div>
          </Button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-xs text-gray-500/80 tracking-wide">
            © {new Date().getFullYear()} Premium Dental.
            <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-cyan-600/80 to-blue-500/80 bg-clip-text text-transparent">
              Samo ovlašćeno osoblje
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
