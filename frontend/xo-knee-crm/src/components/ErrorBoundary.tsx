import React, { ReactNode, ErrorInfo } from 'react';
import { Box, Paper, Typography, Container } from '@mui/material';
import { Button } from '@xo-knee/shared';
import { AlertCircle, Home, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

/**
 * Error Boundary Component
 * Catches errors in child components and displays user-friendly error UI
 */
class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', _error, errorInfo);
    this.setState({
      error: _error,
      errorInfo
    });
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    });
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <Container maxWidth="md" sx={{ py: 8 }}>
          <Paper sx={{ p: 4, textAlign: 'center', backgroundColor: '#fff3cd' }}>
            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
              <AlertCircle size={48} color="#856404" />
            </Box>

            <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 2, color: '#856404' }}>
              Oops! Something went wrong
            </Typography>

            <Typography variant="body1" sx={{ mb: 3, color: '#856404' }}>
              We encountered an error while processing your request. Please try again or contact support if the problem persists.
            </Typography>

            {process.env.NODE_ENV === 'development' && this.state.error && (
              <Paper sx={{ p: 2, mb: 3, backgroundColor: '#f8d7da', textAlign: 'left' }}>
                <Typography variant="caption" sx={{ fontFamily: 'monospace', color: '#721c24' }}>
                  <strong>Error:</strong> {this.state.error.toString()}
                </Typography>
              </Paper>
            )}

            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
              <Button
                variant="contained"
                startIcon={<RotateCcw size={20} />}
                onClick={this.handleReset}
              >
                Try Again
              </Button>
              <Button
                variant="outlined"
                startIcon={<Home size={20} />}
                onClick={this.handleGoHome}
              >
                Go to Home
              </Button>
            </Box>
          </Paper>
        </Container>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
