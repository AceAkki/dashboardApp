import { useState, } from "react";
import { useShallow } from "zustand/shallow";
import {
  Alert,
  BackHandler,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
  useWindowDimensions
} from "react-native";
import { TabView } from "react-native-tab-view";

import Constants from "expo-constants";

import { Ionicons } from "@expo/vector-icons";
import { ACTIVE_THEME, Colors, PALETTES } from "@/constants/Colors";
import { Typography } from "@/constants/Typography";
import globalStyles, {
  iconSize,
  hudDNG,
  spacing,
  glowDangerBase,
} from "@/style/globalStyles";

// components
import CtosScreen from "@/components/ctos/CtosScreen";
import CtosText from "@/components/CtosText";
import CtosItem from "@/components/CtosItem";
import Panel from "@/components/ctos/Panel";
import CtosPressable from "@/components/ctos/CtosPressable";
import Block from "@/components/ctos/Block";
import Button from "@/components/ctos/Button";
import ButtonRow from "@/components/ctos/ButtonRow";
import Chip from "@/components/ctos/Chip";
import ChipRow from "@/components/ctos/ChipRow";
import Field from "@/components/ctos/Field";
import Hint from "@/components/ctos/Hint";
import InfoRow from "@/components/ctos/InfoRow";
import StatTile from "@/components/ctos/StatTile";
import Status from "@/components/ctos/Status";
import Corners from "@/components/ctos/Corners";
import TabBar from "@/components/ctos/TabBar";

import ProgressStrips from "@/components/ctos/ProgressStrips"


// stores
import { useUserStore, BackupType } from "@/features/auth/useAuthStore";
import {
  useGitStore,
  type GitStore,
} from "@/features/gitStats/hooks/useGitStore";
import {
  useWeatherStore,
  type WeatherStore,
} from "@/features/weather/hooks/useWeatherStore";
import {
  useTaskStore,
  type TaskStore,
} from "@/features/tasks/hooks/useTasksStore";
import { useToolsStore } from "@/features/tools/hooks/useToolsStore";
import { usePomodoroStore } from "@/features/pomodoro/hooks/pomodoroStore";

// functions
import { getCoords, isGitId, parseCoord } from "@/features/auth/profileFields";
import { ctosAlert, ctosPrompt } from "@/global/ctosAlert";
import { exportToClipboard, exportToFile, importBackup, chooseBackupFolder, isBackupDue, restoreLatestBackup } from "@/global/backup";
import { dateFormat, calculateDate } from "@/global/globalFunctions";
import { openExactAlarmSettings } from "@/global/exactAlarm";
import { APP_TAG } from "@/global/appInfo";
import { feedback } from "@/hooks/useFeedback";
import { bootMap } from "@/global/bootMap";
import { THEME_IDS, THEME_LABELS, readTheme, saveTheme, type ThemeId } from "@/global/theme";

import BackUpPickerSheet from "@/components/ctos/BackupPickerSheet"

// hooks
import useNotifications from "@/hooks/useNotifications";
import { useSettingsStore } from "@/hooks/useSettingsStore";


// style
import loginStyles from "@/features/auth/loginStyles";

// only Android 14+ has the "Alarms & reminders" switch
const hasAlarmSetting =
  Platform.OS === "android" && Number(Platform.Version) >= 34;

type Errors = { name?: string; git?: string; lat?: string; lon?: string };

// ───────────────────────────── screen ─────────────────────────────

