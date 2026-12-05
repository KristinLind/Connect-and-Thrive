
import Link from "next/link";
import { requireApprovedAccess } from "@/lib/auth/access";
import { prisma } from "@/lib/prisma";
import { FavoriteButton } from "@/components/activities/favorite-button";
import { LocalizedDateTime } from "@/components/shared/localized-date-time";
import styles from "./page.module.css";
import homeStyles from "../page.module.css";

export const instant = false;

export default async function SavedActivitiesPage() {
  const { session } = await requireApprovedAccess();

  const savedActivities = await prisma.favorite.findMany({
    where: {
      userId: session.user.id,
    },
    include: {
      activity: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <section className={styles.heading}>
          <span className={styles.sectionLabel}>
            YOUR PERSONAL COLLECTION
          </span>

          <h1>My Saved Activities</h1>

          <p>
            Keep track of activities you&apos;re interested in and
            return to them whenever you&apos;re ready.
          </p>

          <div className={styles.headingActions}>
            <Link
              href="/activities/events"
              className={styles.primaryButton}
            >
              Browse Community Events
              <span aria-hidden="true"> →</span>
            </Link>
          </div>
        </section>

        {savedActivities.length === 0 ? (
          <section className={styles.emptyState}>
            <h2>No saved activities yet</h2>

            <p>
              Discover new opportunities to connect, explore your
              interests, and save the activities you would like
              to attend.
            </p>

            <Link
              href="/activities/events"
              className={styles.button}
            >
              Explore Upcoming Events
            </Link>
          </section>
        ) : (
          <>
            <section className={styles.grid}>
              {savedActivities.map((favorite) => (
                <article
                  key={favorite.id}
                  className={styles.card}
                >
                  <h2>{favorite.activity.title}</h2>

                  <p>{favorite.activity.description}</p>

                  <div className={styles.details}>
                    <p>
                      <strong>Location:</strong>{" "}
                      {favorite.activity.location}
                    </p>

                    <p>
                      <strong>Date and Time:</strong>{" "}
                      <LocalizedDateTime
                        value={favorite.activity.date.toISOString()}
                        eventTimeZone={favorite.activity.timeZone}
                      />
                    </p>
                  </div>

                  <FavoriteButton
                    activityId={favorite.activity.id}
                    initialSaved={true}
                    removeOnly={true}
                  />
                </article>
              ))}
            </section>

            <section className={styles.discoverySection}>
              <span className={styles.sectionLabel}>
                KEEP CONNECTING
              </span>

              <h2>
                Looking for more opportunities to connect?
              </h2>

              <p>
                Discover upcoming community events, explore shared
                interests, and build meaningful friendships.
                Your next connection could be just one activity away.
              </p>

              <Link
                href="/activities/events"
                className={styles.button}
              >
                Explore Upcoming Events
                <span aria-hidden="true"> →</span>
              </Link>
            </section>
          </>
        )}
      </main>

      <footer className={homeStyles.footer}>
        <h3>Connect &amp; Thrive</h3>

        <p>
          Building friendships. Creating connections.
          Strengthening communities.
        </p>

        <p className={homeStyles.copyright}>
          &copy; 2026 Connect &amp; Thrive. Senior Project.
        </p>
      </footer>
    </div>
  );
}
