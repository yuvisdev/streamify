import { useQuery } from "@tanstack/react-query";
import { getAuthUser } from "../lib/api";

function useAuthUser() {
  const authUserQuery = useQuery({
    queryKey: ["authUser"],
    queryFn: getAuthUser,
    retry: false,
  });

  return {
    isLoading: authUserQuery?.isLoading,
    authUser: authUserQuery.data?.user || null, // always return null if no user
  };
}

export default useAuthUser;
