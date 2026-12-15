import { CategoryMeta, ToolMeta } from '@/src/types';

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'education',
    name: { en: 'Education Tools', ta: 'கல்வி கருவிகள்' },
    description: {
      en: 'Calculators, GPA/CGPA, study timetables, word counts, and exam countdowns for students.',
      ta: 'மாணவர்களுக்கான கணிப்பான், CGPA, படிப்பு அட்டவணை மற்றும் தேர்வு நேரக் கணிப்பிகள்.',
    },
    iconName: 'GraduationCap',
    accentColor: 'blue',
  },
  {
    id: 'pdf',
    name: { en: 'PDF & Document Tools', ta: 'PDF & ஆவணக் கருவிகள்' },
    description: {
      en: 'Merge, split, convert PDFs to images or images to PDF, and view or format text files privately.',
      ta: 'PDF கோப்புகளை இணைக்க, பிரிக்க, படமாக மாற்ற மற்றும் உரைக் கோப்புகளைத் திருத்த.',
    },
    iconName: 'FileText',
    accentColor: 'violet',
  },
  {
    id: 'image',
    name: { en: 'Image Tools', ta: 'படக் கருவிகள்' },
    description: {
      en: 'Compress, resize, crop, and convert JPG, PNG, and WebP photos right in your browser.',
      ta: 'படங்களின் அளவைக் குறைக்க, வெட்ட மற்றும் JPG/PNG வடிவங்களுக்கு மாற்ற.',
    },
    iconName: 'Image',
    accentColor: 'indigo',
  },
  {
    id: 'finance',
    name: { en: 'Finance Tools', ta: 'நிதி & கணக்கு கருவிகள்' },
    description: {
      en: 'Indian EMI, GST, monthly budget, daily expenses, discounts, and savings goal planners in ₹.',
      ta: 'மாதாந்திர பட்ஜெட், செலவுக் கணக்கு, EMI, GST மற்றும் சேமிப்பு இலக்கு கருவிகள்.',
    },
    iconName: 'IndianRupee',
    accentColor: 'emerald',
  },
  {
    id: 'productivity',
    name: { en: 'Productivity Tools', ta: 'செயல்திறன் கருவிகள்' },
    description: {
      en: 'To-do lists, notes, daily planner, Pomodoro timer, habit tracker, and checklist generator.',
      ta: 'வேலைப் பட்டியல், குறிப்புகள், நேர அட்டவணை, போமோடோரோ மற்றும் பழக்க வழக்க கண்காணிப்பு.',
    },
    iconName: 'CheckSquare',
    accentColor: 'sky',
  },
  {
    id: 'language',
    name: { en: 'Language Tools', ta: 'மொழி கருவிகள்' },
    description: {
      en: 'English-Tamil dictionary, Tamil-English lookup, case converter, grammar practice, and vocabulary.',
      ta: 'ஆங்கிலம்-தமிழ் அகராதி, தமிழ்-ஆங்கிலம், இலக்கணப் பயிற்சி மற்றும் சொல்வளக் கருவிகள்.',
    },
    iconName: 'Languages',
    accentColor: 'amber',
  },
  {
    id: 'technology',
    name: { en: 'Technology Tools', ta: 'தொழில்நுட்ப கருவிகள்' },
    description: {
      en: 'QR code & UPI QR generator, password maker, URL/Base64, HTML/JSON formatters, and color picker.',
      ta: 'QR குறியீடு, கடவுச்சொல் உருவாக்கி, URL/Base64, HTML/JSON வடிவமைப்பு மற்றும் நிறத் தேர்வி.',
    },
    iconName: 'Code2',
    accentColor: 'cyan',
  },
  {
    id: 'travel',
    name: { en: 'Travel Tools', ta: 'பயணக் கருவிகள்' },
    description: {
      en: 'Distance and temperature converters, world time zones (IST), travel budget, and fuel cost calculators.',
      ta: 'தூரம், வெப்பநிலை, நேர மண்டலம் (IST), பயணச் செலவு மற்றும் எரிபொருள் செலவுக் கணிப்பான்.',
    },
    iconName: 'Compass',
    accentColor: 'teal',
  },
  {
    id: 'accessibility',
    name: { en: 'Accessibility Tools', ta: 'அணுகல்தன்மை கருவிகள்' },
    description: {
      en: 'Text-to-speech, voice dictation, distraction-free reading mode, font scaling, and high contrast.',
      ta: 'உரையைப் பேச்சாக்கி, குரல் தட்டச்சு, வாசிப்பு முறை, எழுத்து அளவு மற்றும் உயர் மாறுபாடு.',
    },
    iconName: 'Accessibility',
    accentColor: 'rose',
  },
  {
    id: 'daily',
    name: { en: 'Daily Life Tools', ta: 'அன்றாட வாழ்க்கை கருவிகள்' },
    description: {
      en: 'Date math, days counter, random numbers, decision picker, kitchen measurements, and shopping lists.',
      ta: 'தேதி கணக்கீடு, சமையல் அளவீடுகள், மளிகைப் பட்டியல் மற்றும் முடிவு எடுக்கும் கருவி.',
    },
    iconName: 'CalendarDays',
    accentColor: 'orange',
  },
];

