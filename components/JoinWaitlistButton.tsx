"use client";

import { useUser, useClerk } from "@clerk/nextjs";
import { useRouter } from "next/navigation";

/**
 * Join-the-waitlist CTA. Reuses the shared Revoca Clerk instance (same keys as
 * revoca-frontend). Because the redirect targets are relative ("/welcome"),
 * the whole flow stays on whatever origin it runs on — so on
 * hermes.revocaai.xyz it returns to hermes, never to revocaai.xyz.
 */
export default function JoinWaitlistButton({
  className,
  children = "Join the waitlist",
  onClick,
}: {
  className?: string;
  children?: React.ReactNode;
  onClick?: () => void;
}) {
  const { isLoaded, isSignedIn } = useUser();
  const { openSignUp } = useClerk();
  const router = useRouter();

  const handleClick = () => {
    onClick?.();
    if (!isLoaded) return;
    if (isSignedIn) {
      router.push("/welcome");
      return;
    }
    openSignUp({
      forceRedirectUrl: "/welcome",
      fallbackRedirectUrl: "/welcome",
      signInForceRedirectUrl: "/welcome",
    });
  };

  return (
    <button type="button" onClick={handleClick} className={className}>
      {children}
    </button>
  );
}
