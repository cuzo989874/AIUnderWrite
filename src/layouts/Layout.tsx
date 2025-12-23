import { Outlet, useNavigate } from "react-router-dom";
import { Folder } from "lucide-react";

import { Layout, Button } from "@lobehub/ui";

function MainLayout() {
  const navigate = useNavigate();

  const handleLogoClick = () => {
    navigate("/projects");
  };

  const handleProjectManagerClick = () => {
    navigate("/projects");
  };

  return (
    <div style={{ overflow: "auto" }}>
      <Layout
        header={
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 24px",
              height: "64px",
              borderBottom: "1px solid var(--border)",
              backgroundColor: "var(--bg)",
            }}
          >
            <h1
              onClick={handleLogoClick}
              style={{
                whiteSpace: "nowrap",
                fontSize: "24px",
                fontWeight: "bold",
                cursor: "pointer",
                margin: 0,
              }}
            >
              AI Underwrite
            </h1>
            <Button
              type="primary"
              variant="outlined"
              icon={<Folder size={16} />}
              onClick={handleProjectManagerClick}
            >
              Project Manager
            </Button>
          </div>
        }
      >
        <Outlet />
      </Layout>
    </div>
  );
}

export default MainLayout;
