import { useState } from 'react'
import api from '../services/api'

const AIReport = () => {
    const [report, setReport] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [showReport, setShowReport] = useState(false)

    const handleGenerateReport = async () => {
        setLoading(true)
        setError('')
        setReport('')
        setShowReport(true)

        try {
            const response = await api.post('/report')
            setReport(response.data.report)
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to generate report.')
        } finally {
            setLoading(false)
        }
    }

    const formatReport = (text) => {
        return text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/^### (.*)/gm, '<h3 class="text-lg font-bold mt-4 mb-2">$1</h3>')
            .replace(/^## (.*)/gm, '<h2 class="text-xl font-bold mt-5 mb-2">$1</h2>')
            .replace(/^\d+\. (.*)/gm, '<p class="ml-4 mb-2">• $1</p>')
            .replace(/\n/g, '<br />')
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow mb-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-xl font-semibold">AI Financial Report</h2>
                    <p className="text-sm text-gray-500 mt-1">
                        Get a personalized analysis and recommendations based on your data
                    </p>
                </div>
                <button
                    onClick={handleGenerateReport}
                    disabled={loading}
                    className="bg-purple-600 text-white px-5 py-2 rounded hover:bg-purple-700 disabled:opacity-50 flex items-center gap-2"
                >
                    {loading ? (
                        <>
                            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                            </svg>
                            Generating...
                        </>
                    ) : (
                        'Generate Report'
                    )}
                </button>
            </div>

            {showReport && (
                <div className="mt-6">
                    {loading && (
                        <div className="text-center py-8 text-gray-500">
                            <p>Analyzing your financial data...</p>
                            <p className="text-sm mt-1">This usually takes 5–10 seconds</p>
                        </div>
                    )}

                    {error && (
                        <div className="bg-red-100 text-red-700 p-4 rounded">
                            {error}
                        </div>
                    )}

                    {report && (
                        <div
                            className="prose max-w-none text-gray-800 leading-relaxed"
                            dangerouslySetInnerHTML={{ __html: formatReport(report) }}
                        />
                    )}
                </div>
            )}
        </div>
    )
}

export default AIReport