"use client";

import { useEffect, useMemo, useState } from "react";

type TreeNode = {
  id: string;
  type: "folder" | "file" | "link";
  name: string;
  pinned: boolean;
  parentId: string | null;
  mimeType?: string | null;
  fileUrl?: string | null;
  externalUrl?: string | null;
  children?: TreeNode[];
};

function buildTree(nodes: TreeNode[]) {
  const byId = new Map<string, TreeNode>();
  nodes.forEach((n) => byId.set(n.id, { ...n, children: [] }));
  const roots: TreeNode[] = [];
  byId.forEach((n) => {
    if (n.parentId) {
      const parent = byId.get(n.parentId);
      if (parent) parent.children!.push(n);
      else roots.push(n);
    } else {
      roots.push(n);
    }
  });
  const sortRec = (items: TreeNode[]) => {
    items.sort((a, b) => Number(b.pinned) - Number(a.pinned) || a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));
    items.forEach((i) => sortRec(i.children || []));
  };
  sortRec(roots);
  return roots;
}

export default function CourseClient({ courseId }: { courseId: string }) {
  const [courseName, setCourseName] = useState<string>("");
  const [nodes, setNodes] = useState<TreeNode[]>([]);
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);

  useEffect(() => {
    const url = new URL(window.location.href);
    const node = url.searchParams.get("node");
    setActiveNodeId(node);
  }, []);

  useEffect(() => {
    fetch(`/api/courses/${courseId}`)
      .then((r) => r.json())
      .then((data) => {
        setCourseName(data.course?.name ?? "");
        setNodes(data.nodes ?? []);
        if (data.activeNodeId) setActiveNodeId(data.activeNodeId);
      })
      .catch(() => {});
  }, [courseId]);

  // Track opens for history (same behavior as Flask version)
  useEffect(() => {
    if (!activeNodeId) return;
    fetch(`/api/activities/open/${activeNodeId}`, { method: "POST" }).catch(() => {});
  }, [activeNodeId]);

  const tree = useMemo(() => buildTree(nodes), [nodes]);
  const activeNode = useMemo(() => nodes.find((n) => n.id === activeNodeId) ?? null, [nodes, activeNodeId]);

  // Note: tree interactions/search/fullscreen/etc are handled by existing app.js for now.
  return (
    <main
      className="page explorer-page lms-course-page"
      data-course-page
      data-course-id={courseId}
      data-active-node-id={activeNode?.id ?? ""}
      data-active-node-type={activeNode?.type ?? ""}
      data-active-parent-id={activeNode?.parentId ?? ""}
    >
      <section className="course-workspace">
        <aside className="sidebar-panel">
          <div className="sidebar-panel-head">
            <a className="back-link" href="/">
              &#8249; Learn
            </a>
            <label className="search-shell">
              <span>⌕</span>
              <input type="text" id="treeSearch" placeholder="Search folders and files" />
            </label>
          </div>
          <div className="tree-list">
            {tree.length ? (
              tree.map((item) => <TreeItem key={item.id} item={item} courseId={courseId} activeNodeId={activeNodeId} />)
            ) : (
              <p className="muted">
                No folders or files yet. Use the <strong>+</strong> button to start.
              </p>
            )}
          </div>
        </aside>

        <section className="content-panel">
          <div className="course-path-bar">
            <div className="course-path">
              <a href="/">Courses</a>
              <span>/</span>
              <a href={`/courses/${courseId}`}>{courseName}</a>
              {activeNode ? (
                <>
                  <span>/</span>
                  <a href={`/courses/${courseId}?node=${activeNode.id}`}>{activeNode.name}</a>
                </>
              ) : null}
            </div>
            <button className="plus-button" data-action="open-create-item" title="Create item">
              +
            </button>
          </div>

          <section className="reader-panel">
            {activeNode ? (
              activeNode.type === "file" ? (
                <div className="preview-box">
                  {activeNode.mimeType?.startsWith("image/") ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="preview-image" src={activeNode.fileUrl ?? ""} alt={activeNode.name} />
                  ) : activeNode.mimeType?.startsWith("video/") ? (
                    <video className="preview-video" controls>
                      <source src={activeNode.fileUrl ?? ""} type={activeNode.mimeType ?? undefined} />
                    </video>
                  ) : activeNode.mimeType?.startsWith("audio/") ? (
                    <audio className="preview-audio" controls>
                      <source src={activeNode.fileUrl ?? ""} type={activeNode.mimeType ?? undefined} />
                    </audio>
                  ) : activeNode.mimeType === "application/pdf" ? (
                    <>
                      <button
                        type="button"
                        className="preview-fullscreen-btn"
                        data-action="toggle-preview-fullscreen"
                        title="Full screen"
                        aria-label="Toggle full screen"
                      >
                        <span data-icon="enter">⤢</span>
                        <span data-icon="exit" hidden>
                          ⤡
                        </span>
                      </button>
                      <iframe className="preview-frame" src={activeNode.fileUrl ?? ""} title={activeNode.name} />
                    </>
                  ) : activeNode.mimeType?.startsWith("text/") ? (
                    <iframe className="preview-frame" src={activeNode.fileUrl ?? ""} title={activeNode.name} />
                  ) : (
                    <div className="download-card">
                      <p>This file type is saved and available for download.</p>
                      <a className="primary-button" href={activeNode.fileUrl ?? ""} target="_blank" rel="noreferrer">
                        Open file
                      </a>
                    </div>
                  )}
                </div>
              ) : activeNode.type === "link" ? (
                <div className="download-card">
                  <p>This saved hyperlink opens its original page directly.</p>
                  <a className="primary-button" href={activeNode.externalUrl ?? ""} target="_blank" rel="noreferrer">
                    Open link
                  </a>
                  <p className="muted">{activeNode.externalUrl}</p>
                </div>
              ) : (
                <div className="empty-reader" />
              )
            ) : (
              <div className="empty-reader" />
            )}
          </section>
        </section>
      </section>
    </main>
  );
}