export const TOOLS: ToolMeta[] = [
  // A. Education Tools (7)
  {
    id: 'scientific-calculator',
    category: 'education',
    name: { en: 'Scientific Calculator', ta: 'அறிவியல் கணிப்பான்' },
    description: {
      en: 'Compute trigonometry, logarithms, exponents, factorials, and memory operations with history.',
      ta: 'திரிகோணமிதி, மடக்கை, வர்க்கமூலம் மற்றும் வரலாற்றுடன் கூடிய அறிவியல் கணிப்பான்.',
    },
    instructions: {
      en: 'Use buttons or your keyboard to type expressions. Switch between Degrees (DEG) and Radians (RAD) as needed.',
      ta: 'பொத்தான்கள் அல்லது விசைப்பலகை மூலம் கணக்கீடுகளை உள்ளிடவும். DEG அல்லது RAD முறையைத் தேர்ந்தெடுக்கவும்.',
    },
    keywords: ['math', 'sin', 'cos', 'tan', 'log', 'calc', 'கணிதம்', 'கால்குலேட்டர்'],
    iconName: 'Calculator',
    popular: true,
  },
  {
    id: 'percentage-calculator',
    category: 'education',
    name: { en: 'Percentage Calculator', ta: 'சதவீதக் கணிப்பான்' },
    description: {
      en: 'Find X% of Y, mark percentages, percentage increase/decrease, and exam score ratios.',
      ta: 'மதிப்பெண் சதவீதம், அதிகரிப்பு மற்றும் குறைவு சதவீதத்தை உடனடியாகக் கணக்கிடுங்கள்.',
    },
    instructions: {
      en: 'Choose a calculation mode, enter your numbers, and view exact percentage results instantly.',
      ta: 'தேவையான வகையைத் தேர்ந்தெடுத்து எண்களை உள்ளிட்டால் உடனடி சதவீதம் கிடைக்கும்.',
    },
    keywords: ['percent', 'marks', 'ratio', 'exam', 'சதவீதம்', 'மதிப்பெண்'],
    iconName: 'Percent',
    popular: true,
  },
  {
    id: 'gpa-cgpa-calculator',
    category: 'education',
    name: { en: 'GPA / CGPA Calculator', ta: 'GPA / CGPA கணிப்பான்' },
    description: {
      en: 'Calculate semester GPA/CGPA on 10-point or 4-point scales and convert CGPA to percentage.',
      ta: 'கல்லூரி மதிப்பெண் புள்ளிகள் (10 & 4 அளவுகோல்) மற்றும் CGPA-விலிருந்து சதவீதம் கணக்கிட.',
    },
    instructions: {
      en: 'Add your subjects with credits and grade points, or switch tabs to convert CGPA into percentage.',
      ta: 'பாடங்களின் கிரெடிட் மற்றும் கிரேடு புள்ளிகளைச் சேர்க்கவும் அல்லது CGPA-வை சதவீதமாக மாற்றவும்.',
    },
    keywords: ['college', 'university', 'anna', 'cbse', 'grade', 'cgpa', 'கல்லூரி', 'மதிப்பெண்'],
    iconName: 'Award',
    featured: true,
  },
  {
    id: 'age-calculator',
    category: 'education',
    name: { en: 'Age Calculator', ta: 'வயதுக் கணிப்பான்' },
    description: {
      en: 'Find exact age in years, months, days, total weeks, and countdown to your next birthday.',
      ta: 'பிறந்த தேதியிலிருந்து துல்லியமான வயது (வருடம், மாதம், நாள்) மற்றும் அடுத்த பிறந்தநாள் கணக்கு.',
    },
    instructions: {
      en: 'Select your date of birth and an optional target date to calculate exact age.',
      ta: 'உங்கள் பிறந்த தேதியைத் தேர்ந்தெடுத்தால் துல்லியமான வயது விவரங்கள் கிடைக்கும்.',
    },
    keywords: ['dob', 'birthday', 'years', 'வயது', 'பிறந்தநாள்'],
    iconName: 'Cake',
    popular: true,
  },
  {
    id: 'study-timetable-generator',
    category: 'education',
    name: { en: 'Study Timetable Generator', ta: 'படிப்பு நேர அட்டவணை' },
    description: {
      en: 'Build a balanced weekly study schedule with subjects, breaks, and printable timetable export.',
      ta: 'பாடங்கள் மற்றும் இடைவேளைகளுடன் வாராந்திர படிப்பு அட்டவணையை எளிதாக உருவாக்குங்கள்.',
    },
    instructions: {
      en: 'Enter your subjects, start time, session length, and study days to generate your weekly schedule.',
      ta: 'பாடங்களின் பெயர், தொடங்கும் நேரம் மற்றும் நாட்களைச் சேர்த்து அட்டவணையை உருவாக்கவும்.',
    },
    keywords: ['schedule', 'exam prep', 'routine', 'students', 'படிப்பு', 'அட்டவணை'],
    iconName: 'TableProperties',
  },
  {
    id: 'word-counter',
    category: 'education',
    name: { en: 'Word Counter', ta: 'சொல் எண்ணிக்கை கருவி' },
    description: {
      en: 'Count words, characters, sentences, paragraphs, reading time, and top keywords in English or Tamil.',
      ta: 'சொற்கள், எழுத்துகள், வாக்கியங்கள், பத்திகள் மற்றும் வாசிப்பு நேரத்தைத் துல்லியமாக எண்ணும்.',
    },
    instructions: {
      en: 'Paste or type your essay, speech, or Tamil/English text to get live word and character statistics.',
      ta: 'உங்கள் கட்டுரை அல்லது உரையை இங்கே தட்டச்சு செய்தால் சொற்களின் எண்ணிக்கை உடனே தெரியும்.',
    },
    keywords: ['essay', 'characters', 'reading time', 'சொல்', 'எழுத்து', 'கட்டுரை'],
    iconName: 'AlignLeft',
    popular: true,
  },
  {
    id: 'exam-countdown-calculator',
    category: 'education',
    name: { en: 'Exam Countdown Calculator', ta: 'தேர்வு நாட்கள் கணிப்பான்' },
    description: {
      en: 'Track upcoming board, NEET, JEE, TNPSC, or college exams with live countdowns and syllabus progress.',
      ta: 'பள்ளி, கல்லூரி மற்றும் போட்டித் தேர்வுகளுக்கு எத்தனை நாட்கள் உள்ளன என்பதைக் கண்காணிக்க.',
    },
    instructions: {
      en: 'Add your exam name, date, and chapters completed. Everything saves automatically in your browser.',
      ta: 'தேர்வின் பெயர், தேதி மற்றும் முடித்த பாடங்களைச் சேர்க்கவும். உலாவியில் தானாகச் சேமிக்கப்படும்.',
    },
    keywords: ['neet', 'jee', 'tnpsc', 'upsc', 'board exam', 'தேர்வு', 'கவுண்ட்டவுன்'],
    iconName: 'Hourglass',
  },
  {
    id: 'voice-doubt-assistant',
    category: 'education',
    name: { en: 'Voice Doubt Assistant', ta: 'குரல் சந்தேக உதவியாளர்' },
    description: {
      en: 'Ask study, math, GST, dictionary, or tool questions by voice or text in English & Tamil.',
      ta: 'கணக்கு, GST, சொல் அர்த்தம் மற்றும் பொது அறிவு சந்தேகங்களைக் குரல் மூலம் கேட்டுத் தீர்வு பெறுங்கள்.',
    },
    instructions: {
      en: 'Tap the microphone to ask a question aloud (or type below) and hear spoken answers.',
      ta: 'மைக் பொத்தானை அழுத்தி உங்கள் கேள்வியைப் பேசுங்கள் அல்லது கீழே தட்டச்சு செய்யுங்கள்.',
    },
    keywords: ['voice assistant', 'doubts', 'help', 'speak', 'ask', 'குரல் உதவியாளர்', 'சந்தேகம்'],
    iconName: 'Mic',
    popular: true,
    featured: true,
  },

  // B. PDF and Document Tools (6)
  {
    id: 'pdf-merger',
    category: 'pdf',
    name: { en: 'PDF Merger', ta: 'PDF இணைப்பான்' },
    description: {
      en: 'Combine multiple PDF documents into a single PDF file completely offline in your browser.',
      ta: 'பல PDF கோப்புகளை ஒரே PDF கோப்பாக உங்கள் உலாவியிலேயே பாதுகாப்பாக இணையுங்கள்.',
    },
    instructions: {
      en: 'Select or drop two or more PDF files, reorder them as needed, and click Merge & Download.',
      ta: 'இரண்டு அல்லது அதற்கு மேற்பட்ட PDF கோப்புகளைத் தேர்ந்தெடுத்து வரிசைப்படுத்தி இணையுங்கள்.',
    },
    keywords: ['combine pdf', 'join pdf', 'merge', 'pdf இணைப்பு'],
    iconName: 'Files',
    popular: true,
    featured: true,
  },
  {
    id: 'pdf-splitter',
    category: 'pdf',
    name: { en: 'PDF Splitter', ta: 'PDF பிரிப்பான்' },
    description: {
      en: 'Extract specific page ranges (e.g. 1-3, 5) or split pages from any PDF document locally.',
      ta: 'ஒரு PDF கோப்பிலிருந்து தேவையான பக்கங்களை மட்டும் தனியாகப் பிரித்தெடுங்கள்.',
    },
    instructions: {
      en: 'Upload a PDF, enter page numbers or ranges (like 1-2, 4), and download the extracted PDF.',
      ta: 'PDF கோப்பைப் பதிவேற்றி தேவையான பக்க எண்களை (எ.கா. 1-3, 5) உள்ளிட்டுப் பிரித்தெடுக்கவும்.',
    },
    keywords: ['extract pages', 'split pdf', 'cut pdf', 'pdf பிரி'],
    iconName: 'Scissors',
  },
  {
    id: 'pdf-to-image',
    category: 'pdf',
    name: { en: 'PDF to Image', ta: 'PDF-லிருந்து படம்' },
    description: {
      en: 'Render PDF pages into crisp PNG or JPG images directly inside your browser.',
      ta: 'PDF கோப்பின் பக்கங்களைத் தெளிவான PNG அல்லது JPG படங்களாக மாற்றுங்கள்.',
    },
    instructions: {
      en: 'Drop a PDF file, choose PNG or JPG quality, and download individual pages as images.',
      ta: 'PDF கோப்பைத் தேர்ந்தெடுத்து PNG அல்லது JPG வடிவத்தில் ஒவ்வொரு பக்கத்தையும் பதிவிறக்கவும்.',
    },
    keywords: ['pdf png', 'pdf jpg', 'render pdf', 'படம்'],
    iconName: 'FileImage',
  },
  {
    id: 'image-to-pdf',
    category: 'pdf',
    name: { en: 'Image to PDF', ta: 'படத்திலிருந்து PDF' },
    description: {
      en: 'Convert JPG and PNG photos, notes, or receipts into a neat multi-page A4 PDF document.',
      ta: 'புகைப்படங்கள், குறிப்புகள் மற்றும் ரசீதுகளை A4 அளவிலான PDF கோப்பாக மாற்றுங்கள்.',
    },
    instructions: {
      en: 'Select one or more images, arrange their order, pick page margins, and download your PDF.',
      ta: 'படங்களைத் தேர்ந்தெடுத்து வரிசைப்படுத்திய பின் ஒரே PDF கோப்பாகப் பதிவிறக்கவும்.',
    },
    keywords: ['jpg to pdf', 'png to pdf', 'photos to pdf', 'படம் pdf'],
    iconName: 'FilePlus2',
    popular: true,
  },
  {
    id: 'text-file-viewer',
    category: 'pdf',
    name: { en: 'Text File Viewer', ta: 'உரைக் கோப்புப் பார்வையாளர்' },
    description: {
      en: 'Open .txt, .md, .csv, .json, and .log files with line numbers, keyword search, and word wrap.',
      ta: '.txt, .md, .csv, .json கோப்புகளை வரி எண்கள் மற்றும் தேடல் வசதியுடன் படியுங்கள்.',
    },
    instructions: {
      en: 'Drop any text file to inspect its contents with search highlighting and line numbers.',
      ta: 'உரைக் கோப்பை இங்கே இழுத்துப் போட்டால் வரி எண்களுடன் தெளிவாகப் படிக்கலாம்.',
    },
    keywords: ['txt', 'csv', 'log', 'markdown', 'reader', 'கோப்பு'],
    iconName: 'FileSearch',
  },
  {
    id: 'text-formatter',
    category: 'pdf',
    name: { en: 'Text Formatter', ta: 'உரை வடிவமைப்பி' },
    description: {
      en: 'Clean whitespace, remove duplicate or empty lines, sort alphabetically, and find & replace.',
      ta: 'தேவையற்ற இடைவெளிகளை நீக்க, வரிகளை வரிசைப்படுத்த மற்றும் தேடி மாற்ற உதவும் கருவி.',
    },
    instructions: {
      en: 'Paste your text and click any formatting action to clean and transform it instantly.',
      ta: 'உரையை ஒட்டி தேவையான வடிவமைப்பு பொத்தானை அழுத்தி உடனடியாகத் திருத்துங்கள்.',
    },
    keywords: ['clean text', 'sort lines', 'dedupe', 'trim', 'உரை திருத்தி'],
    iconName: 'Pilcrow',
  },

  // C. Image Tools (5)
  {
    id: 'image-compressor',
    category: 'image',
    name: { en: 'Image Compressor', ta: 'பட அளவு குறைப்பி' },
    description: {
      en: 'Reduce photo file size for exam portals, forms, and WhatsApp without losing clarity.',
      ta: 'தேர்வு விண்ணப்பங்கள் மற்றும் படிவங்களுக்காகப் படங்களின் கோப்பு அளவை (KB) குறைக்க.',
    },
    instructions: {
      en: 'Upload an image, adjust the quality slider, compare file sizes, and download the compressed file.',
      ta: 'படத்தைத் தேர்ந்தெடுத்து தர அளவை (Quality) சரிசெய்து சிறிய அளவிலான படத்தைப் பதிவிறக்கவும்.',
    },
    keywords: ['reduce size', 'kb', 'optimize', 'compress', 'படம் சுருக்கு'],
    iconName: 'Minimize2',
    popular: true,
    featured: true,
  },
  {
    id: 'image-resizer',
    category: 'image',
    name: { en: 'Image Resizer', ta: 'பட அளவு மாற்றி' },
    description: {
      en: 'Resize photos to exact pixel dimensions or passport, Instagram, and thumbnail presets.',
      ta: 'படத்தின் அகலம் மற்றும் உயரத்தை (pixels) துல்லியமாக மாற்ற அல்லது பாஸ்போர்ட் அளவுக்கு மாற்ற.',
    },
    instructions: {
      en: 'Select an image, choose width & height or a preset size, and download the resized image.',
      ta: 'படத்தை ஏற்றி புதிய அகலம்/உயரம் அல்லது முன்பே உள்ள அளவைத் தேர்ந்தெடுத்துப் பதிவிறக்கவும்.',
    },
    keywords: ['dimensions', 'pixels', 'passport photo', 'width', 'height', 'அளவு மாற்றி'],
    iconName: 'Scaling',
  },
  {
    id: 'image-format-converter',
    category: 'image',
    name: { en: 'Image Format Converter', ta: 'பட வடிவமைப்பு மாற்றி' },
    description: {
      en: 'Convert images effortlessly between PNG, JPG, and WebP formats locally.',
      ta: 'படங்களை PNG, JPG மற்றும் WebP வடிவங்களுக்கு இடையே எளிதாக மாற்றுங்கள்.',
    },
    instructions: {
      en: 'Upload your image, pick the target format (PNG, JPG, or WebP), and save immediately.',
      ta: 'படத்தைத் தேர்ந்தெடுத்து விரும்பிய வடிவத்தை (PNG/JPG/WebP) தேர்வு செய்து பதிவிறக்கவும்.',
    },
    keywords: ['webp', 'png', 'jpeg', 'convert image', 'படம் மாற்றி'],
    iconName: 'RefreshCw',
  },
  {
    id: 'image-cropper',
    category: 'image',
    name: { en: 'Image Cropper', ta: 'பட வெட்டி (Cropper)' },
    description: {
      en: 'Crop photos to custom ratios (1:1, 4:3, 16:9, or freehand) with live preview.',
      ta: 'படத்தின் தேவையான பகுதியை மட்டும் 1:1, 4:3, 16:9 அல்லது விருப்ப அளவில் வெட்டியெடுக்க.',
    },
    instructions: {
      en: 'Upload an image, drag or adjust the crop frame, select an aspect ratio, and download.',
      ta: 'படத்தை ஏற்றி வெட்ட வேண்டிய பகுதியைச் சரிசெய்து புதிய படத்தைப் பதிவிறக்கவும்.',
    },
    keywords: ['crop', 'trim photo', 'aspect ratio', 'படம் வெட்டு'],
    iconName: 'Crop',
  },
  {
    id: 'jpg-to-png-converter',
    category: 'image',
    name: { en: 'JPG to PNG Converter', ta: 'JPG-லிருந்து PNG மாற்றி' },
    description: {
      en: 'Fast batch JPG/JPEG to lossless PNG converter right inside your browser.',
      ta: 'JPG படங்களைத் தரம் குறையாத PNG படங்களாக உடனடியாக மாற்றுங்கள்.',
    },
    instructions: {
      en: 'Drop one or more JPG images and download each converted PNG file with one click.',
      ta: 'ஒன்று அல்லது பல JPG படங்களைத் தேர்ந்தெடுத்து PNG கோப்புகளாகப் பதிவிறக்கவும்.',
    },
    keywords: ['jpg', 'jpeg', 'png', 'batch', 'படம்'],
    iconName: 'FileOutput',
  },

  // D. Finance Tools (6)
  {
    id: 'monthly-budget-planner',
    category: 'finance',
    name: { en: 'Monthly Budget Planner', ta: 'மாதாந்திர பட்ஜெட் திட்டம்' },
    description: {
      en: 'Plan household income, rent, groceries, bills, EMIs, and savings in Indian Rupees (₹).',
      ta: 'மாத வருமானம், வாடகை, மளிகை, பில்கள் மற்றும் சேமிப்பைத் திட்டமிடுங்கள்.',
    },
    instructions: {
      en: 'Enter your monthly income and category budgets to see remaining balance and savings rate.',
      ta: 'உங்கள் மாத வருமானத்தையும் செலவுகளையும் உள்ளிட்டு மீதித் தொகை மற்றும் சேமிப்பைப் பாருங்கள்.',
    },
    keywords: ['budget', 'salary', 'household', 'rupees', 'பட்ஜெட்', 'வருமானம்'],
    iconName: 'Wallet',
    featured: true,
  },
  {
    id: 'expense-tracker',
    category: 'finance',
    name: { en: 'Expense Tracker', ta: 'தினசரி செலவுக் கணக்கு' },
    description: {
      en: 'Log daily expenses by category, view totals, filter by month, and export CSV reports.',
      ta: 'தினசரி செலவுகளைப் பதிவு செய்து, மொத்த செலவைப் பார்த்து, CSV கோப்பாகப் பதிவிறக்குங்கள்.',
    },
    instructions: {
      en: 'Add an expense with description, amount (₹), category, and date. Data is saved locally.',
      ta: 'செலவின் விவரம், தொகை (₹) மற்றும் வகையைச் சேர்க்கவும். உங்கள் சாதனத்திலேயே சேமிக்கப்படும்.',
    },
    keywords: ['spending', 'khata', 'money', 'csv', 'செலவு', 'கணக்கு'],
    iconName: 'Receipt',
  },
  {
    id: 'emi-calculator',
    category: 'finance',
    name: { en: 'EMI Calculator', ta: 'EMI கடன் கணிப்பான்' },
    description: {
      en: 'Calculate monthly loan EMI, total interest, and year-wise repayment schedule for home, car, or personal loans.',
      ta: 'வீட்டுக் கடன், வாகனக் கடன் மற்றும் தனிநபர் கடனுக்கான மாதாந்திர EMI மற்றும் வட்டி கணக்கு.',
    },
    instructions: {
      en: 'Enter loan amount in ₹, annual interest rate (%), and tenure in years or months.',
      ta: 'கடன் தொகை (₹), ஆண்டு வட்டி விகிதம் (%) மற்றும் கால அளவை உள்ளிடுங்கள்.',
    },
    keywords: ['loan', 'home loan', 'car loan', 'interest', 'கடன்', 'வட்டி', 'emi'],
    iconName: 'Landmark',
    popular: true,
    featured: true,
  },
  {
    id: 'gst-calculator',
    category: 'finance',
    name: { en: 'GST Calculator', ta: 'GST வரி கணிப்பான்' },
    description: {
      en: 'Compute Indian GST (3%, 5%, 12%, 18%, 28%) with CGST + SGST split for inclusive and exclusive bills.',
      ta: 'இந்திய GST வரி (5%, 12%, 18%, 28%) மற்றும் CGST + SGST பிரிவுகளைத் துல்லியமாகக் கணக்கிட.',
    },
    instructions: {
      en: 'Enter the bill amount, pick a GST slab, and choose whether to Add GST or Remove GST.',
      ta: 'தொகையை உள்ளிட்டு, GST விகிதத்தைத் தேர்ந்தெடுத்து வரி சேர்க்க அல்லது பிரிக்க தேர்வு செய்யவும்.',
    },
    keywords: ['tax', 'cgst', 'sgst', 'igst', 'invoice', 'business', 'வரி', 'ஜிஎஸ்டி'],
    iconName: 'BadgePercent',
    popular: true,
  },
  {
    id: 'discount-calculator',
    category: 'finance',
    name: { en: 'Discount Calculator', ta: 'தள்ளுபடி கணிப்பான்' },
    description: {
      en: 'Find final sale price, extra coupon savings, and total money saved while shopping.',
      ta: 'பொருட்களின் தள்ளுபடி விலை, கூப்பன் சலுகை மற்றும் மொத்த சேமிப்பை உடனே கணக்கிட.',
    },
    instructions: {
      en: 'Enter original MRP, discount percentage, and optional additional discount or GST.',
      ta: 'அசல் விலை மற்றும் தள்ளுபடி சதவீதத்தை உள்ளிட்டால் இறுதி விலை கிடைக்கும்.',
    },
    keywords: ['sale', 'offer', 'mrp', 'shopping', 'தள்ளுபடி', 'சலுகை'],
    iconName: 'Tag',
  },
  {
    id: 'savings-goal-calculator',
    category: 'finance',
    name: { en: 'Savings Goal Calculator', ta: 'சேமிப்பு இலக்கு கணிப்பான்' },
    description: {
      en: 'Calculate how long it takes to reach your target fund or how much to save monthly.',
      ta: 'உங்கள் நிதி இலக்கை அடைய மாதம் எவ்வளவு சேமிக்க வேண்டும் என்பதைக் கணக்கிடுங்கள்.',
    },
    instructions: {
      en: 'Enter your target goal (₹), starting savings, monthly deposit, and expected annual return.',
      ta: 'இலக்குத் தொகை (₹), தற்போதைய சேமிப்பு மற்றும் மாதாந்திர சேமிப்பை உள்ளிடுங்கள்.',
    },
    keywords: ['sip', 'rd', 'fd', 'goal', 'wealth', 'சேமிப்பு', 'இலக்கு'],
    iconName: 'PiggyBank',
  },

  // E. Productivity Tools (6)
  {
    id: 'todo-list',
    category: 'productivity',
    name: { en: 'To-Do List', ta: 'செய்ய வேண்டிய பட்டியல்' },
    description: {
      en: 'Organize tasks with priorities, due dates, filters, and instant completion tracking.',
      ta: 'அன்றாட வேலைகளை முன்னுரிமை மற்றும் தேதியுடன் வரிசைப்படுத்தி நிறைவேற்றுங்கள்.',
    },
    instructions: {
      en: 'Type a task, select priority and optional due date, and press Add. Saved locally.',
      ta: 'செய்ய வேண்டிய வேலையை உள்ளிட்டு முன்னுரிமையைத் தேர்ந்தெடுத்துச் சேர்க்கவும்.',
    },
    keywords: ['tasks', 'checklist', 'work', 'பட்டியல்', 'வேலை'],
    iconName: 'ListTodo',
    popular: true,
  },
  {
    id: 'notes-app',
    category: 'productivity',
    name: { en: 'Notes App', ta: 'குறிப்புகள் செயலி' },
    description: {
      en: 'Write, search, pin, and export quick notes locally with automatic browser saving.',
      ta: 'முக்கியக் குறிப்புகளை உடனுக்குடன் எழுதி, தேடி, உங்கள் உலாவியிலேயே சேமித்து வையுங்கள்.',
    },
    instructions: {
      en: 'Create a new note, add a title and tag, and edit freely. Changes save automatically.',
      ta: 'புதிய குறிப்பை உருவாக்கித் தலைப்பு மற்றும் தகவல்களை எழுதுங்கள். தானாகச் சேமிக்கப்படும்.',
    },
    keywords: ['notepad', 'memo', 'write', 'குறிப்பு', 'எழுது'],
    iconName: 'StickyNote',
  },
  {
    id: 'daily-planner',
    category: 'productivity',
    name: { en: 'Daily Planner', ta: 'தினசரி நேரத் திட்டம்' },
    description: {
      en: 'Map out your day hour-by-hour from morning to night with top 3 daily priorities.',
      ta: 'காலை முதல் இரவு வரை ஒவ்வொரு மணி நேரத்திற்கான வேலைகளையும் திட்டமிடுங்கள்.',
    },
    instructions: {
      en: 'Pick a date, set your top priorities, and fill in hourly time blocks.',
      ta: 'தேதியைத் தேர்ந்தெடுத்து அன்றைய முக்கிய வேலைகளையும் மணி நேரத் திட்டத்தையும் நிரப்புங்கள்.',
    },
    keywords: ['time blocking', 'agenda', 'day plan', 'தினசரி', 'திட்டம்'],
    iconName: 'CalendarClock',
  },
  {
    id: 'pomodoro-timer',
    category: 'productivity',
    name: { en: 'Pomodoro Timer', ta: 'போமோடோரோ நேரக்கடிகாரம்' },
    description: {
      en: 'Boost study and work focus with 25-minute work intervals, breaks, and gentle audio chimes.',
      ta: '25 நிமிட கவனம் மற்றும் 5 நிமிட ஓய்வு சுழற்சியுடன் படிப்பு மற்றும் வேலையை மேம்படுத்த.',
    },
    instructions: {
      en: 'Choose Focus, Short Break, or Long Break, adjust minutes if desired, and click Start.',
      ta: 'கவன நேரம் அல்லது ஓய்வு நேரத்தைத் தேர்ந்தெடுத்து தொடங்கு பொத்தானை அழுத்தவும்.',
    },
    keywords: ['focus', 'study timer', 'alarm', 'கவனம்', 'நேரம்'],
    iconName: 'Timer',
    featured: true,
  },
  {
    id: 'habit-tracker',
    category: 'productivity',
    name: { en: 'Habit Tracker', ta: 'பழக்க வழக்க கண்காணிப்பி' },
    description: {
      en: 'Build consistency by tracking daily habits across a 7-day rolling view and streak counter.',
      ta: 'நல்ல பழக்கங்களைத் தினமும் பின்பற்ற 7 நாள் அட்டவணை மற்றும் தொடர் எண்ணிக்கை.',
    },
    instructions: {
      en: 'Add daily habits like Reading or Walking and tap each day cell to mark it complete.',
      ta: 'புதிய பழக்கத்தைச் சேர்த்து ஒவ்வொரு நாளும் முடித்தவுடன் டிக் செய்யவும்.',
    },
    keywords: ['routine', 'streak', 'daily habit', 'பழக்கம்'],
    iconName: 'Flame',
  },
  {
    id: 'checklist-generator',
    category: 'productivity',
    name: { en: 'Checklist Generator', ta: 'சரிபார்ப்புப் பட்டியல் உருவாக்கி' },
    description: {
      en: 'Start from Indian travel, exam hall, festival, or moving templates or build custom checklists.',
      ta: 'பயணம், தேர்வு அல்லது வீட்டுத் தேவைகளுக்கான சரிபார்ப்புப் பட்டியலை உருவாக்கி அச்சிட.',
    },
    instructions: {
      en: 'Load a ready-made template or add your own items, check them off, and copy or print.',
      ta: 'தயாராக உள்ள பட்டியலைத் தேர்ந்தெடுக்கவும் அல்லது உங்கள் சொந்தப் பட்டியலை உருவாக்கவும்.',
    },
    keywords: ['packing', 'exam hall', 'template', 'சரிபார்ப்பு'],
    iconName: 'ClipboardCheck',
  },

  // F. Language Tools (5)
  {
    id: 'english-to-tamil-dictionary',
    category: 'language',
    name: { en: 'English to Tamil Dictionary', ta: 'ஆங்கிலம் - தமிழ் அகராதி' },
    description: {
      en: 'Search 600+ everyday, academic, business, and tech English words with Tamil meanings and pronunciation.',
      ta: '600-க்கும் மேற்பட்ட ஆங்கிலச் சொற்களுக்கான தமிழ் அர்த்தம், உச்சரிப்பு மற்றும் எடுத்துக்காட்டுகள்.',
    },
    instructions: {
      en: 'Type an English word or browse by topic to view Tamil meanings, phonetics, and example sentences.',
      ta: 'ஆங்கிலச் சொல்லைத் தேடவும் அல்லது தலைப்பு வாரியாகப் பார்த்து தமிழ் அர்த்தம் அறியவும்.',
    },
    keywords: ['dictionary', 'meaning', 'translation', 'tamil meaning', 'அகராதி', 'தமிழ்'],
    iconName: 'BookOpen',
    popular: true,
    featured: true,
  },
  {
    id: 'tamil-to-english-dictionary',
    category: 'language',
    name: { en: 'Tamil to English Dictionary', ta: 'தமிழ் - ஆங்கிலம் அகராதி' },
    description: {
      en: 'Look up words using Tamil script or phonetic Tanglish (e.g. vanakkam, nanri) to get English meanings.',
      ta: 'தமிழ் எழுத்து அல்லது ஆங்கில உச்சரிப்பு (எ.கா. nanri) மூலம் ஆங்கில அர்த்தத்தைத் தேடுங்கள்.',
    },
    instructions: {
      en: 'Search in Tamil script (e.g. புத்தகம்) or English phonetics (e.g. puthagam) for instant results.',
      ta: 'தமிழிலோ அல்லது உச்சரிப்பிலோ (எ.கா. vanakkam) தேடினால் ஆங்கில அர்த்தம் கிடைக்கும்.',
    },
    keywords: ['tamil dictionary', 'tanglish', 'english meaning', 'தமிழ் அகராதி'],
    iconName: 'BookA',
    popular: true,
  },
  {
    id: 'text-case-converter',
    category: 'language',
    name: { en: 'Text Case Converter', ta: 'எழுத்து வடிவ மாற்றி' },
    description: {
      en: 'Convert text to UPPERCASE, lowercase, Title Case, Sentence case, camelCase, or snake_case.',
      ta: 'ஆங்கில உரையை பெரிய எழுத்து, சிறிய எழுத்து, தலைப்பு வடிவம் என உடனடியாக மாற்ற.',
    },
    instructions: {
      en: 'Paste your text and pick the desired letter case conversion button.',
      ta: 'உரையை உள்ளிட்டுத் தேவையான எழுத்து வடிவப் பொத்தானை அழுத்தவும்.',
    },
    keywords: ['uppercase', 'lowercase', 'title case', 'camelCase', 'எழுத்து'],
    iconName: 'CaseSensitive',
  },
  {
    id: 'grammar-practice',
    category: 'language',
    name: { en: 'Grammar Practice', ta: 'ஆங்கில இலக்கணப் பயிற்சி' },
    description: {
      en: 'Practice tenses, articles, prepositions, and subject-verb rules with Tamil & English explanations.',
      ta: 'Tenses, Articles மற்றும் Prepositions பயிற்சிகளைத் தமிழ் விளக்கத்துடன் கற்றுக்கொள்ளுங்கள்.',
    },
    instructions: {
      en: 'Pick a grammar topic, answer questions, and read instant explanations for every answer.',
      ta: 'இலக்கணத் தலைப்பைத் தேர்ந்தெடுத்து வினாக்களுக்குப் பதிலளித்து விளக்கங்களைப் படியுங்கள்.',
    },
    keywords: ['english learning', 'quiz', 'tenses', 'articles', 'இலக்கணம்', 'பயிற்சி'],
    iconName: 'SpellCheck',
  },
  {
    id: 'vocabulary-builder',
    category: 'language',
    name: { en: 'Vocabulary Builder', ta: 'சொல்வள மேம்படுத்தி' },
    description: {
      en: 'Learn useful English-Tamil vocabulary with interactive flashcards, examples, and mastery tracking.',
      ta: 'அன்றாட மற்றும் போட்டித் தேர்வுகளுக்கான ஆங்கில-தமிழ் சொற்களைப் பயிற்சி செய்யுங்கள்.',
    },
    instructions: {
      en: 'Flip flashcards to review meanings, mark words as learned, or test yourself in quiz mode.',
      ta: 'சொல் அட்டைகளைப் புரட்டி அர்த்தங்களைக் கற்றுக்கொள்ளுங்கள் மற்றும் வினாடி-வினா விளையாடுங்கள்.',
    },
    keywords: ['flashcards', 'words', 'spoken english', 'சொல்வளம்', 'ஆங்கிலம்'],
    iconName: 'Layers',
  },
  {
    id: 'multi-language-translator',
    category: 'language',
    name: { en: '7-Language Translator', ta: '7-மொழி மொழிபெயர்ப்பி' },
    description: {
      en: 'Translate between English, Tamil, Hindi, Telugu, Malayalam, Kannada, and Spanish with voice playback.',
      ta: 'ஆங்கிலம், தமிழ், இந்தி, தெலுங்கு, மலையாளம், கன்னடம் மற்றும் ஸ்பானிஷ் மொழிகளில் மொழிபெயர்க்க.',
    },
    instructions: {
      en: 'Pick your source and target languages, enter text or click an everyday phrase, and click Translate.',
      ta: 'மூல மற்றும் இலக்கு மொழிகளைத் தேர்ந்தெடுத்து உரையை உள்ளிட்டு மொழிபெயர் பொத்தானை அழுத்தவும்.',
    },
    keywords: [
      'translator',
      'translate',
      '7 languages',
      'hindi',
      'telugu',
      'malayalam',
      'kannada',
      'spanish',
      'tamil',
      'மொழிபெயர்ப்பு',
      'மொழிபெயர்ப்பி',
      'இந்தி',
    ],
    iconName: 'Languages',
    popular: true,
    featured: true,
  },

  // G. Technology Tools (7)
  {
    id: 'qr-code-generator',
    category: 'technology',
    name: { en: 'QR Code Generator', ta: 'QR குறியீடு உருவாக்கி' },
    description: {
      en: 'Create downloadable PNG/SVG QR codes for websites, UPI payments, Wi-Fi networks, and text.',
      ta: 'இணையதளம், UPI பணம் செலுத்துதல், Wi-Fi மற்றும் உரைக்காக QR குறியீடு உருவாக்குங்கள்.',
    },
    instructions: {
      en: 'Select QR type (URL, UPI, Wi-Fi, or Text), fill the details, and download PNG or SVG.',
      ta: 'வகையைத் தேர்ந்தெடுத்து (URL, UPI, Wi-Fi) விவரங்களை உள்ளிட்டு QR படத்தைப் பதிவிறக்கவும்.',
    },
    keywords: ['upi qr', 'wifi qr', 'barcode', 'qr code', 'க்யூஆர்'],
    iconName: 'QrCode',
    popular: true,
    featured: true,
  },
  {
    id: 'password-generator',
    category: 'technology',
    name: { en: 'Password Generator', ta: 'கடவுச்சொல் உருவாக்கி' },
    description: {
      en: 'Generate strong, unpredictable passwords locally using the browser cryptographic API.',
      ta: 'பாதுகாப்பான, வலுவான கடவுச்சொற்களை உங்கள் உலாவியிலேயே உடனடியாக உருவாக்குங்கள்.',
    },
    instructions: {
      en: 'Choose length and character types, then click Generate and copy your password safely.',
      ta: 'நீளம் மற்றும் எழுத்து வகைகளைத் தேர்ந்தெடுத்து புதிய கடவுச்சொல்லை உருவாக்கி நகலெடுக்கவும்.',
    },
    keywords: ['security', 'strong password', 'random', 'கடவுச்சொல்'],
    iconName: 'KeyRound',
    popular: true,
  },
  {
    id: 'url-encoder-decoder',
    category: 'technology',
    name: { en: 'URL Encoder / Decoder', ta: 'URL குறியாக்கி / மாற்றி' },
    description: {
      en: 'Encode or decode query strings and inspect full URL parameters cleanly.',
      ta: 'இணைய முகவரிகளை (URL) குறியாக்கம் செய்யவும் மற்றும் அளவுருக்களைப் பிரித்துப் பார்க்கவும்.',
    },
    instructions: {
      en: 'Paste a URL or query text and switch between Encode, Decode, or URL Breakdown.',
      ta: 'URL அல்லது உரையை உள்ளிட்டு Encode அல்லது Decode பொத்தானை அழுத்தவும்.',
    },
    keywords: ['uri', 'query params', 'percent encoding', 'link'],
    iconName: 'Link2',
  },
  {
    id: 'base64-encoder-decoder',
    category: 'technology',
    name: { en: 'Base64 Encoder / Decoder', ta: 'Base64 குறியாக்கி / மாற்றி' },
    description: {
      en: 'Encode and decode UTF-8 text (including Tamil) or convert small files to Base64 data URLs.',
      ta: 'தமிழ் மற்றும் ஆங்கில உரைகளையும் கோப்புகளையும் Base64 வடிவத்திற்கு மாற்றவும் மீட்கவும்.',
    },
    instructions: {
      en: 'Enter text or choose a file to convert to Base64, or paste Base64 to decode back to text.',
      ta: 'உரையை உள்ளிட்டு Base64-ஆக மாற்றவும் அல்லது Base64 குறியீட்டை மீண்டும் உரையாக மாற்றவும்.',
    },
    keywords: ['encode', 'decode', 'utf8', 'data url'],
    iconName: 'Binary',
  },
  {
    id: 'html-formatter',
    category: 'technology',
    name: { en: 'HTML Formatter', ta: 'HTML வடிவமைப்பி' },
    description: {
      en: 'Beautify indented HTML markup or minify HTML snippets cleanly in the browser.',
      ta: 'HTML குறியீடுகளை அழகாக வரிசைப்படுத்தவும் அல்லது சுருக்கவும் உதவும் கருவி.',
    },
    instructions: {
      en: 'Paste raw HTML and click Format (Beautify) or Minify.',
      ta: 'HTML குறியீட்டை இங்கே ஒட்டி Format அல்லது Minify செய்யவும்.',
    },
    keywords: ['beautify html', 'minify html', 'web dev'],
    iconName: 'Code',
  },
  {
    id: 'json-formatter',
    category: 'technology',
    name: { en: 'JSON Formatter', ta: 'JSON வடிவமைப்பி' },
    description: {
      en: 'Validate, pretty-print, minify, and inspect JSON data with clear error line feedback.',
      ta: 'JSON தரவைச் சரிபார்க்கவும், அழகாக வடிவமைக்கவும் மற்றும் பிழைகளைக் கண்டறியவும்.',
    },
    instructions: {
      en: 'Paste JSON data to format with 2 or 4 spaces, minify it, or check syntax errors.',
      ta: 'JSON தரவை ஒட்டினால் பிழைகள் உள்ளதா எனச் சரிபார்த்து அழகாக வடிவமைக்கும்.',
    },
    keywords: ['json validator', 'pretty print', 'developer'],
    iconName: 'Braces',
  },
  {
    id: 'colour-picker',
    category: 'technology',
    name: { en: 'Colour Picker', ta: 'நிறத் தேர்வி' },
    description: {
      en: 'Pick colours, convert HEX/RGB/HSL, generate matching shades, and test WCAG contrast ratios.',
      ta: 'HEX, RGB, HSL நிறக் குறியீடுகளைப் பெறவும், பொருத்தமான நிறத் தட்டுகளை உருவாக்கவும்.',
    },
    instructions: {
      en: 'Choose any colour or enter a HEX code to copy formats, shades, and check text contrast.',
      ta: 'ஒரு நிறத்தைத் தேர்ந்தெடுத்தால் HEX, RGB, HSL மதிப்புகள் மற்றும் பொருத்தமான நிறங்கள் கிடைக்கும்.',
    },
    keywords: ['hex', 'rgb', 'hsl', 'palette', 'contrast', 'நிறம்'],
    iconName: 'Palette',
  },

  // H. Travel Tools (5)
  {
    id: 'distance-unit-converter',
    category: 'travel',
    name: { en: 'Distance Unit Converter', ta: 'தூர அலகு மாற்றி' },
    description: {
      en: 'Convert kilometers, miles, meters, feet, yards, inches, and nautical miles simultaneously.',
      ta: 'கிலோமீட்டர், மைல், மீட்டர், அடி மற்றும் அங்குலம் ஆகியவற்றை ஒரே நேரத்தில் மாற்ற.',
    },
    instructions: {
      en: 'Enter a value and select its unit to view conversions across all distance units.',
      ta: 'எண்ணையும் அலகையும் உள்ளிட்டால் மற்ற எல்லாத் தூர அலகுகளின் மதிப்பும் உடனே தெரியும்.',
    },
    keywords: ['km', 'miles', 'feet', 'meters', 'தூரம்', 'கிலோமீட்டர்'],
    iconName: 'Ruler',
  },
  {
    id: 'temperature-converter',
    category: 'travel',
    name: { en: 'Temperature Converter', ta: 'வெப்பநிலை மாற்றி' },
    description: {
      en: 'Convert between Celsius (°C), Fahrenheit (°F), and Kelvin (K) with everyday weather & fever reference.',
      ta: 'செல்சியஸ் (°C), ஃபாரன்ஹீட் (°F) மற்றும் கெல்வின் (K) வெப்பநிலைகளை மாற்ற.',
    },
    instructions: {
      en: 'Type a temperature in any scale to convert instantly to the other two scales.',
      ta: 'ஏதேனும் ஒரு வெப்பநிலை அளவில் எண்ணை உள்ளிட்டால் மற்ற அளவுகளுக்கு உடனே மாறும்.',
    },
    keywords: ['celsius', 'fahrenheit', 'kelvin', 'weather', 'வெப்பநிலை'],
    iconName: 'Thermometer',
  },
  {
    id: 'time-zone-converter',
    category: 'travel',
    name: { en: 'Time Zone Converter', ta: 'நேர மண்டல மாற்றி' },
    description: {
      en: 'Compare Indian Standard Time (IST) with Dubai, Singapore, London, US, Europe, and Japan.',
      ta: 'இந்திய நேரத்தை (IST) துபாய், சிங்கப்பூர், லண்டன் மற்றும் அமெரிக்க நேரங்களுடன் ஒப்பிட.',
    },
    instructions: {
      en: 'Select a source timezone and date/time to compare across major global cities.',
      ta: 'தற்போதைய நேர மண்டலத்தையும் நேரத்தையும் தேர்ந்தெடுத்து உலக நகரங்களின் நேரத்தைப் பாருங்கள்.',
    },
    keywords: ['ist', 'utc', 'est', 'dubai', 'singapore', 'நேரம்'],
    iconName: 'Globe2',
  },
  {
    id: 'travel-budget-calculator',
    category: 'travel',
    name: { en: 'Travel Budget Calculator', ta: 'பயணச் செலவுத் திட்டம்' },
    description: {
      en: 'Estimate trip costs across train/flight/bus, hotel, food, sightseeing, and per-person split in ₹.',
      ta: 'பயணம், தங்குமிடம், உணவு மற்றும் சுற்றிப்பார்க்கும் செலவுகளை நபர் வாரியாகக் கணக்கிட.',
    },
    instructions: {
      en: 'Enter trip days, number of travellers, and estimated costs to compute total and per-person budget.',
      ta: 'பயண நாட்கள், நபர்களின் எண்ணிக்கை மற்றும் செலவுகளை உள்ளிட்டு மொத்த தொகையைப் பாருங்கள்.',
    },
    keywords: ['trip planner', 'vacation', 'split cost', 'பயணம்', 'செலவு'],
    iconName: 'Luggage',
  },
  {
    id: 'fuel-cost-calculator',
    category: 'travel',
    name: { en: 'Fuel Cost Calculator', ta: 'எரிபொருள் செலவுக் கணிப்பான்' },
    description: {
      en: 'Calculate petrol/diesel/CNG cost for any road trip based on distance, mileage, and fuel price.',
      ta: 'பயண தூரம், வாகன மைலேஜ் மற்றும் பெட்ரோல்/டீசல் விலைக்கு ஏற்ப எரிபொருள் செலவைக் கணக்கிட.',
    },
    instructions: {
      en: 'Enter trip distance (km), vehicle mileage (km/L), fuel price (₹/L), and passenger count.',
      ta: 'பயண தூரம் (கி.மீ), மைலேஜ் மற்றும் எரிபொருள் விலையை உள்ளிடுங்கள்.',
    },
    keywords: ['petrol', 'diesel', 'mileage', 'road trip', 'பெட்ரோல்', 'மைலேஜ்'],
    iconName: 'Fuel',
    popular: true,
  },

  // I. Accessibility Tools (5)
  {
    id: 'text-to-speech',
    category: 'accessibility',
    name: { en: 'Text to Speech', ta: 'உரையைப் பேச்சாக்கி' },
    description: {
      en: 'Listen to English or Tamil text read aloud using your browser built-in voices with speed & pitch controls.',
      ta: 'ஆங்கிலம் மற்றும் தமிழ் உரைகளைக் குரலாகக் கேட்க உதவும் கருவி (வேகம் மற்றும் சுருதி கட்டுப்பாட்டுடன்).',
    },
    instructions: {
      en: 'Paste text, select an available voice on your device, adjust speed, and click Speak.',
      ta: 'உரையை உள்ளிட்டு உங்கள் சாதனத்தில் உள்ள குரலைத் தேர்ந்தெடுத்துப் பேசச் சொல்லுங்கள்.',
    },
    keywords: ['tts', 'read aloud', 'voice', 'audio', 'குரல்', 'படி'],
    iconName: 'Volume2',
  },
  {
    id: 'speech-to-text',
    category: 'accessibility',
    name: { en: 'Speech to Text', ta: 'பேச்சை உரையாக்கி' },
    description: {
      en: 'Dictate notes hands-free in English (India) or Tamil using your microphone.',
      ta: 'உங்கள் குரல் மூலம் ஆங்கிலம் அல்லது தமிழில் நேரடியாகத் தட்டச்சு செய்யுங்கள்.',
    },
    instructions: {
      en: 'Choose English or Tamil language, click Start Listening, and speak clearly into your mic.',
      ta: 'தமிழ் அல்லது ஆங்கிலத்தைத் தேர்ந்தெடுத்து மைக் மூலம் பேசினால் உரையாக மாறும்.',
    },
    keywords: ['voice typing', 'dictation', 'mic', 'tamil voice', 'குரல் தட்டச்சு'],
    iconName: 'Mic',
  },
  {
    id: 'reading-mode',
    category: 'accessibility',
    name: { en: 'Reading Mode', ta: 'அமைதியான வாசிப்பு முறை' },
    description: {
      en: 'Read long articles without distractions with customizable paper colour, font size, and line spacing.',
      ta: 'நீண்ட கட்டுரைகளைக் கண்களுக்கு சிரமமின்றிப் படிக்க வண்ணம், எழுத்து அளவு மற்றும் இடைவெளி மாற்றம்.',
    },
    instructions: {
      en: 'Paste any long text and switch to Clean Reader View with warm paper, light, or dark theme.',
      ta: 'படிக்க வேண்டிய உரையை உள்ளிட்டுக் கண்களுக்கு இதமான வாசிப்புத் திரையில் படியுங்கள்.',
    },
    keywords: ['focus reader', 'dyslexia friendly', 'sepia', 'வாசிப்பு'],
    iconName: 'BookOpenText',
  },
  {
    id: 'font-size-controller',
    category: 'accessibility',
    name: { en: 'Font Size Controller', ta: 'எழுத்து அளவுக் கட்டுப்பாடு' },
    description: {
      en: 'Preview readability sizes and adjust EverydayHub text size across the entire site (85%–135%).',
      ta: 'கணினி மற்றும் மொபைலில் எளிதாகப் படிக்க எழுத்துகளின் அளவைப் பெரிதாக்க அல்லது சிறிதாக்க.',
    },
    instructions: {
      en: 'Use the slider to change the live site font scale and test English/Tamil sample paragraphs.',
      ta: 'ஸ்லைடரை நகர்த்தி முழு தளத்தின் எழுத்து அளவையும் உங்களுக்கு ஏற்றவாறு மாற்றுங்கள்.',
    },
    keywords: ['zoom', 'large text', 'vision', 'எழுத்து அளவு'],
    iconName: 'Type',
  },
  {
    id: 'high-contrast-mode',
    category: 'accessibility',
    name: { en: 'High Contrast Mode', ta: 'உயர் மாறுபாடு முறை' },
    description: {
      en: 'Enable high-contrast site visibility and check foreground/background WCAG contrast ratios.',
      ta: 'தெளிவான பார்வைக்காக உயர் மாறுபாடு முறையை இயக்கவும் மற்றும் வண்ண மாறுபாட்டைச் சோதிக்கவும்.',
    },
    instructions: {
      en: 'Toggle site-wide High Contrast Mode or enter two colours to check accessibility compliance.',
      ta: 'உயர் மாறுபாடு முறையை இயக்கவும் அல்லது இரண்டு வண்ணங்களின் தெளிவுத் தரத்தைச் சோதிக்கவும்.',
    },
    keywords: ['wcag', 'low vision', 'accessibility', 'மாறுபாடு'],
    iconName: 'Contrast',
  },

  // J. Daily Life Tools (6)
  {
    id: 'date-calculator',
    category: 'daily',
    name: { en: 'Date Calculator', ta: 'தேதி கணிப்பான்' },
    description: {
      en: 'Add or subtract days, weeks, months, or years from any date and check leap years.',
      ta: 'ஒரு தேதியுடன் நாட்கள், வாரங்கள், மாதங்களைக் கூட்டவோ கழிக்கவோ உதவும் கருவி.',
    },
    instructions: {
      en: 'Choose a starting date, select Add or Subtract, and enter days, weeks, months, or years.',
      ta: 'தொடக்கத் தேதியைத் தேர்ந்தெடுத்து கூட்ட அல்லது கழிக்க வேண்டிய நாட்களை உள்ளிடவும்.',
    },
    keywords: ['add days', 'deadline', 'calendar', 'தேதி'],
    iconName: 'CalendarPlus',
  },
  {
    id: 'days-between-dates',
    category: 'daily',
    name: { en: 'Days Between Dates', ta: 'தேதிகளுக்கு இடையிலான நாட்கள்' },
    description: {
      en: 'Find exact total days, weeks, months, and working weekdays between any two dates.',
      ta: 'இரண்டு தேதிகளுக்கு இடையே உள்ள மொத்த நாட்கள், வாரங்கள் மற்றும் வேலை நாட்களைக் கணக்கிட.',
    },
    instructions: {
      en: 'Pick a start date and an end date to see total calendar days and weekdays.',
      ta: 'தொடக்க மற்றும் முடிவுத் தேதிகளைத் தேர்ந்தெடுத்தால் இடைப்பட்ட நாட்கள் கிடைக்கும்.',
    },
    keywords: ['duration', 'working days', 'date diff', 'நாட்கள்'],
    iconName: 'CalendarRange',
  },
  {
    id: 'random-number-generator',
    category: 'daily',
    name: { en: 'Random Number Generator', ta: 'சீரற்ற எண் உருவாக்கி' },
    description: {
      en: 'Generate random numbers, lottery/raffle picks without repeats, dice rolls, and coin flips.',
      ta: 'குலுக்கல் எண்கள், பகடை உருட்டல் மற்றும் நாணயம் சுண்டுதல் ஆகியவற்றை எளிதாகச் செய்ய.',
    },
    instructions: {
      en: 'Set Min, Max, and Count (or use Dice / Coin Toss presets) and click Generate.',
      ta: 'குறைந்தபட்ச மற்றும் அதிகபட்ச எண்களை உள்ளிட்டு உருவாக்கு பொத்தானை அழுத்தவும்.',
    },
    keywords: ['dice', 'coin toss', 'raffle', 'lucky draw', 'சீரற்ற எண்'],
    iconName: 'Dices',
  },
  {
    id: 'decision-picker',
    category: 'daily',
    name: { en: 'Decision Picker', ta: 'முடிவு எடுக்கும் கருவி' },
    description: {
      en: 'Struggling to decide? Enter options like dinner spots or tasks and let the picker choose fairly.',
      ta: 'என்ன சமைப்பது, எங்கே செல்வது போன்ற குழப்பங்களுக்குச் சீரான முறையில் ஒரு முடிவைத் தேர்ந்தெடுக்க.',
    },
    instructions: {
      en: 'Add your choices one per line or load a preset, then click Pick One.',
      ta: 'உங்கள் விருப்பங்களை வரிக்கு ஒன்றாக உள்ளிட்டுத் தேர்ந்தெடு பொத்தானை அழுத்தவும்.',
    },
    keywords: ['random choice', 'wheel', 'spinner', 'முடிவு'],
    iconName: 'Shuffle',
  },
  {
    id: 'recipe-measurement-converter',
    category: 'daily',
    name: { en: 'Recipe Measurement Converter', ta: 'சமையல் அளவீடு மாற்றி' },
    description: {
      en: 'Convert cups, tablespoons, teaspoons, ml, grams, ounces, and oven °C/°F temperatures.',
      ta: 'கப், டீஸ்பூன், மில்லி லிட்டர், கிராம் மற்றும் ஓவன் வெப்பநிலையை எளிதாக மாற்ற.',
    },
    instructions: {
      en: 'Enter quantity and unit to convert kitchen volumes, weights, or oven temperatures.',
      ta: 'அளவையும் அலகையும் உள்ளிட்டால் மற்ற சமையல் அளவீடுகளுக்கு உடனடியாக மாறும்.',
    },
    keywords: ['cooking', 'baking', 'cups', 'ml', 'grams', 'சமையல்', 'அளவு'],
    iconName: 'CookingPot',
  },
  {
    id: 'shopping-checklist',
    category: 'daily',
    name: { en: 'Shopping Checklist', ta: 'மளிகை & பொருட்கள் பட்டியல்' },
    description: {
      en: 'Create categorized grocery and household lists with quantity, ₹ budget estimate, and tick-off.',
      ta: 'மளிகை மற்றும் வீட்டுப் பொருட்களை விலை மதிப்பீட்டுடன் (₹) பட்டியலிட்டுச் சரிபார்க்க.',
    },
    instructions: {
      en: 'Add items with quantity and estimated price (₹), or load an Indian kitchen starter list.',
      ta: 'பொருட்களின் பெயர், அளவு மற்றும் உத்தேச விலையைச் சேர்த்து பட்டியலை உருவாக்குங்கள்.',
    },
    keywords: ['grocery', 'kirana', 'market', 'supermarket', 'மளிகை', 'பட்டியல்'],
    iconName: 'ShoppingCart',
    popular: true,
  },
];

export function getCategoryById(id: string): CategoryMeta | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

export function getToolById(id: string): ToolMeta | undefined {
  return TOOLS.find((t) => t.id === id);
}
