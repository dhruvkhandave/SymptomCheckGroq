'use client'

import { useState } from 'react'
import axios from 'axios'
import jsPDF from 'jspdf'

interface SymptomData {
  symptom: string[]
  severity: 'mild' | 'moderate' | 'severe'
  duration: string
  possible_conditions: string[]
  recommended_action: string
}

export default function Home() {
  const [symptomText, setSymptomText] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<SymptomData | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const response = await axios.post('http://localhost:5001/api/process-symptoms', {
        symptomText,
      })

      if (response.data.success) {
        setResult(response.data.data)
      } else {
        setError('Failed to process symptoms')
      }
    } catch (err: any) {
      console.error('Error:', err)
      setError(err.response?.data?.error || 'Failed to process symptoms. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadPDF = () => {
    if (!result) return

    const doc = new jsPDF()
    const pageWidth = doc.internal.pageSize.getWidth()
    const margin = 20
    let yPosition = margin

    // Title
    doc.setFontSize(18)
    doc.text('Symptom Analysis Report', margin, yPosition)
    yPosition += 15

    // Symptoms
    doc.setFontSize(14)
    doc.text('Symptoms:', margin, yPosition)
    yPosition += 8
    doc.setFontSize(11)
    result.symptom.forEach((symptom, index) => {
      if (yPosition > 280) {
        doc.addPage()
        yPosition = margin
      }
      doc.text(`${index + 1}. ${symptom}`, margin + 5, yPosition)
      yPosition += 7
    })
    yPosition += 5

    // Severity
    if (yPosition > 280) {
      doc.addPage()
      yPosition = margin
    }
    doc.setFontSize(14)
    doc.text('Severity:', margin, yPosition)
    yPosition += 8
    doc.setFontSize(11)
    doc.text(result.severity.charAt(0).toUpperCase() + result.severity.slice(1), margin + 5, yPosition)
    yPosition += 10

    // Duration
    if (yPosition > 280) {
      doc.addPage()
      yPosition = margin
    }
    doc.setFontSize(14)
    doc.text('Duration:', margin, yPosition)
    yPosition += 8
    doc.setFontSize(11)
    doc.text(result.duration, margin + 5, yPosition)
    yPosition += 10

    // Possible Conditions
    if (yPosition > 280) {
      doc.addPage()
      yPosition = margin
    }
    doc.setFontSize(14)
    doc.text('Possible Conditions:', margin, yPosition)
    yPosition += 8
    doc.setFontSize(11)
    result.possible_conditions.forEach((condition, index) => {
      if (yPosition > 280) {
        doc.addPage()
        yPosition = margin
      }
      doc.text(`${index + 1}. ${condition}`, margin + 5, yPosition)
      yPosition += 7
    })
    yPosition += 5

    // Recommended Action
    if (yPosition > 280) {
      doc.addPage()
      yPosition = margin
    }
    doc.setFontSize(14)
    doc.text('Recommended Action:', margin, yPosition)
    yPosition += 8
    doc.setFontSize(11)
    const splitText = doc.splitTextToSize(result.recommended_action, pageWidth - 2 * margin - 10)
    splitText.forEach((line: string) => {
      if (yPosition > 280) {
        doc.addPage()
        yPosition = margin
      }
      doc.text(line, margin + 5, yPosition)
      yPosition += 7
    })

    // Footer
    const totalPages = doc.getNumberOfPages()
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i)
      doc.setFontSize(8)
      doc.text(
        `Generated on ${new Date().toLocaleString()}`,
        pageWidth - margin - 50,
        doc.internal.pageSize.getHeight() - 10
      )
    }

    doc.save('symptom-analysis-report.pdf')
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'mild':
        return 'bg-green-100 text-green-800 border-green-300'
      case 'moderate':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300'
      case 'severe':
        return 'bg-red-100 text-red-800 border-red-300'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300'
    }
  }

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Healthcare Symptom Analyzer
          </h1>
          <p className="text-gray-600">
            Enter your symptoms and get AI-powered structured analysis
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="symptoms" className="block text-sm font-medium text-gray-700 mb-2">
                Describe your symptoms or medical concerns
              </label>
              <textarea
                id="symptoms"
                rows={6}
                value={symptomText}
                onChange={(e) => setSymptomText(e.target.value)}
                placeholder="e.g., I've been experiencing headaches for the past 3 days, along with nausea and sensitivity to light..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading || !symptomText.trim()}
              className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Processing Symptoms...' : 'Process Symptoms'}
            </button>
          </form>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {result && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Analysis Results</h2>
              <button
                onClick={handleDownloadPDF}
                className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
              >
                Download PDF
              </button>
            </div>

            <div className="space-y-6">
              {/* Symptoms */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Symptoms</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-700">
                  {result.symptom.map((symptom, index) => (
                    <li key={index}>{symptom}</li>
                  ))}
                </ul>
              </div>

              {/* Severity and Duration */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Severity</h3>
                  <span
                    className={`inline-block px-4 py-2 rounded-lg border font-semibold ${getSeverityColor(
                      result.severity
                    )}`}
                  >
                    {result.severity.charAt(0).toUpperCase() + result.severity.slice(1)}
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Duration</h3>
                  <p className="text-gray-700">{result.duration}</p>
                </div>
              </div>

              {/* Possible Conditions */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Possible Conditions</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-700">
                  {result.possible_conditions.map((condition, index) => (
                    <li key={index}>{condition}</li>
                  ))}
                </ul>
              </div>

              {/* Recommended Action */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Recommended Action</h3>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-gray-800 leading-relaxed">{result.recommended_action}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

