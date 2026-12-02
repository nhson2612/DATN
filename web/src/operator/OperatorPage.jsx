import { Link, NavLink, useLocation, useSearchParams } from "react-router-dom";

import BookingsScreen from "./bookings";
import CancellationsScreen from "./cancellations";
import CustomersScreen from "./customers";
import DeparturesScreen from "./departures";
import RevenueScreen from "./revenue";
import ToursScreen from "./tours";
import SupportScreen from "./support";
import OperatorOverviewScreen from "./OperatorOverviewScreen";
import "./Operator.css";
import "./OperatorShell.css";
import "./OperatorBem.css";

/** Các màn của khu nhà điều hành, nhóm theo việc. Đường dẫn con, biểu tượng và tên
 *  trên menu lấy từ đây; thêm màn mới thì thêm một dòng. */
const NHOM_MENU = [
  {
    tieuDe: "Vận hành tour",
    muc: [
      { path: "overview", icon: "space_dashboard", label: "Tổng quan", Screen: OperatorOverviewScreen },
      { path: "tours", icon: "map", label: "Tour của tôi", Screen: ToursScreen },
      { path: "departures", icon: "calendar_month", label: "Đợt khởi hành", Screen: DeparturesScreen },
    ],
  },
  {
    tieuDe: "Đơn hàng",
    muc: [
      { path: "bookings", icon: "confirmation_number", label: "Đơn đặt tour", Screen: BookingsScreen },
      { path: "cancellations", icon: "event_busy", label: "Huỷ đợt", Screen: CancellationsScreen },
    ],
  },
  {
    tieuDe: "Khách hàng",
    muc: [
      { path: "customers", icon: "group", label: "Quản lý khách hàng", Screen: CustomersScreen },
      { path: "support", icon: "support_agent", label: "Hộp thư hỗ trợ", Screen: SupportScreen },
    ],
  },
  {
    tieuDe: "Tài chính",
    muc: [{ path: "revenue", icon: "monitoring", label: "Doanh thu", Screen: RevenueScreen }],
  },
];

const TAT_CA_MAN = NHOM_MENU.flatMap((nhom) => nhom.muc);

