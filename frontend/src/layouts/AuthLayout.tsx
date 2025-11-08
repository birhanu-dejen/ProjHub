import React from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { buttonVariants } from "@/components/ui/button";
import Logo from "@/components/logo";

interface AuthLayoutProps {
  children: React.ReactNode;
}

const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  return (
    <div className="relative flex items-center justify-center min-h-screen bg-gray-50">
      <Link
        to="/"
        className={buttonVariants({
          variant: "outline",
          className: "absolute top-4 left-4",
        })}
      >
        <ArrowLeft className="size-4" />
        Back
      </Link>
      <div className="flex flex-col w-full max-w-md gap-6">
        <Link
          to="/"
          className="flex items-center self-center gap-2 font-medium"
        >
          <Logo size="lg" hideText={true} src="/company.jpg" />
        </Link>
        {children}
      </div>
    </div>
  );
};

export default AuthLayout;
