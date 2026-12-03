"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "@/app/activities/page.module.css";

type NewActivity = {
  title: string;
  image: string;
  href: string;
  addedAt: string; // ISO date string
};

export function NewActivityBanner({ activity }: { activity: NewActivity }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const addedTime = new Date(activity.addedAt).getTime();
    const twentyFourHours = 24 * 60 * 60 * 1000;
    const hideAt = addedTime + twentyFourHours;
    const now = Date.now();

    if (now >= hideAt) {
      setVisible(false);
      return;
    }

    const timeout = setTimeout(() => {
      setVisible(false);
    }, hideAt - now);

    return () => clearTimeout(timeout);
  }, [activity.addedAt]);

  if (!visible) return null;

  return (
    <div className={styles.newActivityBanner}>
      <span className={styles.newLabel}>New activities added!</span>
      <Link href={activity.href} className={styles.newActivityPreview}>
        <div className={styles.newActivityImage}>
          <Image
            src={activity.image}
            alt={activity.title}
            fill
            sizes="80px"
            style={{ objectFit: "cover" }}
          />
        </div>
        <span>{activity.title}</span>
      </Link>
    </div>
  );
}