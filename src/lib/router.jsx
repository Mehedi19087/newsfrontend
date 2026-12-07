import {
  Link as RouterLink,
  useLocation,
  useNavigate,
  useParams as useRouterParams,
  useSearchParams as useRouterSearchParams,
} from "react-router-dom";
import { useMemo } from "react";

export function Link({ href, to, ...rest }) {
  const target = to ?? href ?? "/";
  if (typeof target === "string" && /^https?:\/\//i.test(target)) {
    return <a href={target} {...rest} />;
  }
  return <RouterLink to={target} {...rest} />;
}

export function useRouter() {
  const navigate = useNavigate();
  return useMemo(
    () => ({
      push: (path) => navigate(path),
      replace: (path) => navigate(path, { replace: true }),
      back: () => navigate(-1),
    }),
    [navigate]
  );
}

export function usePathname() {
  const location = useLocation();
  return location.pathname;
}

export function useSearchParams() {
  const [params] = useRouterSearchParams();
  return params;
}

export function useParams() {
  return useRouterParams();
}

export default Link;
