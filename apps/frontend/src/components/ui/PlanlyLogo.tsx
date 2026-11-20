import logo from "../../assets/planly-logo.svg";
/** One shared mark for the public site, signed-in navigation and favicon. */
export function PlanlyLogo({ className = "size-10" }: { className?: string }) {
  return (
    <img
      src={logo}
      alt=""
      aria-hidden="true"
      className={`shrink-0 object-contain ${className}`}
    />
  );
}
