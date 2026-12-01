import {View} from "react-native";
import {Colors} from "@/constants/Colors"

const ProgressStrips = ({progressData}:{progressData: {stepCount:number, doneCount:number}}) => {
    const allSteps = Array.from(Array(progressData.stepCount)).map((__, i) => {
        const viewColor = progressData.doneCount > i ?  Colors.success : Colors.background;
        const viewBorderColor = progressData.doneCount > i ?  Colors.success : Colors.border;
        return (
        <View
            key={i+viewColor + viewBorderColor}
            style={
            {height:10, 
            flex:1,
            backgroundColor: viewColor, 
            borderWidth:2, 
            borderColor:viewBorderColor}}
            >

        </View>)
      })
     return (
        <View style={{flexDirection:"row", gap:5}}>
            {allSteps}
        </View>)
}

export default ProgressStrips;