const express = require('express');
const cors = require('cors');
const OpenAI = require('openai');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5001;

// ============================================
// API KEY VALIDATION - CRITICAL SECURITY CHECK
// ============================================
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const GROQ_API_KEY = process.env.GROQ_API_KEY; // For future use

// Validate that at least one API key is provided
if (!OPENAI_API_KEY && !GROQ_API_KEY) {
  console.error('❌ ERROR: No API keys found!');
  console.error('Please set at least one of the following in backend/.env:');
  console.error('  - OPENAI_API_KEY=your_key_here');
  console.error('  - GROQ_API_KEY=your_key_here');
  console.error('\nThe server will not start without an API key.');
  process.exit(1);
}

if (!OPENAI_API_KEY) {
  console.warn('⚠️  WARNING: OPENAI_API_KEY not set. OpenAI features will not work.');
}

if (GROQ_API_KEY) {
  console.log('✅ GROQ_API_KEY found (available for future use)');
}

// Validate API key format (basic check)
if (OPENAI_API_KEY && !OPENAI_API_KEY.startsWith('sk-')) {
  console.warn('⚠️  WARNING: OPENAI_API_KEY does not start with "sk-". Please verify it is correct.');
}

// Initialize OpenAI (only if key is provided)
let openai = null;
if (OPENAI_API_KEY) {
  try {
    openai = new OpenAI({
      apiKey: OPENAI_API_KEY,
    });
    console.log('✅ OpenAI client initialized successfully');
  } catch (error) {
    console.error('❌ ERROR: Failed to initialize OpenAI client:', error.message);
    process.exit(1);
  }
}

// Storage file path
const STORAGE_FILE = path.join(__dirname, 'data', 'entries.json');

// Ensure data directory exists
async function ensureDataDir() {
  const dataDir = path.dirname(STORAGE_FILE);
  try {
    await fs.mkdir(dataDir, { recursive: true });
  } catch (error) {
    console.error('Error creating data directory:', error);
  }
}

// Load entries from storage
async function loadEntries() {
  try {
    await ensureDataDir();
    const data = await fs.readFile(STORAGE_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

// Save entry to storage
async function saveEntry(entry) {
  try {
    await ensureDataDir();
    const entries = await loadEntries();
    entries.push({
      ...entry,
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
    });
    await fs.writeFile(STORAGE_FILE, JSON.stringify(entries, null, 2));
    return entries[entries.length - 1];
  } catch (error) {
    console.error('Error saving entry:', error);
    throw error;
  }
}

// Validate JSON structure
function validateSymptomData(data) {
  const requiredFields = ['symptom', 'severity', 'duration', 'possible_conditions', 'recommended_action'];
  const validSeverities = ['mild', 'moderate', 'severe'];
  
  if (!data || typeof data !== 'object') {
    return false;
  }
  
  for (const field of requiredFields) {
    if (!(field in data)) {
      return false;
    }
  }
  
  if (!Array.isArray(data.symptom)) {
    return false;
  }
  
  if (!validSeverities.includes(data.severity)) {
    return false;
  }
  
  if (!Array.isArray(data.possible_conditions)) {
    return false;
  }
  
  return true;
}

// Process symptoms with LLM
async function processSymptoms(symptomText) {
  // Check if OpenAI is available
  if (!openai) {
    throw new Error('OpenAI API key is not configured. Please set OPENAI_API_KEY in backend/.env');
  }

  const prompt = `Convert the user's symptoms into a structured object. Output ONLY JSON following this schema:
{
  "symptom": string[],
  "severity": "mild" | "moderate" | "severe",
  "duration": string,
  "possible_conditions": string[],
  "recommended_action": string
}

User's symptoms: ${symptomText}

Output only valid JSON, no additional text or markdown formatting.`;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a medical assistant. Convert user symptoms into structured JSON format. Always output valid JSON only, no markdown, no code blocks.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    });

    const responseText = completion.choices[0].message.content;
    let parsedData;

    // Try to parse JSON
    try {
      parsedData = JSON.parse(responseText);
    } catch (parseError) {
      // Fallback: try to extract JSON from markdown code blocks
      const jsonMatch = responseText.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/);
      if (jsonMatch) {
        parsedData = JSON.parse(jsonMatch[1]);
      } else {
        throw new Error('Failed to parse JSON from LLM response');
      }
    }

    // Validate the structure
    if (!validateSymptomData(parsedData)) {
      // Fallback response
      return {
        symptom: [symptomText],
        severity: 'moderate',
        duration: 'Unknown',
        possible_conditions: ['Requires medical evaluation'],
        recommended_action: 'Please consult with a healthcare professional for proper diagnosis.',
      };
    }

    return parsedData;
  } catch (error) {
    console.error('Error processing symptoms with LLM:', error);
    // Fallback response
    return {
      symptom: [symptomText],
      severity: 'moderate',
      duration: 'Unknown',
      possible_conditions: ['Requires medical evaluation'],
      recommended_action: 'Please consult with a healthcare professional for proper diagnosis.',
    };
  }
}

// API Routes
app.post('/api/process-symptoms', async (req, res) => {
  try {
    const { symptomText } = req.body;

    if (!symptomText || typeof symptomText !== 'string' || symptomText.trim().length === 0) {
      return res.status(400).json({ error: 'Symptom text is required' });
    }

    // Process symptoms with LLM
    const structuredData = await processSymptoms(symptomText.trim());

    // Save to storage
    const savedEntry = await saveEntry({
      originalText: symptomText,
      structuredData,
    });

    res.json({
      success: true,
      data: structuredData,
      entryId: savedEntry.id,
    });
  } catch (error) {
    console.error('Error in /api/process-symptoms:', error);
    res.status(500).json({ error: 'Failed to process symptoms' });
  }
});

app.get('/api/entries', async (req, res) => {
  try {
    const entries = await loadEntries();
    res.json({ success: true, entries });
  } catch (error) {
    console.error('Error fetching entries:', error);
    res.status(500).json({ error: 'Failed to fetch entries' });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend is running' });
});

// Start server only if API keys are configured
if (!openai) {
  console.error('\n❌ Cannot start server: No valid API keys configured.');
  console.error('Please set OPENAI_API_KEY in backend/.env and restart the server.\n');
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`\n✅ Backend server running on http://localhost:${PORT}`);
  console.log('✅ API keys are properly configured and secure\n');
});