function TreeItem({ item, courseId, activeNodeId }: { item: TreeNode; courseId: string; activeNodeId: string | null }) {
  if (item.type === "folder") {
    const hasActive = item.id === activeNodeId;
    return (
      <div className="tree-item depth-0">
        <details className="tree-folder">
          <summary>
            <div className="tree-item-row" data-node-card data-node-id={item.id} data-node-name={item.name} data-node-pinned={item.pinned ? "1" : "0"}>
              <a href={`/courses/${courseId}?node=${item.id}`} className={`tree-link ${hasActive ? "active" : ""}`}>
                <span className="tree-node-main">
                  <button className="tree-toggle" type="button" data-action="toggle-tree-folder" aria-label="Toggle folder">
                    ▸
                  </button>
                  <span className="tree-label">{item.name}</span>
                </span>
                {item.pinned ? <small>pinned</small> : null}
              </a>
              <div className="card-menu node-context-menu" hidden>
                <button className="menu-item" data-action="rename-node" type="button">
                  Rename
                </button>
                <button className="menu-item" data-action="toggle-pin-node" type="button">
                  {item.pinned ? "Unpin" : "Pin"}
                </button>
                <button className="menu-item" data-action="share-node" type="button">
                  Share
                </button>
                <button className="menu-item danger" data-action="delete-node" type="button">
                  Delete
                </button>
              </div>
            </div>
          </summary>
          <div className="tree-children">
            {(item.children ?? []).map((child) => (
              <TreeItem key={child.id} item={child} courseId={courseId} activeNodeId={activeNodeId} />
            ))}
          </div>
        </details>
      </div>
    );
  }

  const hasActive = item.id === activeNodeId;
  return (
    <div className="tree-item depth-0">
      <div className="tree-leaf tree-item-row" data-node-card data-node-id={item.id} data-node-name={item.name} data-node-pinned={item.pinned ? "1" : "0"}>
        <a href={`/courses/${courseId}?node=${item.id}`} className={`tree-link ${hasActive ? "active" : ""}`}>
          <span className="tree-node-main">
            <span className="tree-node-icon">{item.type === "link" ? "↗" : "•"}</span>
            <span className="tree-label">{item.name}</span>
          </span>
          <small>{item.type}</small>
        </a>
        <div className="card-menu node-context-menu" hidden>
          <button className="menu-item" data-action="rename-node" type="button">
            Rename
          </button>
          <button className="menu-item" data-action="toggle-pin-node" type="button">
            {item.pinned ? "Unpin" : "Pin"}
          </button>
          <button className="menu-item" data-action="share-node" type="button">
            Share
          </button>
          <button className="menu-item danger" data-action="delete-node" type="button">
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
