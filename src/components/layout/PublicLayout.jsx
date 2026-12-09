/**
 * PublicLayout — the chrome shared by every visitor-facing route.
 * `#main` is the skip-link target declared in `App.jsx`.
 */

import { Outlet } from "react-router-dom";

import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

export function PublicLayout() {
  return (
    <>
      <Navbar />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

export default PublicLayout;
