import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F9FC] dark:bg-[#0B0D14] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#FFFFFF] dark:bg-[#121521] border border-[#E8EAF0] dark:border-[#23283B] rounded-2xl p-6 text-center space-y-4">
            <h1 className="font-display text-lg font-bold text-[#171923] dark:text-[#F1F5F9]">
              Something went wrong
            </h1>
            <p className="text-sm text-[#737B8C] dark:text-[#94A3B8]">{this.state.errorMessage}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-xl bg-[#5146E5] text-white text-sm font-semibold"
            >
              Reload SkillSwap
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
