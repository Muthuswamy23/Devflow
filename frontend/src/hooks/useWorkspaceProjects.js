import { useCallback, useEffect, useState } from "react";
import api from "../services/api";
import { getErrorMessage } from "../utils/pageUtils";

export default function useWorkspaceProjects() {
  const [workspaces, setWorkspaces] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => setRevision((value) => value + 1), []);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const workspaceResponse = await api.get("/workspaces");
        const fetchedWorkspaces = workspaceResponse.data.data || [];
        const projectResults = await Promise.allSettled(
          fetchedWorkspaces.map((workspace) =>
            api.get(`/project/workspace/${workspace._id}`)
          )
        );

        if (!active) return;
        setWorkspaces(fetchedWorkspaces);
        const projectList = projectResults.flatMap((result, index) => {
          if (result.status !== "fulfilled") return [];
          const workspace = fetchedWorkspaces[index];
          return (result.value.data.data || []).map((project) => ({
            ...project,
            workspaceId: workspace._id,
            workspaceName: workspace.name,
          }));
        });
        setProjects(projectList);

        if (projectResults.some((result) => result.status === "rejected")) {
          setError("Some workspace projects could not be loaded. Try refreshing the page.");
        }
      } catch (requestError) {
        if (!active) return;
        setWorkspaces([]);
        setProjects([]);
        setError(getErrorMessage(requestError, "Could not load workspaces and projects."));
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => { active = false; };
  }, [revision]);

  return { workspaces, projects, loading, error, refresh };
}
