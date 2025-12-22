import { Outlet, useLocation, useNavigate } from "react-router-dom";

import { Header, Layout, Menu, MenuProps } from "@lobehub/ui";
import { Folder, Home } from "lucide-react";

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems: MenuProps["items"] = [
    {
      key: "/",
      icon: Home,
      label: "首頁",
    },
    {
      key: "/projects",
      icon: Folder,
      label: "Project Management",
    },
  ];

  const handleMenuClick: MenuProps["onClick"] = (e) => {
    navigate(e.key);
  };

  return (
    <Layout.Sidebar>
      <Menu
        mode="inline"
        selectedKeys={[location.pathname]}
        items={menuItems}
        onClick={handleMenuClick}
      />
    </Layout.Sidebar>
  );
}

export default () => (
  <div style={{ overflow: "auto" }}>
    <Layout
      header={
        <Header
          logo={
            <h1
              style={{
                whiteSpace: "nowrap",
                textAlign: "center",
                fontSize: "24px",
                fontWeight: "bold",
              }}
            >
              AI Underwrite
            </h1>
          }
        />
      }
      sidebar={<Sidebar />}
    >
      <Outlet />
    </Layout>
  </div>
);
