import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        this.setState({ errorInfo });
        console.error("[UI Error Boundary Caught]:", error, errorInfo?.componentStack);
    }

    resetBoundary = () => {
        this.setState({ hasError: false, error: null, errorInfo: null });
        window.location.hash = '/'; // basic routing reset prevention
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-[60vh] flex flex-col items-center justify-center p-4 text-center w-full">
                    <div className="bg-red-900/10 border border-red-500/20 p-8 rounded-2xl max-w-lg w-full backdrop-blur-md shadow-[0_0_30px_rgba(220,38,38,0.1)]">
                        <div className="text-5xl mb-4">⚠️</div>
                        <h2 className="text-2xl font-bold text-red-400 mb-2">Display Error</h2>
                        <p className="text-red-300/80 mb-6 text-sm">
                            A severe layout error occurred. We've protected your session.
                        </p>
                        <div className="flex gap-4 w-full">
                            <button 
                                onClick={this.resetBoundary}
                                className="flex-1 py-3 px-4 bg-gray-800 hover:bg-gray-700 text-white font-medium rounded-xl transition-colors duration-200"
                            >
                                Try Again
                            </button>
                            <button 
                                onClick={() => window.location.reload()}
                                className="flex-1 py-3 px-4 bg-red-600 hover:bg-red-500 text-white font-medium rounded-xl transition-colors duration-200 shadow-lg"
                            >
                                Reload App
                            </button>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children; 
    }
}

export default ErrorBoundary;
