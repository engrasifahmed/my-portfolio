import { Mail } from "lucide-react";
import type { SocialKind } from "@/data/portfolioData";
import { GithubIcon } from "./GithubIcon";

/** Brand marks (Lucide no longer ships brand icons). */
export function SocialIcon({ kind, size = 18 }: { kind: SocialKind; size?: number }) {
  switch (kind) {
    case "github":
      return <GithubIcon size={size} />;
    case "linkedin":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
        </svg>
      );
    case "orcid":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M12 0C5.37 0 0 5.37 0 12s5.37 12 12 12 12-5.37 12-12S18.63 0 12 0ZM7.37 17.45H5.93V7.41h1.44v10.04Zm-.72-11.4a.94.94 0 1 1 0-1.88.94.94 0 0 1 0 1.88Zm3.27 1.36h3.9c3.71 0 5.34 2.65 5.34 5.02 0 2.58-2.01 5.02-5.32 5.02H9.92V7.41Zm1.44 1.3v7.44h2.29c3.27 0 4.02-2.48 4.02-3.72 0-2.02-1.29-3.72-4.1-3.72h-2.21Z" />
        </svg>
      );
    case "email":
      return <Mail size={size} aria-hidden />;
  }
}
