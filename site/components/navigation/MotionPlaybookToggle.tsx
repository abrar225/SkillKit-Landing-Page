"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const playbookPath = "/playbook";
const returnKey = "skillkit:motion-playbook:return";

export function MotionPlaybookToggle() {
  const active = usePathname() === playbookPath;
  const [returnPath, setReturnPath] = useState("/");

  useEffect(() => {
    if (!active) return;
    try {
      const saved = sessionStorage.getItem(returnKey);
      if (!saved) return;
      const destination = new URL(saved, location.origin);
      if (destination.origin === location.origin && !destination.pathname.startsWith("//") &&
          destination.pathname !== playbookPath) {
        setReturnPath(destination.pathname + destination.search + destination.hash);
      }
    } catch {}
  }, [active]);

  return (
    <Link
      className="motion-playbook-toggle"
      prefetch={false}
      data-active={active}
      href={active ? returnPath : playbookPath}
      onClick={() => {
        if (active) return;
        try {
          sessionStorage.setItem(returnKey, location.pathname + location.search + location.hash);
        } catch {}
      }}
    >
      {active ? "Back to SkillKit" : "Motion Playbook"}
    </Link>
  );
}
