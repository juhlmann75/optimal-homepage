import {ToggleSwitch} from "flowbite-react";
import {setEnabled, useFeatures} from "../lib/features";

export default function FeatureOptions() {
    const features = useFeatures();

    if (!features) {
        return null;
    }

    return (
        <div>
            <ul>
                {features.map((feature) => (
                    <li key={feature.key} className="p-2">
                        <ToggleSwitch
                            checked={feature.enabled}
                            label={feature.name}
                            onChange={(enabled) => setEnabled(feature.key, enabled)}
                        />
                    </li>
                ))}
            </ul>
        </div>
    )
}
