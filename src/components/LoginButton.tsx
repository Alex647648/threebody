"use client";

export default function LoginButton() {
  return (
    <button
      onClick={() => window.location.href = "/api/auth/login"}
      className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
    >
      连接 SecondMe 身份
    </button>
  );
}