const UserProfile = () => {
  const {
    username,
    userID,
    location,
    logOutUser,
    updateUser,
    BootOption,
    setIsAppBooted,
    isBootEnable,
    setIsBootEnable,
    updateBootOption,
    lastBackup,
    currentBackupType,
    updateBackupType,
    backupEvery,
    updateBackupEvery,
    rewindEvery,
    autoBackup,
    setAutoBackup,
    autoBackupFolder
  } = useUserStore(
    useShallow((st) => ({
      username: st.username,
      userID: st.userID,
      location: st.location,
      logOutUser: st.logOutUser,
      updateUser: st.updateUser,
      BootOption: st.BootOption,
      updateBootOption: st.updateBootOption,
      setIsAppBooted:st.setIsAppBooted,
      isBootEnable:st.isBootEnable, 
      setIsBootEnable:st.setIsBootEnable,
      lastBackup:st.lastBackup, 
      currentBackupType:st.currentBackupType,
      updateBackupType:st.updateBackupType,
      backupEvery:st.backupEvery, 
      updateBackupEvery:st.updateBackupEvery,
      rewindEvery:st.rewindEvery,
      autoBackup:st.autoBackup,
      setAutoBackup:st.setAutoBackup,
      autoBackupFolder:st.autoBackupFolder
    })),
  );
  const { gitStatData, fetchTime, expiresAt, gitInvalidate } = useGitStore(
    useShallow((state: GitStore) => ({
      gitInvalidate: state.invalidate,
      fetchTime: state.fetchedAt,
      expiresAt: state.expiresAt,
      gitStatData: state.gitStatData,
    })),
  );
  const weatherInvalidate = useWeatherStore(
    (state: WeatherStore) => state.invalidate,
  );
  const snippetCount = useToolsStore((st) => st.snippets.length);
  const sessions = usePomodoroStore((st) => st.completedSessions);
  const { tasks, tasksPurge } = useTaskStore(
    useShallow((state: TaskStore) => ({
      tasksPurge: state.clearAllTasks,
      tasks: state.tasks,
    })),
  );
  const { notify, cancelAll } = useNotifications();

  const [isEditMode, setIsEditMode] = useState(false);
  const [pulse, setPulse] = useState(0); // flashes the Operator panel corners after a save
  const haptics = useSettingsStore((st) => st.haptics);
  const setHaptics = useSettingsStore((st) => st.setHaptics);
  const [name, setName] = useState(username);
  const [newUserID, setNewUserID] = useState(userID);
  const [bootName, setBootName] = useState<string>(BootOption);
  const [latitude, setLatitude] = useState(String(location.latitude));
  const [longitude, setLongitude] = useState(String(location.longitude));
  const [errors, setErrors] = useState<Errors>({});
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [isEditingBackup, setIsEditingBackup] = useState(false);
  // the theme saved for the next start; it differs from ACTIVE_THEME until the app is restarted
  const [theme, setTheme] = useState<ThemeId>(readTheme);
  const themePending = theme !== ACTIVE_THEME;

  // every time editing starts, the fields show what is saved right now
  const startEdit = () => {
    setName(username);
    setNewUserID(userID);
    setLatitude(String(location.latitude));
    setLongitude(String(location.longitude));
    setErrors({});
    setIsEditMode(true);
  };

  const cancelEdit = () => {
    setErrors({});
    setIsEditMode(false);
  };

  const save = () => {
    const lat = parseCoord(latitude, 90);
    const lon = parseCoord(longitude, 180);
    const next: Errors = {};
    if (!name.trim()) next.name = "Name can't be empty";
    if (!isGitId(newUserID)) {
      next.git = newUserID.trim()
        ? "Not a valid GitHub username"
        : "GitHub username is required";
    }
    if (lat === null) next.lat = "Number from -90 to 90";
    if (lon === null) next.lon = "Number from -180 to 180";
    setErrors(next);
    // stay in edit mode so the user can fix it
    if (Object.keys(next).length > 0 || lat === null || lon === null) {
      feedback.error("CHECK THE FIELDS");
      return;
    }

    const id = newUserID.trim();
    const moved = lat !== location.latitude || lon !== location.longitude;
    updateUser(name.trim(), lat, lon, id);
    // cached weather / git data belongs to the old place and account
    if (moved) weatherInvalidate();
    if (id !== userID) gitInvalidate();
    setIsEditMode(false);
    setPulse((p) => p + 1);
    feedback.success("PROFILE SAVED");
  };

  const grabLocation = async () => {
    const coords = await getCoords();
    if (!coords) return;
    setLatitude(String(coords.latitude));
    setLongitude(String(coords.longitude));
    setErrors((e) => ({ ...e, lat: undefined, lon: undefined }));
  };

  const purgeTasks = () => {
    tasksPurge();
    cancelAll();
    feedback.warn("TASKS DELETED");
  };

  const confirmPurgeTasks = () => {
    feedback.warn();
    ctosAlert(
      "Delete all tasks?",
      "This deletes every task on this device.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Continue",
          style: "destructive",
          onPress: () =>
            ctosAlert(
              "Are you sure?",
              "This can't be undone. Export a backup first if you might need them.",
              [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Delete tasks",
                  style: "destructive",
                  onPress: purgeTasks,
                },
              ],
            ),
        },
      ],
    );
  };

  // tasks and cached weather / GitHub data. Profile, snippets and notes stay.
  const purgeAllData = () => {
    gitInvalidate();
    weatherInvalidate();
    purgeTasks();
  };

  const confirmReset = () => {
    feedback.warn();
    ctosAlert(
      "Reset tasks and cache?",
      "This deletes all tasks and the cached weather and GitHub data. Your profile, snippets and notes are kept.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Continue",
          style: "destructive",
          onPress: async () =>
           {
            const ok = await ctosPrompt("Delete tasks and cache?", "Type DELETE to confirm.", {
            destructive: true,
            okText: "Delete",
            validate: (t) => (t === "DELETE" ? undefined : "Type DELETE exactly"),
            });
            if (ok !== null) purgeAllData();
           }
        },
      ],
    );
  };

  // logging out wipes the tasks on this phone, so ask first
  const confirmLogOut = () =>
    ctosAlert(
      "Log out?",
      "This deletes all tasks and reminders on this phone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Log out",
          style: "destructive",
          onPress: () => {
            purgeAllData();
            logOutUser();
          },
        },
      ],
    );

  const avatar = gitStatData?.avatar_url;
  const bootChanged = bootName !== BootOption;

  const [index, setIndex] = useState(0);
  const routes = ["Profile", "Backup", "System"].map((tab) => {
    return { key: tab, label: tab };
  });
  const layout = useWindowDimensions();

  const Profile = () => {
    return (
      <>
        <Panel
          pulseKey={pulse}
          title="Operator"
          right={
            isEditMode ? (
              <Text style={globalStyles.sectionLabel}>EDITING</Text>
            ) : (
              <CtosPressable
                pressedStyle={{ opacity: 0.5 }}
                onPress={startEdit}
                hitSlop={10}
                accessibilityLabel="Edit profile"
              >
                <Ionicons
                  name="create-outline"
                  size={18}
                  color={Colors.primary}
                />
              </CtosPressable>
            )
          }
        >
          {isEditMode ? (
            <View style={{ gap: 14 }}>
              <Field
                label="User_Name"
                error={errors.name}
                placeholder="Name"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />

              <Field
                label="Git_ID"
                error={errors.git}
                placeholder="GitHub userID"
                value={newUserID}
                onChangeText={setNewUserID}
                autoCapitalize="none"
                autoCorrect={false}
              />

              <View style={s.pair}>
                <View style={s.flex}>
                  <Field
                    label="Latitude"
                    error={errors.lat}
                    placeholder="28.61"
                    value={latitude}
                    onChangeText={setLatitude}
                    keyboardType="numbers-and-punctuation"
                  />
                </View>
                <View style={s.flex}>
                  <Field
                    label="Longitude"
                    error={errors.lon}
                    placeholder="77.20"
                    value={longitude}
                    onChangeText={setLongitude}
                    keyboardType="numbers-and-punctuation"
                  />
                </View>
              </View>

              <Button variant="secondary" icon="location-outline" label="Use my location"
                onPress={grabLocation} />

              <ButtonRow>
                <Button style={s.flex} label="Save" onPress={save} />
                <Button variant="secondary" style={s.flex} label="Cancel" onPress={cancelEdit} />
              </ButtonRow>
            </View>
          ) : (
            <View style={{ gap: 6 }}>
              <InfoRow label="NAME" value={username || "—"} />
              <InfoRow label="GIT_ID" value={userID || "—"} />
              <InfoRow label="LATITUDE" value={String(location.latitude)} />
              <InfoRow label="LONGITUDE" value={String(location.longitude)} />
            </View>
          )}
        </Panel>
              <Panel
          title="Github"
          right={
            <Status tone={gitStatData ? "ok" : "err"}>
              {gitStatData ? "CONNECTED" : "OFFLINE"}
            </Status>
          }
        >
          <View style={{ gap: 6 }}>
            <InfoRow
              label="LAST_FETCH"
              value={
                fetchTime
                  ? dateFormat({ dateString: fetchTime, hasTime: true })
                  : "-"
              }
            />
            <InfoRow
              label="EXPIRES"
              value={
                expiresAt
                  ? dateFormat({ dateString: expiresAt, hasTime: true })
                  : "-"
              }
            />
          </View>
          <View style={{ marginTop: spacing.md }}>
            <Button variant="secondary" icon="refresh-outline" label="Refresh GitHub"
              onPress={gitInvalidate} />
          </View>
        </Panel>
      </>
    )
  }

  // backup tab - all settings related to backup and data
  const Backup = () => {
    const lastBackupTxt = lastBackup ?  dateFormat({ dateString: lastBackup, hasTime: true }) : "NO BACKUP";

    const calculateBackupDate = calculateDate(lastBackup);
    const dateNextDue = new Date (new Date(lastBackup).getTime() + backupEvery).toString();
    const calculateNextDue = calculateDate(dateNextDue);
    const folderName = autoBackupFolder ? decodeURIComponent(autoBackupFolder).split(/[:/]/).filter(Boolean).pop() : null;
    const isDue = isBackupDue({lastBackup, backupEvery});
    
    return (
      <>
        <Panel title="Backup" right={
          <Status tone={!isDue ? "ok" : "err"}>
            {!isDue ? "SAFE" : "BACKUP DUE"}
          </Status>
        }>
          <View style={{ gap: 8 }}>
            <CtosText style={globalStyles.textHeading}>
             {calculateBackupDate ? calculateBackupDate.msg : "0"}
            </CtosText>

            <Text style={globalStyles.textCaption}>
              LAST BACKUP · {lastBackupTxt}
            </Text>

            <ProgressStrips progressData={{stepCount: Math.floor(backupEvery / BackupType[currentBackupType]), doneCount:lastBackup
                ? Math.min(Math.floor(backupEvery / BackupType[currentBackupType]),
                Math.floor((Date.now() - new Date(lastBackup).getTime()) / BackupType[currentBackupType]))
                 : 0 }}/>

            <View style={{flexDirection:"row", justifyContent:"space-between"}}>
              <Text style={globalStyles.textCaption}>
                Next due {calculateNextDue ? calculateNextDue.msg : "-"}
              </Text>

              <Text style={globalStyles.textCaption}>
                Every {`${backupEvery / BackupType[currentBackupType]} ${currentBackupType}`}
              </Text>
            </View>
                  
            <ButtonRow>
              <Button icon="download-outline" style={s.flex} label="Backup Now"
                onPress={exportToFile} />              
            </ButtonRow>

            {autoBackupFolder ? (
              <ButtonRow style={{ gap: 10, marginVertical: 5 }}>
                <Button
                  variant="secondary"
                  icon="time-outline"
                  style={s.flex}
                  label="Restore latest"
                  onPress={restoreLatestBackup}
                />
              </ButtonRow>
            ) : null}
            </View>
        </Panel>

        <Panel title="Backup Options">
          <ButtonRow style={{gap:10, marginVertical:5}}>
            <Button  variant="secondary" icon="download-outline" style={s.flex} label="Export File" onPress={exportToFile} />
              <Button variant="secondary" icon="copy-outline" style={s.flex} label="Copy" doneLabel="Copied"
                onPress={exportToClipboard} />
          </ButtonRow>

          <ButtonRow style={{gap:10, marginVertical:5}}>
            <Button variant="secondary" icon="push-outline" style={s.flex} label="Import File" onPress={()=> importBackup("file")} />
              <Button variant="secondary" icon="clipboard-outline" style={s.flex} label="Paste" onPress={()=>
                importBackup("clipboard")} />
          </ButtonRow>          
        </Panel>

        <Panel title="Update Backup Duration">
          <ButtonRow style={{marginVertical:5}}>
            <Button icon="hourglass-outline" style = { s.flex } label = "Hour"
          onPress = {() => {
            updateBackupType("Hour");
            setIsEditingBackup(true);
          }} />
            < Button icon = "today-outline" style = { s.flex } label = "Day"
          onPress = {() => {
            updateBackupType("Day");
            setIsEditingBackup(true);
          }} />
            </ButtonRow>
        </Panel>

        <Panel title="Auto Backup" right={
            <Status tone={autoBackup ? "ok" : "err"}>
                {autoBackup ? "ENABLED" : "DISABLED"}
              </Status>
            }>

          <View style={{ gap: 8 }}>
            <InfoRow  label="Auto Backup"
              right={
                <Switch
                 value={autoBackup}
                 onValueChange={() => {
                   if (!autoBackup && !autoBackupFolder) { chooseBackupFolder(); return; }
                   setAutoBackup();
                   feedback.tap(); 
                 }}
                 trackColor={{ false: Colors.secondary, true: Colors.primary + "55" }}
                 thumbColor={autoBackup ? Colors.primary : Colors.textMuted}
                 accessibilityLabel="Auto Backup"
               />
              }>
            </InfoRow>

            <InfoRow
                label="BACKUP_FOLDER"
                left={
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexShrink: 1 }}>
                    <Ionicons name="folder-open-outline" size={iconSize.sm + 1} color={Colors.primary} />
                    <Text style={globalStyles.cardTitle} numberOfLines={1}>
                      {folderName ?? "NOT SET"}
                    </Text>
                  </View>
                }
                right={
                 <Button
                    variant="secondary"
                    size="sm"
                    label={autoBackupFolder ? "Change" : "Choose"}
                    onPress={() => chooseBackupFolder()}
                  />
                }
              />  

              <Text style={globalStyles.textCaption}>
                Saves the File when due
              </Text>            
          </View>
        </Panel>
      </>

    )
  }

  // core system related settings
  const System = () => {
    return (
      <>
      <Panel
        title="Theme"
        right={<Status tone={themePending ? "err" : "ok"}>{themePending ? "RESTART" : "ACTIVE"}</Status>}
      >
        <View style={{ gap: 8 }}>
          <View style={s.themeGrid}>
            {THEME_IDS.map((id) => {
              const pal = PALETTES[id];
              const picked = theme === id;
              return (
                <CtosPressable
                  key={id}
                  haptic="select"
                  onPress={() => {
                    setTheme(id);
                    saveTheme(id);
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: picked }}
                  accessibilityLabel={`${THEME_LABELS[id]} theme`}
                  style={[
                    s.themeTile,
                    { backgroundColor: pal.secondarySoft, borderColor: picked ? pal.primary : pal.border },
                  ]}
                >
                  <Text style={[s.themeName, { color: picked ? pal.primary : pal.textPrimary }]}>
                    {picked ? "✓ " : ""}
                    {THEME_LABELS[id]}
                  </Text>
                  <View style={s.themeBar}>
                    <View style={[s.themeSwatch, { backgroundColor: pal.primary }]} />
                    <View style={[s.themeSwatch, { backgroundColor: pal.surface, borderColor: pal.border }]} />
                    <View style={[s.themeSwatch, { backgroundColor: pal.border }]} />
                  </View>
                </CtosPressable>
              );
            })}
          </View>

          <Hint>
            {themePending
              ? `${THEME_LABELS[theme]} is saved. Close the app and open it again to use it.`
              : `Running ${THEME_LABELS[ACTIVE_THEME]}. A new theme starts after the app is restarted.`}
          </Hint>

          {themePending ? (
            <CtosItem baseDelay={0}>
              <Button
                label="Restart to apply"
                icon="power-outline"
                onPress={() => {
                  feedback.success("CLOSING, OPEN THE APP AGAIN");
                  setTimeout(() => BackHandler.exitApp(), 700);
                }}
              />
            </CtosItem>
          ) : null}
        </View>
      </Panel>

      <Panel
        title="Boot"
        right={
          <Status tone={isBootEnable ? "ok" : "err"}>
            {isBootEnable ? "ENABLED" : "DISABLED"}
          </Status>
        }
      >
        <View style={{ gap: 8 }}>
          <InfoRow label="ACTIVE_SCREEN" value={BootOption} />

          <Block title="BOOT_SCREEN">
            <ChipRow>
              {Object.keys(bootMap).map((key) => (
                <Chip
                  key={key}
                  label={key}
                  selected={bootName === key}
                  onPress={() => setBootName(key)}
                />
              ))}
            </ChipRow>
          </Block>

        {bootChanged ? (
          <CtosItem baseDelay={0}>
            <Button
              label="Use this boot screen"
              onPress={() => {
                updateBootOption(bootName);
                feedback.success("BOOT SCREEN SET");
              }}
            />
          </CtosItem>
        ) : null}

          <Button
            variant="secondary"
            icon="power-outline"
            label={`Turn ${isBootEnable ? "OFF" : "ON"} boot screen`}
            onPress={() => {
              setIsAppBooted();
              setIsBootEnable();
            }}
          />
        </View>
      </Panel>

        {/* feedback */}
        <Panel title="feedback">
          <InfoRow label="HAPTICS" right={ 
            <Switch value={haptics} onValueChange={(on)=> {
              setHaptics(on);
              if (on) feedback.tap(); // a sample, so you feel what it does
              }}
              trackColor={{ false: Colors.secondary, true: Colors.primary + "55" }}
              thumbColor={haptics ? Colors.primary : Colors.textMuted}
              accessibilityLabel="Haptics"
              />
            }
          />
        </Panel>

        {/* system */}
        {hasAlarmSetting ? (
          <Panel title="Reminders">
            <View style={{ gap: 8 }}>
              <Hint>
                Allow "Alarms & reminders" so task reminders arrive on the minute,
                not a few minutes late.
              </Hint>

              <ButtonRow>
                <Button
                  variant="secondary"
                  icon="settings-outline"
                  style={s.flex}
                  label="Open Settings"
                  onPress={() => openExactAlarmSettings()}
                />
                <Button
                  variant="secondary"
                  icon="notifications-outline"
                  style={s.flex}
                  label="Test"
                  doneLabel="Sent"
                  onPress={() => notify({ title: "Test", body: "Testing notification" })}
                />
              </ButtonRow>
            </View>
          </Panel>
        ) : null}

        {/* danger */}
        <Panel
          title="Danger_Zone"
          style={{ borderTopColor: Colors.danger, ...glowDangerBase }}
          titleStyle={{ color: Colors.danger }}
          isDanger={true}
        >
          <View style={{ gap: 8 }}>
            <Block
              title="PURGE_DATA"
              style={{ borderLeftColor: hudDNG.edge }}
              hint="Deletes tasks. Reset also clears the weather and GitHub cache."
            >
              <ButtonRow>
                <Button variant="danger" style={s.flex} label="Tasks" onPress={confirmPurgeTasks} />
                <Button variant="danger" style={s.flex} label="Reset" onPress={confirmReset} />
              </ButtonRow>
            </Block>
            <Block
              title="USER_SESSION"
              style={{ borderLeftColor: hudDNG.edge }}
              hint="Logging out also deletes your tasks."
            >
              <Button variant="dangerLine" label="Log Out" onPress={confirmLogOut} />
            </Block>
          </View>
        </Panel>
        </>
    )
  }

  const scene = (body: React.ReactNode) => (
    <ScrollView
      contentContainerStyle={{ paddingTop: 5, paddingHorizontal:18, gap: 18, paddingBottom: 72 }}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      {body}
    </ScrollView>
  );

  const renderScene = ({ route }: { route: { key: string } }) => {
    switch (route.key) {
      case "Profile": return scene(Profile());
      case "Backup":  return scene(Backup());
      default:        return scene(System());
    }
  };

  return (
    <CtosScreen nav>
      <View style={globalStyles.header}>
        <Text style={globalStyles.sectionLabel}>{`${APP_TAG}Main`}</Text>
        <View style={[globalStyles.cardHead, { marginTop: 6 }]}>
          <CtosText style={globalStyles.textHeading}>USER PROFILE</CtosText>
        </View>
      </View>

      <Panel style={{ margin: 18, gap: 10,}}>
        <View style={s.idRow}>
            <View style={s.avatar}>
              {avatar && !avatarFailed ? (
                <>
                <Image
                  source={{ uri: avatar }}
                  style={s.avatarImg}
                  onError={() => setAvatarFailed(true)}
                />
                <Corners />
                
                </>
              ) : (
                <Text style={loginStyles.logoTxt}>
                  {(username.trim()[0] ?? ">").toUpperCase()}
                </Text>
              )}
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <CtosText style={globalStyles.textTitle}>
                {username || "—"}
              </CtosText>
              <Text style={[globalStyles.textSmall, { color: Colors.primary }]}>
                {userID ? `@${userID}` : "no github id"}
              </Text>
              <Text style={globalStyles.textMuted}>
                v{Constants.expoConfig?.version ?? "1.0.0"}
              </Text>
            </View>
        </View>
        <View style={s.statRow}>
            <StatTile label="TASKS" value={tasks.length} />
            <StatTile label="SNIPPETS" value={snippetCount} />
            <StatTile label="SESSIONS" value={sessions} />
          </View>
      </Panel>

      <TabView
        navigationState={{ index, routes }}
         lazy
         renderScene={renderScene}
         onIndexChange={setIndex}
         initialLayout={{ width: layout.width }}
         renderTabBar={(props) => (
           <View>
             <TabBar
               tabs={routes}
               index={props.navigationState.index}
               onChange={(i) => props.jumpTo(routes[i].key)}
             />
           </View>
         )}
         />

      {
        isEditingBackup && 
        <BackUpPickerSheet  
          onCancel={() => setIsEditingBackup(false)}
          onSet={(h) => {
            updateBackupEvery(h * BackupType[currentBackupType]);
            setIsEditingBackup(false);
          }}/>
      }
    </CtosScreen>
  );
};

export default UserProfile;

const s = StyleSheet.create({
  idRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  avatar: {
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colors.secondarySoft,
    backgroundColor: Colors.secondarySoft,
    overflow: "hidden",
  },
  avatarImg: { width: "100%", height: "100%" },
  statRow: { flexDirection: "row", gap: 8},
  flex: { flex: 1 },
  pair: { flexDirection: "row", gap: 10 },
  themeGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  themeTile: { width: "48%", flexGrow: 1, borderWidth: 1, padding: 10, gap: 8 },
  themeName: { fontFamily: Typography.primary_bold, fontSize: 12, letterSpacing: 1.5 },
  themeBar: { flexDirection: "row", gap: 3 },
  themeSwatch: { flex: 1, height: 8, borderWidth: 1, borderColor: "transparent" },
  switchRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});