/** Cửa vào khi chưa đăng nhập hoặc sai vai trò. */
function Gate({ title, description, actionLabel, onAction }) {
  return (
    <div className="op-shell__gate">
      <h1 className="op-shell__gate-title">{title}</h1>
      {description && <p className="op-shell__gate-text">{description}</p>}
      {onAction && (
        <button type="button" className="op-shell__gate-button" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

/** Khung khu nhà điều hành: menu dọc, thanh trên, và màn theo đường dẫn đang mở. */
export default function OperatorPage({ user, onLogout, onNeedAuth }) {
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();

  if (!user) {
    return (
      <Gate
        title="Khu nhà điều hành"
        description="Đăng nhập bằng tài khoản nhà điều hành để tiếp tục."
        actionLabel="Đăng nhập"
        onAction={onNeedAuth}
      />
    );
  }

  if (user.role !== "operator" && user.role !== "admin") {
    return (
      <Gate
        title="Bạn không có quyền truy cập"
        description="Khu này chỉ dành cho tài khoản nhà điều hành."
      />
    );
  }

  // Admin không được xem inbox hay dữ liệu hội thoại của operator. Không chỉ
  // chặn API mà còn loại nó khỏi menu và từ chối URL gõ trực tiếp.
  const manDuocPhep = user.role === "operator"
    ? TAT_CA_MAN
    : TAT_CA_MAN.filter((item) => item.path !== "support");
  const currentPath = pathname.split("/")[2] || TAT_CA_MAN[0].path;
  if (currentPath === "support" && user.role !== "operator") {
    return <Gate title="Bạn không có quyền truy cập" description="Hộp thư hỗ trợ chỉ dành cho nhân viên trực." />;
  }
  const dangMo = manDuocPhep.find((item) => item.path === currentPath) || manDuocPhep[0];
  const Screen = dangMo.Screen;

  const action = searchParams.get("action");
  let subCrumb = null;
  if (currentPath === "tours") {
    if (action === "create") subCrumb = "Tạo tour mới";
    else if (action === "edit") subCrumb = "Chỉnh sửa tour";
  }

  return (
    <div className="op-shell">
      <aside className="op-shell__aside">
        <div>
          <div className="op-shell__brand" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <svg
              style={{ width: "22px", height: "22px", color: "#0f172a", flexShrink: 0 }}
              fill="currentColor"
              viewBox="0 0 24 24"
              aria-label="GeoAI Tourism"
            >
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 10.5c-1.93 0-3.5-1.57-3.5-3.5S10.07 5.5 12 5.5s3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5z" />
            </svg>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span className="op-shell__brand-name" style={{ fontSize: "16px", fontWeight: "800", color: "#0f172a", lineHeight: "1.2" }}>GeoAI Tourism</span>
              <span className="op-shell__brand-role" style={{ fontSize: "11px", color: "#64748b" }}>Nhà điều hành</span>
            </div>
          </div>

          <Link to="/operator/tours?action=create" className="op-shell__quick-create">
            <span className="material-symbols-outlined op-shell__span-1">add</span>
            <span>Tạo tour mới</span>
          </Link>

          {NHOM_MENU.map((nhom) => {
            const muc = nhom.muc.filter((item) => manDuocPhep.includes(item));
            if (!muc.length) return null;
            return (
            <div className="op-shell__group" key={nhom.tieuDe}>
              <div className="op-shell__group-title">{nhom.tieuDe}</div>
              <nav className="op-shell__nav">
                {muc.map(({ path, icon, label }) => (
                  <NavLink
                    key={path}
                    to={`/operator/${path}`}
                    className={({ isActive }) =>
                      `op-shell__link ${isActive ? "op-shell__link--active" : ""}`
                    }
                  >
                    <span className="material-symbols-outlined op-shell__icon">{icon}</span>
                    <span>{label}</span>
                  </NavLink>
                ))}
              </nav>
            </div>
            );
          })}
        </div>

        <div className="op-shell__foot">
          <div className="op-shell__account">
            <div className="op-shell__account-row">
              <div className="op-shell__avatar">
                {user.full_name ? user.full_name.charAt(0).toUpperCase() : "U"}
              </div>
              <div className="op-shell__account-info">
                <span className="op-shell__account-name">{user.full_name}</span>
                <span className="op-shell__account-role">{user.email || "Nhà điều hành"}</span>
              </div>
            </div>
            <button
              type="button"
              className="op-shell__logout"
              onClick={onLogout}
              title="Đăng xuất"
            >
              <span className="material-symbols-outlined op-shell__span-2">logout</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="op-shell__body">
        <header className="op-shell__header">
          <div className="op-shell__header-left">
            <div className="op-shell__header-sidebar-btn" title="Khu nhà điều hành">
              <span className="material-symbols-outlined op-shell__span-3">space_dashboard</span>
            </div>
            <div className="op-shell__header-divider"></div>
            <div className="op-shell__crumb">
              <Link to="/operator/tours" className="op-shell__crumb-link">
                Nhà điều hành
              </Link>
              <span className="material-symbols-outlined op-shell__icon--xs">chevron_right</span>
              {subCrumb ? (
                <>
                  <Link to={`/operator/${dangMo.path}`} className="op-shell__crumb-link">
                    {dangMo.label}
                  </Link>
                  <span className="material-symbols-outlined op-shell__icon--xs">chevron_right</span>
                  <span className="op-shell__crumb-now">{subCrumb}</span>
                </>
              ) : (
                <span className="op-shell__crumb-now">{dangMo.label}</span>
              )}
            </div>
          </div>

          <div className="op-shell__who">
            <div className="op-shell__avatar">
              {user.full_name ? user.full_name.charAt(0).toUpperCase() : "U"}
            </div>
            <div className="op-shell__who-text">
              <span className="op-shell__account-name">{user.full_name}</span>
              <span className="op-shell__account-role">Nhà điều hành</span>
            </div>
          </div>
        </header>

        <main className="op-shell__main">
          <div className="op-screen">
            <Screen />
          </div>
        </main>
      </div>
    </div>
  );
}
