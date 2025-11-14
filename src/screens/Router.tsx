import AthleticsScreen from "./Athletics";
import TestsScreen from "./Tests"
import { AboutScreen } from "./About";
import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { CSSTransition, SwitchTransition, Transition } from "react-transition-group";

const appScreens = {
  "Athletics": AthleticsScreen,
  "Tests": TestsScreen,
  "About": AboutScreen,
};

export type AppRoute = keyof typeof appScreens;

export default function Router({ route }: { route: AppRoute }) {
  const Screen = appScreens[route];
  return (
    <div className="relative">
      <SwitchTransition mode="out-in">
        <CSSTransition
          key={route}
          timeout={300}
          unmountOnExit
          classNames={{
            enter: "opacity-0 translate-y-4",
            enterActive:
              "opacity-100 translate-y-0 transition duration-300 ease-out",
            exit: "opacity-100 translate-y-0",
            exitActive:
              "opacity-0 -translate-y-4 transition duration-300 ease-in",
          }}
        >
          <div className="absolute inset-0">
            <Screen />
          </div>
        </CSSTransition>
      </SwitchTransition>
    </div>
  );
}

type RouteContextType = {
  route: AppRoute;
  navigate: (to: AppRoute) => void;
};

const RouteContext = createContext<RouteContextType | undefined>(undefined);

export function RouteProvider({
  initialRoute,
  children,
}: {
  initialRoute: AppRoute;
  children: ReactNode;
}) {
  const [route, setRoute] = useState<AppRoute>(initialRoute);

  return (
    <RouteContext.Provider value={{ route, navigate: setRoute }}>
      {children}
    </RouteContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useRoute() {
  const ctx = useContext(RouteContext);
  if (!ctx) {
    throw new Error("useRoute must be used inside a <RouteProvider>");
  }
  return ctx;
}
