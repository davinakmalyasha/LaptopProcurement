import './styles/index.css';
import { ToastProvider } from './components/Toast';
import AppRouter from './router/AppRouter';

export default function App() {
    return (
        <ToastProvider>
            <AppRouter />
        </ToastProvider>
    );
}
