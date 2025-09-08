import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import {
  BoxCubeIcon,
  CalenderIcon,
  ChevronDownIcon,
  GridIcon,
  PieChartIcon,
  TableIcon,
  UserCircleIcon,
} from "../icons"; // prilagodite putanju do ikonica
import { useSidebar } from "../context/SidebarContext";
import { jwtDecode } from "jwt-decode";

// Tip definicije za navigacionu stavku
type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: { name: string; path: string; pro?: boolean; new?: boolean }[];
  // Opcioni niz uloga – ako je postavljen, stavka se prikazuje samo korisnicima koji imaju bar jednu od datih uloga
  roles?: string[];
};

// Glavne stranice – definišemo uloge za stavke koje su dostupne samo adminima
const mainNavItems: NavItem[] = [
  { icon: <GridIcon />, name: "Dashboard", path: "/" },
  { icon: <UserCircleIcon />, name: "Pacijenti", path: "/patients" },
  { icon: <CalenderIcon />, name: "Pregledi", path: "/appointments" },
  { icon: <UserCircleIcon />, name: "Doktori", path: "/doctors" },
  // Stavke za koje je dozvoljen pristup samo Administratorima
  {
    icon: <TableIcon />,
    name: "Fakture",
    path: "/invoices",
    roles: ["Administrator"],
  },
  {
    icon: <BoxCubeIcon />,
    name: "Inventar",
    path: "/inventories",
    roles: ["Administrator"],
  },
  {
    icon: <BoxCubeIcon />,
    name: "Održavanje opreme",
    path: "/equipmentmaintenance",
    roles: ["Administrator"],
  },
  {
    icon: <PieChartIcon />,
    name: "Izveštaji",
    path: "/reports",
    roles: ["Administrator"],
  },
];

