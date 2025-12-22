import { Breadcrumb as AntBreadcrumb } from "antd";
import { useNavigate } from "react-router-dom";

export interface BreadcrumbItem {
  title: string;
  path?: string; // 可选的导航路径
  onClick?: () => void; // 可选的点击处理函数
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

function Breadcrumb({ items }: BreadcrumbProps) {
  const navigate = useNavigate();

  const breadcrumbItems = items.map((item, index) => {
    const isLast = index === items.length - 1;
    const isClickable = item.path || item.onClick;

    return {
      title: isClickable && !isLast ? (
        <a
          onClick={(e) => {
            e.preventDefault();
            if (item.onClick) {
              item.onClick();
            } else if (item.path) {
              navigate(item.path);
            }
          }}
          style={{ cursor: "pointer" }}
        >
          {item.title}
        </a>
      ) : (
        item.title
      ),
    };
  });

  return <AntBreadcrumb items={breadcrumbItems} />;
}

export default Breadcrumb;

