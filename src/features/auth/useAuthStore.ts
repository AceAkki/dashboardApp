import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";


import {defaultBootKey} from "@/global/bootMap";
import {HOUR, DAY} from "@/global/appInfo";
import { userKey } from "../../global/storageKeys";

export type userType = {
  username: string;
  userID: string;
  backgroundURL: string;
  isAppBooted:boolean;
  isBootEnable:boolean;
  BootOption: string;
  themeType: "light" | "dark";
  location: { latitude: number; longitude: number };

  lastBackup:string;

  currentBackupType:backUpKEY;
  backupEvery:number;
  lastReminded:number;
  rewindEvery:number;

  autoBackup:boolean;
  autoBackupFolder:string | null;
  
};

export const BackupType = {
  Hour : HOUR,
  Day : DAY
}
type backUpKEY = keyof typeof BackupType;
const backupTypes = Object.keys(BackupType) as backUpKEY[];
const defaultBackupType = backupTypes[1];

const initialState: userType = {
  username: "",
  userID: "",
  backgroundURL: "",
  isAppBooted:false,
  isBootEnable:false,
  BootOption:defaultBootKey,
  themeType: "light",
  location: { latitude: 0, longitude: 0 },

  lastBackup: "",
  currentBackupType: defaultBackupType,
  backupEvery: 7 * BackupType[defaultBackupType],
  lastReminded:0,
  rewindEvery: BackupType[defaultBackupType],

  autoBackup: false,
  autoBackupFolder: null,
};

interface UserStore extends userType {
  updateUser: (
    name: string,
    latitude: number,
    longitude: number,
    userID: string,
  ) => void;
  setIsAppBooted:()=> void;
  setIsBootEnable:()=> void;
  updateBootOption: (option:string) => void;
  updateThemeType: () => void;
  updateBackground: (url: string) => void;
  logOutUser: () => void;

  updateLastBackup: (dateString:string) => void;
  updateBackupType:(type:backUpKEY) => void,
  updateBackupEvery:(day:number) => void;
  setLastReminded:(num:number) => void;

  setAutoBackup: () => void;
  setAutoBackupFolder: (path:string) => void;
}

export const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      ...initialState,
      updateUser: (name, latitude, longitude, userID) =>
        set(() => ({
          username: name,
          location: { latitude, longitude },
          userID: userID,
        })),
      setIsAppBooted: () => set((state) => ({isAppBooted: !state.isAppBooted})),
      setIsBootEnable: () => set((state) => ({isBootEnable: !state.isBootEnable})),
      updateBootOption: (option) => set(()=> ({BootOption:option})),
      updateThemeType: () =>
        set((state) => ({
          themeType: state.themeType === "dark" ? "light" : "dark",
        })),
      updateBackground: (url) => set(() => ({ backgroundURL: url })),
      logOutUser: () => set(initialState),

      updateLastBackup: (dateString)=> set(()=> ({lastBackup:dateString})),
      updateBackupType: (type) => set(() => ({currentBackupType:type})),
      updateBackupEvery:(number) => set(() => ({backupEvery:number})),
      setLastReminded:(num) => set(() => ({lastReminded:num})),
      
      setAutoBackup: () => set((state) => ({autoBackup: !state.autoBackup})),
      setAutoBackupFolder: (path)=> set(()=> ({autoBackupFolder:path}))
    }),
    {
      name: userKey,
      storage: createJSONStorage(() => AsyncStorage),
      partialize:({isAppBooted, ...persistStore}) => ({...persistStore})
    },
  ),
);
