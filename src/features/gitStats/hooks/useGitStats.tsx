import { useState, useEffect } from "react";
import { useShallow } from "zustand/shallow";

import { fetchData, dateFormat } from "@/global/globalFunctions";
import type { GitRepository, GitUser, GitStats, GitStatRes } from "../gitTypes";
import { useUserStore } from "../../auth/useAuthStore";
import { useGitStore } from "./useGitStore";

const CACHE_MS = 15 * 60 * 1000;

export const useGitStats = (): GitStatRes => {
  const { userID } = useUserStore(useShallow((s) => ({ userID: s.userID })));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { gitStatData, expiresAt, saveGitStats, invalidate } = useGitStore(
    useShallow((s) => ({
      gitStatData: s.gitStatData,
      expiresAt: s.expiresAt,
      saveGitStats: s.saveGitStats,
      invalidate: s.invalidate,
    })),
  );

  // wait for AsyncStorage to load the cache before deciding to fetch
  const [hydrated, setHydrated] = useState(useGitStore.persist.hasHydrated());
  useEffect(() => {
    const unsub = useGitStore.persist.onFinishHydration(() =>
      setHydrated(true),
    );
    setHydrated(useGitStore.persist.hasHydrated());
    return unsub;
  }, []);

  const fresh =
    gitStatData !== null && expiresAt !== null && expiresAt > Date.now();

  useEffect(() => {
    if (!hydrated || fresh) return;

    let active = true;
    setLoading(true);
    setError(null);

    Promise.all([getGitData(userID)])
      .then(([gitNewData]) => {
        if (!active) return;
        if (!gitNewData) {
          setError("Couldn't load userID. Check your connection.");
          return;
        }
        saveGitStats({
          gitStatData: gitNewData,
          fetchedAt: Date.now(),
          expiresAt: Date.now() + CACHE_MS,
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userID, hydrated, fresh]);

  return {
    data: gitStatData,
    loading,
    error,
    storageTime: expiresAt,
    refetch: invalidate,
  };
};

export const getGitData = async (userid: string): Promise<GitStats | null> => {
  try {
    const res = await fetch(
      `https://api.github.com/users/${encodeURIComponent(userid)}`,
      {
        headers: {
          "User-Agent": "dashApp",
        },
      },
    );
    if (!res.ok) {
      throw new Error(`API error ${res.status}`);
    }
    let userData: GitUser = await res.json();
    
    // defines the repos url param for search
    const reposParam = "?per_page=100&page=";
    // get public repos count 
    let publicReposCount = userData.public_repos;
    // pages count max we could go is 100 for github 
    let pageCount = (publicReposCount > 100) ? Math.ceil(publicReposCount / 100) : 1;
    // created a repos urls array to fetch all urls
    let reposURLSArray = Array.from(Array(pageCount)).map((__,i)=> i+1).map((num) => `${userData.repos_url}${reposParam}${num}`);
    const allRepoDataArray = await Promise.all(
      reposURLSArray.map(async (link) => (await fetchData(link)) as GitRepository[])
    );
    // repos main data arr that contains all repos objects after flat()
    let reposDataArr = allRepoDataArray.flat();
    if (!reposDataArr) return null;
    let lastPushedRepo = reposDataArr
      .filter((repo) => Boolean(repo.pushed_at))
      .sort((a, b) => Date.parse(b.pushed_at) - Date.parse(a.pushed_at))[0];
    let lastPushDate = dateFormat({dateString:lastPushedRepo.pushed_at, hasTime:false});

    return {
      ...userData,
      lastPushedRepo: lastPushedRepo,
      lastPushDate: lastPushDate,
    };
  } catch (error) {
    console.log(error);
    return null;
  }
};
