import { useState } from 'react'
import api from '../services/api'

const CSVImport = ({ onImportComplete }) => {
    const [showModal, setShowModal] = useState(false)

    const [stage, setStage] = useState('upload')

    const [csvText, setCsvText] = useState('')

    const [headers, setHeaders] = useState([])

    const [columnMap, setColumnMap] = useState({
        date: '',
        amount: '',
        description: '',
        category: ''
    })

    const [result, setResult] = useState(null)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleFileChange = (e) => {
        const file = e.target.files[0]
        if (!file) return

        const reader = new FileReader()

        reader.onload = (event) => {
            const text = event.target.result
            setCsvText(text)

            const firstLine = text.split('\n')[0]
            const detectedHeaders = firstLine.split(',').map(h =>
                h.trim().replace(/^"|"$/g, '')
            )
            setHeaders(detectedHeaders)

            const autoMap = { date: '', amount: '', description: '', category: '' }
            detectedHeaders.forEach(h => {
                const lower = h.toLowerCase()
                if (lower.includes('date')) autoMap.date = h
                if (lower.includes('amount') || lower.includes('debit') || lower.includes('credit')) autoMap.amount = h
                if (lower.includes('desc') || lower.includes('merchant') || lower.includes('name')) autoMap.description = h
                if (lower.includes('categ') || lower.includes('type')) autoMap.category = h
            })
            setColumnMap(autoMap)

            setStage('map')
        }

        reader.readAsText(file)
    }

    const handleMapChange = (e) => {
        setColumnMap({ ...columnMap, [e.target.name]: e.target.value })
    }

    const handleImport = async () => {
        if (!columnMap.date || !columnMap.amount) {
            setError('You must map at least the Date and Amount columns.')
            return
        }

        setLoading(true)
        setError('')

        try {
            const response = await api.post('/import', { csvText, columnMap })
            setResult(response.data)
            setStage('done')
            onImportComplete()
        } catch (err) {
            setError(err.response?.data?.error || 'Import failed.')
        } finally {
            setLoading(false)
        }
    }

    const handleClose = () => {
        setShowModal(false)
        setStage('upload')
        setCsvText('')
        setHeaders([])
        setColumnMap({ date: '', amount: '', description: '', category: '' })
        setResult(null)
        setError('')
    }

    return (
        <>
            <button
                onClick={() => setShowModal(true)}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-sm"
            >
                Import CSV
            </button>

            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-lg">

                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-semibold">Import Transactions from CSV</h2>
                            <button onClick={handleClose} className="text-gray-500 hover:text-gray-700 text-xl">✕</button>
                        </div>

                        {stage === 'upload' && (
                            <div>
                                <p className="text-sm text-gray-600 mb-4">
                                    Export a CSV from your bank and upload it here. Most banks support CSV export
                                    from their transaction history page.
                                </p>
                                <label className="block w-full border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-400">
                                    <span className="text-gray-500">Click to select a CSV file</span>
                                    <input
                                        type="file"
                                        accept=".csv"
                                        onChange={handleFileChange}
                                        className="hidden"
                                    />
                                </label>
                            </div>
                        )}

                        {stage === 'map' && (
                            <div>
                                <p className="text-sm text-gray-600 mb-4">
                                    Match your CSV columns to the fields below. We've tried to auto-detect them —
                                    correct any that look wrong.
                                </p>

                                <div className="space-y-3">
                                    {[
                                        { key: 'date', label: 'Date Column *', required: true },
                                        { key: 'amount', label: 'Amount Column *', required: true },
                                        { key: 'description', label: 'Description Column', required: false },
                                        { key: 'category', label: 'Category Column', required: false }
                                    ].map(field => (
                                        <div key={field.key} className="flex items-center gap-4">
                                            <label className="w-40 text-sm font-medium">{field.label}</label>
                                            <select
                                                name={field.key}
                                                value={columnMap[field.key]}
                                                onChange={handleMapChange}
                                                className="flex-1 border rounded px-3 py-2 text-sm"
                                            >
                                                <option value="">-- Not mapped --</option>
                                                {headers.map(h => (
                                                    <option key={h} value={h}>{h}</option>
                                                ))}
                                            </select>
                                        </div>
                                    ))}
                                </div>

                                {error && (
                                    <p className="text-red-600 text-sm mt-3">{error}</p>
                                )}

                                <div className="flex gap-3 mt-6">
                                    <button
                                        onClick={() => setStage('upload')}
                                        className="px-4 py-2 border rounded hover:bg-gray-50"
                                    >
                                        Back
                                    </button>
                                    <button
                                        onClick={handleImport}
                                        disabled={loading}
                                        className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                                    >
                                        {loading ? 'Importing...' : 'Import Transactions'}
                                    </button>
                                </div>
                            </div>
                        )}

                        {stage === 'done' && result && (
                            <div className="text-center py-4">
                                <div className="text-green-500 text-5xl mb-4">✓</div>
                                <p className="text-lg font-semibold">{result.message}</p>
                                <p className="text-gray-500 text-sm mt-1">
                                    Your transactions have been added to your dashboard.
                                </p>
                                <button
                                    onClick={handleClose}
                                    className="mt-6 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
                                >
                                    Done
                                </button>
                            </div>
                        )}

                    </div>
                </div>
            )}
        </>
    )
}

export default CSVImport