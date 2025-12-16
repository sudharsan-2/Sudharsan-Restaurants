import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";

const VerifyEmail = () => {
  const { resendVerificationEmail, user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // get stored email
  const email = sessionStorage.getItem("verifyEmail");

  // redirect if verified
  useEffect(() => {
    if (user?.email_confirmed_at) {
      sessionStorage.removeItem("verifyEmail");
      navigate("/");
    }
  }, [user, navigate]);

  const handleResend = async () => {
    if (!email) {
      toast.error("Verification email not found. Please sign up again.");
      return;
    }

    setLoading(true);
    const { error } = await resendVerificationEmail(email);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Verification email resent");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30">
      <div className="text-center space-y-4 max-w-md p-6 bg-white rounded-xl shadow">
        <h1 className="text-2xl font-bold">Verify your email</h1>

        <p className="text-muted-foreground">
          We’ve sent a verification link to:
          <br />
          <strong>{email}</strong>
        </p>

        <Button
          onClick={handleResend}
          disabled={loading}
          className="w-full"
        >
          {loading ? "Sending..." : "Resend verification email"}
        </Button>

        <p className="text-sm text-muted-foreground">
          After verifying, you will be redirected automatically.
        </p>
      </div>
    </div>
  );
};

export default VerifyEmail;
