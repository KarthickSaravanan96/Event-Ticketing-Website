import React, { useState } from 'react';
import axios from 'axios';

const SignupDebug: React.FC = () => {
    const [result, setResult] = useState<string>('');
    const [loading, setLoading] = useState(false);

    const testSignup = async () => {
        setLoading(true);
        setResult('');
        
        try {
            const timestamp = Date.now();
            const testData = {
                firstName: 'DebugTest',
                lastName: 'User',
                email: `debugtest${timestamp}@example.com`,
                password: 'TestPassword123'
            };

            console.log('Testing signup with:', { ...testData, password: '[REDACTED]' });

            const response = await axios.post('http://localhost:5000/api/auth/signup', testData, {
                headers: {
                    'Content-Type': 'application/json',
                },
                timeout: 10000
            });

            console.log('Signup success:', response.data);
            setResult(`SUCCESS: User created with token: ${response.data.token?.substring(0, 20)}...`);
        } catch (error: any) {
            console.error('Signup failed:', error);
            
            if (error.response) {
                console.error('Response data:', error.response.data);
                console.error('Response status:', error.response.status);
                setResult(`ERROR (${error.response.status}): ${JSON.stringify(error.response.data, null, 2)}`);
            } else if (error.request) {
                console.error('Request failed:', error.request);
                setResult(`NETWORK ERROR: No response received. Check if backend is running.`);
            } else {
                console.error('Error:', error.message);
                setResult(`UNKNOWN ERROR: ${error.message}`);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ 
            padding: '20px', 
            margin: '20px', 
            border: '2px solid #ccc', 
            borderRadius: '8px',
            backgroundColor: '#f9f9f9'
        }}>
            <h3>🔧 Signup API Debug Test</h3>
            <p>This will test the signup API directly from the frontend.</p>
            
            <button 
                onClick={testSignup} 
                disabled={loading}
                style={{
                    padding: '10px 20px',
                    backgroundColor: loading ? '#ccc' : '#007bff',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: loading ? 'not-allowed' : 'pointer'
                }}
            >
                {loading ? 'Testing...' : 'Test Signup API'}
            </button>

            {result && (
                <div style={{ 
                    marginTop: '15px', 
                    padding: '10px', 
                    backgroundColor: result.startsWith('SUCCESS') ? '#d4edda' : '#f8d7da',
                    border: `1px solid ${result.startsWith('SUCCESS') ? '#c3e6cb' : '#f5c6cb'}`,
                    borderRadius: '4px',
                    fontFamily: 'monospace',
                    fontSize: '12px',
                    whiteSpace: 'pre-wrap'
                }}>
                    {result}
                </div>
            )}
        </div>
    );
};

export default SignupDebug;