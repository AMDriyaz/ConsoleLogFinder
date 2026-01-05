export interface ConsoleErrorData {
    type: 'runtime' | 'warning' | 'network' | 'cors' | 'resource';
    message: string;
    suggestion?: string;
    severity: 'error' | 'warning' | 'info';
}

export function categorizeError(message: string, source: string): ConsoleErrorData {
    let category: ConsoleErrorData['type'] = 'runtime';
    let severity: ConsoleErrorData['severity'] = 'error';
    let suggestion = '';

    const lowerMsg = message.toLowerCase();

    // Basic Categorization
    if (source === 'warning' || lowerMsg.includes('warning')) {
        category = 'warning';
        severity = 'warning';
    } else if (source === 'network' || lowerMsg.includes('net::') || lowerMsg.includes('failed to load resource')) {
        category = 'network';
        if (lowerMsg.includes('404')) {
            category = 'resource';
            suggestion = 'Check if the asset path exists and is correct.';
        } else if (lowerMsg.includes('500')) {
            suggestion = 'Server error. Check server logs.';
        } else if (lowerMsg.includes('timeout')) {
            suggestion = 'Optimize resource size or check server latency.';
        }
    } else if (lowerMsg.includes('cors') || lowerMsg.includes('access-control-allow-origin')) {
        category = 'cors';
        suggestion = 'Add CORS headers (Access-Control-Allow-Origin) to the server response.';
    }

    // JS Runtime Errors
    if (lowerMsg.includes('referenceerror')) {
        category = 'runtime';
        suggestion = 'Ensure the variable is declared before use (let/const/var).';
    } else if (lowerMsg.includes('typeerror')) {
        category = 'runtime';
        suggestion = 'Check for null/undefined values before accessing properties.';
    } else if (lowerMsg.includes('syntaxerror')) {
        category = 'runtime';
        suggestion = 'Fix syntax errors in your JavaScript code.';
    } else if (lowerMsg.includes('securityerror')) {
        category = 'cors'; // Often related to security/CORS
        suggestion = 'Check security policies and cross-origin restrictions.';
    }

    // Default suggestions
    if (!suggestion) {
        if (category === 'resource') suggestion = 'Verify the resource URL.';
        if (category === 'network') suggestion = 'Check network connectivity and server status.';
        if (category === 'warning') suggestion = 'Review the warning and update deprecated APIs if necessary.';
        if (category === 'runtime') suggestion = 'Debug the script to fix the runtime exception.';
    }

    return {
        type: category,
        message,
        suggestion,
        severity
    };
}
