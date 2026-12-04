// main packages
import { useEffect, useState } from "react";
import { Pressable, Platform, ScrollView, Text, View } from "react-native";
import { useShallow } from "zustand/shallow";
import { useRouter } from "expo-router";

import { Colors } from "@/constants/Colors";
import globalStyles from "@/style/globalStyles";

// components
import TaskSummary from "../tasks/components/TaskSummary";
import PomodoroCard from "../pomodoro/components/PomodoroCard";
import WeatherCardContainer from "../weather/components/WeatherCardContainer";
import GitStats from "../gitStats/GitStats";
import ServiceStatusPanel from "../devfeed/components/ServiceStatusPanel";
import StoriesPanel from "../devfeed/components/StoriesPanel";
import PackageWatchPanel from "../devfeed/components/PackageWatchPanel";
import TerminalPanel from "@/features/tools/components/TerminalPanel";
import FavLinks from "@/features/favLinks/FavLinks";
import SnippetsPanel from "@/features/tools/components/SnippetsPanel";
import StandupPanel from "@/features/tools/components/StandupPanel";

// small components
import Tag from "@/components/ctos/Tag";
import CtosText from "@/components/CtosText";
import CtosItem from "@/components/CtosItem";
import { ctosAlert } from "@/global/ctosAlert";

// hooks
import { useUserStore } from "../auth/useAuthStore";
import { useToolsStore } from "../tools/hooks/useToolsStore";
import useNotifications from "@/hooks/useNotifications";


// functions
import {
  dateFormat,
  timeOfTheDayGreeting,
  useOnlineStatus,
} from "../../global/globalFunctions";
import { isoWeek } from "../devfeed/utils";
import { exportToFile, isBackupDue, autoBackupIfDue } from "@/global/backup";
import { isInstalled } from "@/global/launcher";
import { askExactAlarmOnce } from "@/global/exactAlarm";


import { APPS } from "@/global/AppsConfig";
import bentoStyles from "./bentoStyles";

const BentoStructure = () => {
  const router = useRouter();
  const online = useOnlineStatus();
  const { username, location, autoBackup, lastBackup, backupEvery, lastReminded, setLastReminded, rewindEvery } = useUserStore(
    useShallow((s) => ({ 
      username: s.username, 
      location: s.location, 
      autoBackup: s.autoBackup,
      lastBackup:s.lastBackup, 
      backupEvery:s.backupEvery, 
      lastReminded:s.lastReminded,
      setLastReminded:s.setLastReminded,
      rewindEvery:s.rewindEvery })),
  );
  const { setApps } = useToolsStore(
    useShallow((s) => ({ setApps: s.setApps })),
  );
  const { requestPermission } = useNotifications();

  // ask for notification permission once, as the main screen opens
  // if it was allowed, explain the Android "Alarms & reminders" setting (once, ever)
  useEffect(() => {
    requestPermission().then((granted) => {
      if (granted) askExactAlarmOnce();
    });
  }, [requestPermission]);

  const now = new Date();
  const dateLabel = `${now.toLocaleDateString("en", { weekday: "short" }).toUpperCase()} ${String(
    now.getDate(),
  ).padStart(
    2,
    "0",
  )} ${now.toLocaleDateString("en", { month: "short" }).toUpperCase()} · WK ${isoWeek(now)}`;

  useEffect(() => {
    (async () => {
      const visible = APPS.filter((a) => a.platforms.includes(Platform.OS));
      const checked = await Promise.all(
        visible.map(async (a) => ({ ...a, installed: await isInstalled(a) })),
      );
      checked.sort((a, b) => Number(b.installed) - Number(a.installed));
      setApps({ appsArr: checked });
    })();

    // asks for backup
    // const last = lastBackup ? new Date(lastBackup).getTime() : 0; // 0 = never backed up
    // const overdue = Number.isNaN(last) || Date.now() - last > backupEvery;
    autoBackupIfDue();
    const askedRecently = Date.now() - lastReminded < rewindEvery;
    if (!autoBackup && isBackupDue({ lastBackup, backupEvery }) && !askedRecently) {
      setLastReminded(Date.now());
      ctosAlert(
        "Back up your data",
        lastBackup
          ? `Last backup was on ${dateFormat({ dateString: lastBackup, hasTime: true })}`
          : "You have never made a backup",
        [
          { text: "Not now", style: "cancel" },
          { text: "Back up now", onPress: exportToFile },
        ],
      );
    }
    

    }, []);

  return (
    <View style={bentoStyles.root}>
      <ScrollView
        contentContainerStyle={bentoStyles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={bentoStyles.headerRow}>
          <CtosText
            style={globalStyles.sectionLabel}
          >{`// ${dateLabel}`}</CtosText>
          <View style={bentoStyles.headerRight}>
            <Tag
              label={online ? "ONLINE" : "OFFLINE"}
              color={online ? Colors.success : Colors.warning}
            />
            <Pressable
              onPress={() => router.push("/UserProfile")}
              accessibilityRole="button"
              accessibilityLabel="Open profile"
            >
              <View style={bentoStyles.avatar}>
                <Text style={bentoStyles.avatarTxt}>
                  {username.charAt(0).toUpperCase() || "U"}
                </Text>
              </View>
            </Pressable>
          </View>
        </View>

        <View style={bentoStyles.greetWrap}>
          <Text style={bentoStyles.greet}>
            <CtosText>{timeOfTheDayGreeting()}</CtosText>{" "}
            <CtosText>{username}!</CtosText>
          </Text>
          <Text style={bentoStyles.synced}>
            LAT {location.latitude.toFixed(2)} · LON{" "}
            {location.longitude.toFixed(2)}
          </Text>
        </View>


        {/* Search feature */}

        <CtosItem index={0}>
          <TerminalPanel />
        </CtosItem>

        <CtosItem index={1}>
          <TaskSummary />
        </CtosItem>

        <CtosItem index={2}>
          <View style={bentoStyles.row}>
            <WeatherCardContainer />
            <GitStats />
          </View>
        </CtosItem>

        <CtosItem index={3}>
          <View style={bentoStyles.row}>
            <PomodoroCard />
          </View>
        </CtosItem>

        <CtosItem index={4}>
          <FavLinks />
        </CtosItem>

        <CtosItem index={5}>
          <SnippetsPanel />
        </CtosItem>

        <CtosItem index={6}>
          <StoriesPanel />
        </CtosItem>

        <CtosItem index={8}>
          <PackageWatchPanel />
        </CtosItem>

        <CtosItem index={8}>
          <ServiceStatusPanel />
        </CtosItem>

        <CtosItem index={9}>
          <StandupPanel />
        </CtosItem>
      </ScrollView>
    </View>
  );
};

export default BentoStructure;
