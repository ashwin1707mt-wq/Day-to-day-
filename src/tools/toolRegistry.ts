import React, { lazy } from 'react';

export const TOOL_COMPONENTS: Record<
  string,
  React.LazyExoticComponent<React.ComponentType>
> = {
  // Education
  'scientific-calculator': lazy(() => import('@/src/tools/education/ScientificCalculator')),
  'percentage-calculator': lazy(() => import('@/src/tools/education/PercentageCalculator')),
  'gpa-cgpa-calculator': lazy(() => import('@/src/tools/education/GpaCgpaCalculator')),
  'age-calculator': lazy(() => import('@/src/tools/education/AgeCalculator')),
  'study-timetable-generator': lazy(() => import('@/src/tools/education/StudyTimetableGenerator')),
  'word-counter': lazy(() => import('@/src/tools/education/WordCounter')),
  'exam-countdown-calculator': lazy(() => import('@/src/tools/education/ExamCountdownCalculator')),
  'voice-doubt-assistant': lazy(() => import('@/src/tools/education/VoiceDoubtAssistant')),

  // PDF & Document
  'pdf-merger': lazy(() => import('@/src/tools/pdf/PdfMerger')),
  'pdf-splitter': lazy(() => import('@/src/tools/pdf/PdfSplitter')),
  'pdf-to-image': lazy(() => import('@/src/tools/pdf/PdfToImage')),
  'image-to-pdf': lazy(() => import('@/src/tools/pdf/ImageToPdf')),
  'text-file-viewer': lazy(() => import('@/src/tools/pdf/TextFileViewer')),
  'text-formatter': lazy(() => import('@/src/tools/pdf/TextFormatter')),

  // Image
  'image-compressor': lazy(() => import('@/src/tools/image/ImageCompressor')),
  'image-resizer': lazy(() => import('@/src/tools/image/ImageResizer')),
  'image-format-converter': lazy(() => import('@/src/tools/image/ImageFormatConverter')),
  'image-cropper': lazy(() => import('@/src/tools/image/ImageCropper')),
  'jpg-to-png-converter': lazy(() => import('@/src/tools/image/JpgToPngConverter')),

  // Finance
  'monthly-budget-planner': lazy(() => import('@/src/tools/finance/MonthlyBudgetPlanner')),
  'expense-tracker': lazy(() => import('@/src/tools/finance/ExpenseTracker')),
  'emi-calculator': lazy(() => import('@/src/tools/finance/EmiCalculator')),
  'gst-calculator': lazy(() => import('@/src/tools/finance/GstCalculator')),
  'discount-calculator': lazy(() => import('@/src/tools/finance/DiscountCalculator')),
  'savings-goal-calculator': lazy(() => import('@/src/tools/finance/SavingsGoalCalculator')),

  // Productivity
  'todo-list': lazy(() => import('@/src/tools/productivity/TodoList')),
  'notes-app': lazy(() => import('@/src/tools/productivity/NotesApp')),
  'daily-planner': lazy(() => import('@/src/tools/productivity/DailyPlanner')),
  'pomodoro-timer': lazy(() => import('@/src/tools/productivity/PomodoroTimer')),
  'habit-tracker': lazy(() => import('@/src/tools/productivity/HabitTracker')),
  'checklist-generator': lazy(() => import('@/src/tools/productivity/ChecklistGenerator')),
  'survey-creator': lazy(() => import('@/src/tools/productivity/SurveyCreator')),

  // Language
  'english-to-tamil-dictionary': lazy(() => import('@/src/tools/language/EnglishToTamilDictionary')),
  'tamil-to-english-dictionary': lazy(() => import('@/src/tools/language/TamilToEnglishDictionary')),
  'text-case-converter': lazy(() => import('@/src/tools/language/TextCaseConverter')),
  'grammar-practice': lazy(() => import('@/src/tools/language/GrammarPractice')),
  'vocabulary-builder': lazy(() => import('@/src/tools/language/VocabularyBuilder')),
  'multi-language-translator': lazy(() => import('@/src/tools/language/MultiLanguageTranslator')),

  // Technology
  'qr-code-generator': lazy(() => import('@/src/tools/technology/QrCodeGenerator')),
  'password-generator': lazy(() => import('@/src/tools/technology/PasswordGenerator')),
  'url-encoder-decoder': lazy(() => import('@/src/tools/technology/UrlEncoderDecoder')),
  'base64-encoder-decoder': lazy(() => import('@/src/tools/technology/Base64EncoderDecoder')),
  'html-formatter': lazy(() => import('@/src/tools/technology/HtmlFormatter')),
  'json-formatter': lazy(() => import('@/src/tools/technology/JsonFormatter')),
  'colour-picker': lazy(() => import('@/src/tools/technology/ColourPicker')),

  // Travel
  'distance-unit-converter': lazy(() => import('@/src/tools/travel/DistanceUnitConverter')),
  'temperature-converter': lazy(() => import('@/src/tools/travel/TemperatureConverter')),
  'time-zone-converter': lazy(() => import('@/src/tools/travel/TimeZoneConverter')),
  'travel-budget-calculator': lazy(() => import('@/src/tools/travel/TravelBudgetCalculator')),
  'fuel-cost-calculator': lazy(() => import('@/src/tools/travel/FuelCostCalculator')),
  'gps-tracking-agent': lazy(() => import('@/src/tools/travel/GpsTrackingAgent')),
  'quick-place-distance': lazy(() => import('@/src/tools/travel/QuickPlaceDistance')),

  // Accessibility
  'text-to-speech': lazy(() => import('@/src/tools/accessibility/TextToSpeech')),
  'speech-to-text': lazy(() => import('@/src/tools/accessibility/SpeechToText')),
  'reading-mode': lazy(() => import('@/src/tools/accessibility/ReadingMode')),
  'font-size-controller': lazy(() => import('@/src/tools/accessibility/FontSizeController')),
  'high-contrast-mode': lazy(() => import('@/src/tools/accessibility/HighContrastMode')),

  // Daily Life
  'date-calculator': lazy(() => import('@/src/tools/daily/DateCalculator')),
  'days-between-dates': lazy(() => import('@/src/tools/daily/DaysBetweenDates')),
  'random-number-generator': lazy(() => import('@/src/tools/daily/RandomNumberGenerator')),
  'decision-picker': lazy(() => import('@/src/tools/daily/DecisionPicker')),
  'recipe-measurement-converter': lazy(() => import('@/src/tools/daily/RecipeMeasurementConverter')),
  'shopping-checklist': lazy(() => import('@/src/tools/daily/ShoppingChecklist')),
  'period-tracker': lazy(() => import('@/src/tools/daily/PeriodTracker')),
  'phone-number-tracker': lazy(() => import('@/src/tools/daily/PhoneNumberTracker')),
};
