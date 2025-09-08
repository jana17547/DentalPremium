// AuthPageLayout.tsx
import React from "react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-white/90 backdrop-blur-lg rounded-2xl shadow-2xl shadow-blue-900/20 transition-all duration-300 hover:shadow-blue-900/30">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* Leva strana - Forma */}
          <div className="p-8 lg:p-12">
            <div className="flex justify-center mb-8 lg:hidden">
              <DentalLogo />
            </div>
            {children}
          </div>

          {/* Desna strana - Dental Hero Section */}
          <div className="hidden lg:block bg-cyan-600/10 rounded-r-2xl relative overflow-hidden">
            <div className="absolute inset-0 pattern-dots pattern-cyan-500 pattern-opacity-20 pattern-size-4" />
            <div className="relative flex flex-col items-center justify-center h-full p-12 text-center z-10">
              <DentalLogo />
              <h2 className="mt-6 text-2xl font-bold text-gray-800">
                Напредна стоматолошка клиника
              </h2>
              <p className="mt-3 text-gray-600">
                Професионална нега и највиши стандарди у зубној медицини
              </p>
              <div className="mt-8 space-y-4 text-left">
                <FeatureItem text="Дигитални зуборници" />
                <FeatureItem text="3D ортодонтски третмани" />
                <FeatureItem text="Имплантологија" />
                <FeatureItem text="Естетска стоматологија" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const DentalLogo = () => (
  <div className="inline-flex items-center gap-3">
    <svg
      className="w-12 h-12 text-cyan-600"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M8 15c1.363-2.341 3.5-4 6-4s4.637 1.659 6 4M3 11l3-7 3 7m4-7h4m-2 0v6m5 3.01V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5.99" />
    </svg>
    <h1 className="text-3xl font-bold text-gray-800">
      Premium <span className="text-cyan-600">Dental</span>
    </h1>
  </div>
);

const FeatureItem = ({ text }: { text: string }) => (
  <div className="flex items-center gap-3 text-cyan-700">
    <svg
      className="w-5 h-5 flex-shrink-0"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path d="M5 13l4 4L19 7" strokeWidth="2" strokeLinecap="round" />
    </svg>
    <span className="text-gray-700">{text}</span>
  </div>
);
