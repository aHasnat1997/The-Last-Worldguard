import { useEffect, useState } from "react";
import { useLocation } from "react-router";

/**
 * Tells screen readers which screen opened. A browser does this by itself for
 * a normal page load, but not when only part of the page changes.
 *
 * @returns An invisible live region.
 */
export function RouteAnnouncer() {
  const { pathname } = useLocation();
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    // A redirect or slow screen sets its title a moment later.
    const timer = setTimeout(() => setAnnouncement(document.title), 100);
    return () => clearTimeout(timer);
  }, [pathname]);

  return (
    <p role="status" className="sr-only">
      {announcement}
    </p>
  );
}