interface JwtPayload {
  // Claim uloga – može biti string ili niz stringova
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"?:
    | string[]
    | string;
}

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const location = useLocation();

  // Stanje za otvoren submenu: "main" ili "existing", i indeks
  const [openSubmenu, setOpenSubmenu] = useState<{
    type: "main" | "existing";
    index: number;
  } | null>(null);

  // Skladištimo visine submenu elemenata za animaciju
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>(
    {}
  );
  // Ref-ovi za DOM čvorove submenu-a
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Provera da li je link aktivan
  const isActive = useCallback(
    (path: string) => location.pathname === path,
    [location.pathname]
  );

  // Kada se menja ruta, otvori submenu ako je link unutar njega
  useEffect(() => {
    let submenuMatched = false;
    mainNavItems.forEach((nav, index) => {
      if (nav.subItems) {
        nav.subItems.forEach((subItem) => {
          if (isActive(subItem.path)) {
            setOpenSubmenu({ type: "main", index });
            submenuMatched = true;
          }
        });
      }
    });

    if (!submenuMatched) {
      setOpenSubmenu(null);
    }
  }, [location, isActive]);

  // Kada openSubmenu promeni vrednost, izračunaj scrollHeight
  useEffect(() => {
    if (openSubmenu !== null) {
      const key = `${openSubmenu.type}-${openSubmenu.index}`;
      if (subMenuRefs.current[key]) {
        setSubMenuHeight((prevHeights) => ({
          ...prevHeights,
          [key]: subMenuRefs.current[key]?.scrollHeight || 0,
        }));
      }
    }
  }, [openSubmenu]);

  const handleSubmenuToggle = (
    index: number,
    menuType: "main" | "existing"
  ) => {
    setOpenSubmenu((prev) => {
      if (prev && prev.type === menuType && prev.index === index) {
        return null; // zatvaramo ako je već otvoreno
      }
      return { type: menuType, index };
    });
  };

  // Dohvatanje uloga iz tokena, kako bismo filtrirali stavke menija prema dozvoljenim rolama
  let userRoles: string[] = [];
  const token = localStorage.getItem("token");
  if (token) {
    try {
      const decoded = jwtDecode<JwtPayload>(token);
      const tokenRole =
        decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];
      if (tokenRole) {
        if (typeof tokenRole === "string") {
          userRoles = [tokenRole];
        } else if (Array.isArray(tokenRole)) {
          userRoles = tokenRole;
        }
      }
    } catch (error) {
      console.error("Greška pri dekodiranju tokena: ", error);
    }
  }

  // Funkcija koja proverava da li korisnik ima pristup datoj stavci menija
  const hasAccess = (navItem: NavItem): boolean => {
    if (!navItem.roles) return true; // ako nije definisano, dostupno je svima
    return navItem.roles.some((role) => userRoles.includes(role));
  };

  // Funkcija za prikaz stavki menija – filtriramo stavke prema pristupu
  const renderMenuItems = (items: NavItem[], menuType: "main" | "existing") => (
    <ul className="flex flex-col gap-4">
      {items
        .filter((nav) => hasAccess(nav))
        .map((nav, index) => (
          <li key={nav.name}>
            {nav.subItems ? (
              <>
                <button
                  onClick={() => handleSubmenuToggle(index, menuType)}
                  className={`menu-item group ${
                    openSubmenu?.type === menuType &&
                    openSubmenu?.index === index
                      ? "menu-item-active"
                      : "menu-item-inactive"
                  } cursor-pointer ${
                    !isExpanded && !isHovered
                      ? "lg:justify-center"
                      : "lg:justify-start"
                  }`}
                >
                  <span className="menu-item-icon-size">{nav.icon}</span>
                  {(isExpanded || isHovered || isMobileOpen) && (
                    <span className="menu-item-text">{nav.name}</span>
                  )}
                  {(isExpanded || isHovered || isMobileOpen) && (
                    <ChevronDownIcon
                      className={`ml-auto w-5 h-5 transition-transform duration-200 ${
                        openSubmenu?.type === menuType &&
                        openSubmenu?.index === index
                          ? "rotate-180 text-brand-500"
                          : ""
                      }`}
                    />
                  )}
                </button>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <div
                    ref={(el) => {
                      subMenuRefs.current[`${menuType}-${index}`] = el;
                    }}
                    className="overflow-hidden transition-all duration-300"
                    style={{
                      height:
                        openSubmenu?.type === menuType &&
                        openSubmenu?.index === index
                          ? `${subMenuHeight[`${menuType}-${index}`] || 0}px`
                          : "0px",
                    }}
                  >
                    <ul className="mt-2 space-y-1 ml-9">
                      {nav.subItems.map((subItem) => (
                        <li key={subItem.name}>
                          <Link
                            to={subItem.path}
                            className={`menu-dropdown-item ${
                              isActive(subItem.path)
                                ? "menu-dropdown-item-active"
                                : "menu-dropdown-item-inactive"
                            }`}
                          >
                            {subItem.name}
                            <span className="flex items-center gap-1 ml-auto">
                              {subItem.new && (
                                <span className="menu-dropdown-badge">new</span>
                              )}
                              {subItem.pro && (
                                <span className="menu-dropdown-badge">pro</span>
                              )}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            ) : (
              nav.path && (
                <Link
                  to={nav.path}
                  className={`menu-item group ${
                    isActive(nav.path)
                      ? "menu-item-active"
                      : "menu-item-inactive"
                  } ${
                    !isExpanded && !isHovered
                      ? "lg:justify-center"
                      : "lg:justify-start"
                  }`}
                >
                  <span className="menu-item-icon-size">{nav.icon}</span>
                  {(isExpanded || isHovered || isMobileOpen) && (
                    <span className="menu-item-text">{nav.name}</span>
                  )}
                </Link>
              )
            )}
          </li>
        ))}
    </ul>
  );

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200
        ${
          isExpanded || isMobileOpen
            ? "w-[290px]"
            : isHovered
            ? "w-[290px]"
            : "w-[90px]"
        }
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* LOGO sekcija */}
      <div
        className={`py-8 flex items-center px-4 ${
          !isExpanded && !isHovered ? "justify-center" : "justify-start"
        }`}
      >
        <Link to="/" className="flex items-center space-x-3">
          <div className="w-10 h-10 flex items-center justify-center bg-blue-500 dark:bg-blue-400 rounded-full shadow-lg">
            <span className="text-white text-lg font-bold">PD</span>
          </div>
          {(isExpanded || isHovered || isMobileOpen) && (
            <h1 className="text-2xl font-bold text-blue-600 dark:text-blue-300">
              Premium Dental
            </h1>
          )}
        </Link>
      </div>

      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            <div>
              <h2
                className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${
                  !isExpanded && !isHovered
                    ? "lg:justify-center"
                    : "justify-start"
                }`}
              >
                Glavne stranice
              </h2>
              {renderMenuItems(mainNavItems, "main")}
            </div>
          </div>
        </nav>
        {/* Ako koristite widget na dnu sidebara, ovde ga možete prikazati */}
        {/* {(isExpanded || isHovered || isMobileOpen) && <SidebarWidget />} */}
      </div>
    </aside>
  );
};

export default AppSidebar;
