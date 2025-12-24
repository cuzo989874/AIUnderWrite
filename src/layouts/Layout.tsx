import { Outlet } from "react-router-dom";

import { Layout } from "@lobehub/ui";

function MainLayout() {
  return (
    <div style={{ overflow: "auto" }}>
      <Layout>
        <Outlet />
      </Layout>
    </div>
  );
}

export default MainLayout;
