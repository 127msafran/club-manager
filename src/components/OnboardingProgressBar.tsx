import {View} from "react-native";
import {darkColors} from "@/lib/theme";

interface OnboardingProgressBarProps {
    step: number;
    steps: number;
    height: number;
    color: string;
}

export default function OnboardingProgressBar(props: OnboardingProgressBarProps) {
    const cornerRadius = props.height / 2;

    return (
        <View style={{height: props.height, backgroundColor: darkColors.surface, borderRadius: cornerRadius, overflow: 'hidden'}}>
            <View
                style={{
                    height: props.height,
                    backgroundColor: props.color,
                    width: `${(props.step / props.steps) * 100}%`,
                    borderRadius: cornerRadius,
                }}
            />
        </View>
    )
}
