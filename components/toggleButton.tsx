import { useTheme } from 'next-themes';
import {useHasMounted} from '../lib/useHasMounted';

const ToggleButton: React.FunctionComponent = () => {
    const mounted = useHasMounted();
    const { theme, setTheme } = useTheme();

    if (!mounted) return null;

    return (
        <div className="flex items-center justify-center m-4">
            <button
                type="button"
                aria-label="Light and Dark Mode Toggle Button"
				className="inline-flex items-center px-3 py-2 rounded scale-200 hover:scale-175 duration-500"
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
                {theme === 'light' ? '☀️' : '🌙'}
            </button>
        </div>
    );
};

export default ToggleButton;