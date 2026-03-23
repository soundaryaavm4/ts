import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Course Flow",
  description: "Course Flow",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Theme switching + styles are handled by existing CSS + client script.
  return (
    <html lang="en" data-theme="system">
      <body>
        <div className="dashboard-shell">
          <div className="dashboard-main">
            <header className="app-header">
              <div className="app-header-left">
                <a className="brand-block header-brand" href="/">
                  <div className="brand-logo">C</div>
                  <div>
                    <strong>Course Flow</strong>
                  </div>
                </a>
              </div>
              <div className="app-header-right">
                <label className="theme-picker">
                  <span>Theme</span>
                  <select id="themeSelect" defaultValue="system">
                    <option value="system">System</option>
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                  </select>
                </label>
              </div>
            </header>

            <div className="main-scroll">{children}</div>
          </div>
        </div>

        <dialog id="modal" className="modal">
          <form method="dialog" className="modal-card" id="modalCard">
            <div className="modal-head">
              <h3 id="modalTitle">Action</h3>
              <button type="button" className="ghost-button" data-close-modal>
                &times;
              </button>
            </div>
            <div className="modal-body" id="modalBody" />
            <div className="modal-actions" id="modalActions" />
          </form>
        </dialog>

        <script src="/_static_old/app.js" />
        <script src="/theme-init.js" />
      </body>
    </html>
  );
}

