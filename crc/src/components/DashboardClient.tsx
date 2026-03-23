"use client";

import { useEffect, useState } from "react";

type CourseCard = {
  id: string;
  name: string;
  pinned: boolean;
  item_count: number;
};

export default function DashboardClient() {
  const [courses, setCourses] = useState<CourseCard[]>([]);

  useEffect(() => {
    fetch("/api/courses")
      .then((r) => r.json())
      .then((data) => setCourses(data.courses ?? []))
      .catch(() => {});
  }, []);

  return (
    <main className="page dashboard-page">
      <section className="dashboard-layout">
        <div className="dashboard-left">
          <section className="section-bar">
            <div className="section-actions">
              <button
                className="plus-button plus-button-lg"
                data-modal="create-course"
                title="Create course"
                aria-label="Create course"
              >
                +
              </button>
            </div>
          </section>

          {courses.length ? (
            <section className="course-grid lms-grid">
              {courses.map((course) => (
                <article
                  key={course.id}
                  className={`course-card module-card ${course.pinned ? "is-pinned" : ""}`}
                  data-course-card
                  data-course-id={course.id}
                  data-course-name={course.name}
                  data-course-pinned={course.pinned ? "1" : "0"}
                >
                  <a className="module-card-main" href={`/courses/${course.id}`}>
                    <div className="module-title-wrap">
                      <h3>{course.name}</h3>
                      <div className="module-meta">
                        <span>{course.item_count} contents</span>
                        {course.pinned ? <span className="pin-mark">Pinned</span> : null}
                      </div>
                    </div>
                  </a>

                  <div className="card-menu-wrap">
                    <button
                      className="dots-button"
                      type="button"
                      data-action="toggle-course-menu"
                      aria-label="Open course actions"
                      aria-expanded="false"
                    >
                      <span />
                      <span />
                      <span />
                    </button>
                    <div className="card-menu" hidden>
                      <button className="menu-item" data-action="rename-course" type="button">
                        Rename
                      </button>
                      <button className="menu-item" data-action="toggle-pin-course" type="button">
                        {course.pinned ? "Unpin" : "Pin"}
                      </button>
                      <button className="menu-item" data-action="share-course" type="button">
                        Share
                      </button>
                      <button className="menu-item danger" data-action="delete-course" type="button">
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </section>
          ) : (
            <div className="empty-state dark-empty">
              <h3>No courses yet</h3>
              <p>
                Use the large <strong>+</strong> button to create your first course.
              </p>
            </div>
          )}
        </div>

        <aside className="dashboard-side">
          <section className="panel analytics-panel">
            <div className="panel-head">
              <strong>Time Spent</strong>
              <small className="muted">By folder</small>
            </div>
            <div className="analytics-body">
              <div className="donut-wrap">
                <canvas id="timeDonut" width={220} height={220} aria-label="Time spent donut chart" />
                <div id="donutTooltip" className="donut-tooltip" hidden />
              </div>
              <div id="timeLegend" className="analytics-legend" />
            </div>
          </section>

          <section className="panel history-panel">
            <div className="panel-head">
              <strong>History</strong>
              <small className="muted">Recently opened</small>
            </div>
            <div id="recentHistory" className="history-list muted">
              No recent activity yet.
            </div>
          </section>
        </aside>
      </section>
    </main>
  );
}

