import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { PATHS } from "./config/paths";
import { AppRouter } from "./routes/routes";
import { reset, useId } from "./store/person";
import { aboutMe } from "./api";

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const personId = useId();
  const isAuth = Boolean(personId);
  const isAuthPage =
    location.pathname === PATHS.AUTH || location.pathname === PATHS.REGISTER;

  useEffect(() => {
    if (isAuth && isAuthPage) {
      navigate(PATHS.BRANDS, { replace: true });
      return;
    }

    if (!isAuth && !isAuthPage) {
      navigate(PATHS.AUTH, { replace: true });
    }
  }, [isAuth, isAuthPage, navigate]);

  useEffect(() => {
    if (!isAuth || isAuthPage) {
      return;
    }

    let isMounted = true;

    async function aboutMeFunc() {
      try {
        await aboutMe();
      } catch {
        if (!isMounted) {
          return;
        }

        reset();
        navigate(PATHS.AUTH, { replace: true });
      }
    }

    void aboutMeFunc();

    return () => {
      isMounted = false;
    };
  }, [isAuth, isAuthPage, navigate]);

  return <AppRouter />;
}

export default App;
