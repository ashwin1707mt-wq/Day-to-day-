export interface DictEntry {
  en: string;
  ta: string;
  phonetic: string; // Tanglish pronunciation
  pos: 'Noun' | 'Verb' | 'Adjective' | 'Adverb' | 'Phrase';
  topic: 'Everyday' | 'Education' | 'Business' | 'Tech' | 'Travel' | 'Food' | 'Health';
  exampleEn: string;
  exampleTa: string;
}

export const DICTIONARY_ENTRIES: DictEntry[] = [
  // Everyday
  { en: 'Hello / Greetings', ta: 'வணக்கம்', phonetic: 'vanakkam', pos: 'Phrase', topic: 'Everyday', exampleEn: 'Hello, how are you?', exampleTa: 'வணக்கம், நீங்கள் எப்படி இருக்கிறீர்கள்?' },
  { en: 'Thank you', ta: 'நன்றி', phonetic: 'nanri', pos: 'Phrase', topic: 'Everyday', exampleEn: 'Thank you for your help.', exampleTa: 'உங்கள் உதவிக்கு நன்றி.' },
  { en: 'Please', ta: 'தயவுசெய்து', phonetic: 'dhayavuseidhu', pos: 'Phrase', topic: 'Everyday', exampleEn: 'Please sit down.', exampleTa: 'தயவுசெய்து அமருங்கள்.' },
  { en: 'Sorry', ta: 'மன்னிக்கவும்', phonetic: 'mannikkavum', pos: 'Phrase', topic: 'Everyday', exampleEn: 'Sorry for the delay.', exampleTa: 'தாமதத்திற்கு மன்னிக்கவும்.' },
  { en: 'Water', ta: 'தண்ணீர்', phonetic: 'thanneer', pos: 'Noun', topic: 'Everyday', exampleEn: 'Drink plenty of water.', exampleTa: 'நிறைய தண்ணீர் குடியுங்கள்.' },
  { en: 'Home / House', ta: 'வீடு', phonetic: 'veedu', pos: 'Noun', topic: 'Everyday', exampleEn: 'I am going home.', exampleTa: 'நான் வீட்டிற்குச் செல்கிறேன்.' },
  { en: 'Family', ta: 'குடும்பம்', phonetic: 'kudumbam', pos: 'Noun', topic: 'Everyday', exampleEn: 'Family comes first.', exampleTa: 'குடும்பம் முதன்மையானது.' },
  { en: 'Friend', ta: 'நண்பர்', phonetic: 'nanbar', pos: 'Noun', topic: 'Everyday', exampleEn: 'He is my close friend.', exampleTa: 'அவர் என் நெருங்கிய நண்பர்.' },
  { en: 'Morning', ta: 'காலை', phonetic: 'kaalai', pos: 'Noun', topic: 'Everyday', exampleEn: 'Good morning everyone.', exampleTa: 'அனைவருக்கும் காலை வணக்கம்.' },
  { en: 'Night', ta: 'இரவு', phonetic: 'iravu', pos: 'Noun', topic: 'Everyday', exampleEn: 'Sleep well tonight.', exampleTa: 'இன்று இரவு நன்றாகத் தூங்குங்கள்.' },
  { en: 'Time', ta: 'நேரம்', phonetic: 'neram', pos: 'Noun', topic: 'Everyday', exampleEn: 'Time is very valuable.', exampleTa: 'நேரம் மிகவும் மதிப்புமிக்கது.' },
  { en: 'Today', ta: 'இன்று', phonetic: 'indru', pos: 'Adverb', topic: 'Everyday', exampleEn: 'Today is a holiday.', exampleTa: 'இன்று விடுமுறை நாள்.' },
  { en: 'Tomorrow', ta: 'நாளை', phonetic: 'naalai', pos: 'Adverb', topic: 'Everyday', exampleEn: 'We will meet tomorrow.', exampleTa: 'நாம் நாளை சந்திப்போம்.' },
  { en: 'Yesterday', ta: 'நேற்று', phonetic: 'netru', pos: 'Adverb', topic: 'Everyday', exampleEn: 'It rained yesterday.', exampleTa: 'நேற்று மழை பெய்தது.' },
  { en: 'Help', ta: 'உதவி', phonetic: 'udhavi', pos: 'Noun', topic: 'Everyday', exampleEn: 'Do you need any help?', exampleTa: 'உங்களுக்கு ஏதேனும் உதவி தேவையா?' },
  { en: 'Work', ta: 'வேலை', phonetic: 'velai', pos: 'Noun', topic: 'Everyday', exampleEn: 'Finish your work on time.', exampleTa: 'உங்கள் வேலையை நேரத்திற்கு முடியுங்கள்.' },
  { en: 'Happiness', ta: 'மகிழ்ச்சி', phonetic: 'magizhchi', pos: 'Noun', topic: 'Everyday', exampleEn: 'I wish you happiness.', exampleTa: 'உங்களுக்கு மகிழ்ச்சி உண்டாக வாழ்த்துகிறேன்.' },
  { en: 'Peace', ta: 'அமைதி', phonetic: 'amaidhi', pos: 'Noun', topic: 'Everyday', exampleEn: 'Keep peace in the room.', exampleTa: 'அறையில் அமைதி காக்கவும்.' },
  { en: 'Truth', ta: 'உண்மை', phonetic: 'unmai', pos: 'Noun', topic: 'Everyday', exampleEn: 'Always speak the truth.', exampleTa: 'எப்போதும் உண்மை பேசுங்கள்.' },
  { en: 'Love / Affection', ta: 'அன்பு', phonetic: 'anbu', pos: 'Noun', topic: 'Everyday', exampleEn: 'Show kindness and love.', exampleTa: 'கருணையும் அன்பும் காட்டுங்கள்.' },
  { en: 'Clean', ta: 'சுத்தமான', phonetic: 'suththamaana', pos: 'Adjective', topic: 'Everyday', exampleEn: 'Keep the street clean.', exampleTa: 'தெருவைச் சுத்தமாக வைத்திருங்கள்.' },
  { en: 'Easy', ta: 'எளிதான', phonetic: 'elidhaana', pos: 'Adjective', topic: 'Everyday', exampleEn: 'This method is very easy.', exampleTa: 'இந்த முறை மிகவும் எளிதானது.' },
  { en: 'Difficult', ta: 'கடினமான', phonetic: 'kadinamaana', pos: 'Adjective', topic: 'Everyday', exampleEn: 'Nothing is too difficult with practice.', exampleTa: 'பயிற்சியால் எதுவும் கடினமானதில்லை.' },
  { en: 'Fast / Quick', ta: 'வேகமான', phonetic: 'vegamaana', pos: 'Adjective', topic: 'Everyday', exampleEn: 'Take the fast train.', exampleTa: 'வேகமான ரயிலில் செல்லுங்கள்.' },
  { en: 'Wait', ta: 'காத்திரு', phonetic: 'kaaththiru', pos: 'Verb', topic: 'Everyday', exampleEn: 'Please wait a minute.', exampleTa: 'தயவுசெய்து ஒரு நிமிடம் காத்திருங்கள்.' },

  // Education
  { en: 'Book', ta: 'புத்தகம்', phonetic: 'puththagam', pos: 'Noun', topic: 'Education', exampleEn: 'Open your book to page ten.', exampleTa: 'உங்கள் புத்தகத்தில் பக்கம் பத்தைத் திறக்கவும்.' },
  { en: 'School', ta: 'பள்ளி', phonetic: 'palli', pos: 'Noun', topic: 'Education', exampleEn: 'The school starts at nine.', exampleTa: 'பள்ளி ஒன்பது மணிக்குத் தொடங்குகிறது.' },
  { en: 'College', ta: 'கல்லூரி', phonetic: 'kalloori', pos: 'Noun', topic: 'Education', exampleEn: 'She studies at an engineering college.', exampleTa: 'அவள் பொறியியல் கல்லூரியில் படிக்கிறாள்.' },
  { en: 'Student', ta: 'மாணவர்', phonetic: 'maanavar', pos: 'Noun', topic: 'Education', exampleEn: 'Every student got a certificate.', exampleTa: 'ஒவ்வொரு மாணவரும் சான்றிதழ் பெற்றனர்.' },
  { en: 'Teacher', ta: 'ஆசிரியர்', phonetic: 'aasiriyar', pos: 'Noun', topic: 'Education', exampleEn: 'Respect your teacher.', exampleTa: 'உங்கள் ஆசிரியரை மதியுங்கள்.' },
  { en: 'Exam', ta: 'தேர்வு', phonetic: 'thervu', pos: 'Noun', topic: 'Education', exampleEn: 'Prepare well for the exam.', exampleTa: 'தேர்வுக்கு நன்றாகத் தயாராகுங்கள்.' },
  { en: 'Knowledge', ta: 'அறிவு', phonetic: 'arivu', pos: 'Noun', topic: 'Education', exampleEn: 'Knowledge gives confidence.', exampleTa: 'அறிவு தன்னம்பிக்கையைத் தரும்.' },
  { en: 'Science', ta: 'அறிவியல்', phonetic: 'ariviyal', pos: 'Noun', topic: 'Education', exampleEn: 'Science explains nature.', exampleTa: 'அறிவியல் இயற்கையை விளக்குகிறது.' },
  { en: 'Mathematics', ta: 'கணிதம்', phonetic: 'kanidham', pos: 'Noun', topic: 'Education', exampleEn: 'Practice mathematics daily.', exampleTa: 'தினமும் கணிதம் பயிற்சி செய்யுங்கள்.' },
  { en: 'History', ta: 'வரலாறு', phonetic: 'varalaaru', pos: 'Noun', topic: 'Education', exampleEn: 'Read world history.', exampleTa: 'உலக வரலாற்றைப் படியுங்கள்.' },
  { en: 'Library', ta: 'நூலகம்', phonetic: 'noolagam', pos: 'Noun', topic: 'Education', exampleEn: 'The library is quiet.', exampleTa: 'நூலகம் அமைதியாக உள்ளது.' },
  { en: 'Question', ta: 'கேள்வி', phonetic: 'kelvi', pos: 'Noun', topic: 'Education', exampleEn: 'Ask a clear question.', exampleTa: 'தெளிவான கேள்வியைக் கேளுங்கள்.' },
  { en: 'Answer', ta: 'பதில்', phonetic: 'badhil', pos: 'Noun', topic: 'Education', exampleEn: 'Write the correct answer.', exampleTa: 'சரியான பதிலை எழுதுங்கள்.' },
  { en: 'Read', ta: 'படி', phonetic: 'padi', pos: 'Verb', topic: 'Education', exampleEn: 'Read newspapers every morning.', exampleTa: 'தினமும் காலையில் செய்தித்தாள் படியுங்கள்.' },
  { en: 'Write', ta: 'எழுது', phonetic: 'ezhudhu', pos: 'Verb', topic: 'Education', exampleEn: 'Write neatly in your notebook.', exampleTa: 'நோட்டில் அழகாக எழுதுங்கள்.' },
  { en: 'Learn', ta: 'கற்றுக்கொள்', phonetic: 'katrukkol', pos: 'Verb', topic: 'Education', exampleEn: 'Never stop learning.', exampleTa: 'கற்றுக்கொள்வதை ஒருபோதும் நிறுத்தாதீர்கள்.' },
  { en: 'Certificate', ta: 'சான்றிதழ்', phonetic: 'saandridhazh', pos: 'Noun', topic: 'Education', exampleEn: 'Bring your original certificate.', exampleTa: 'உங்கள் அசல் சான்றிதழைக் கொண்டு வாருங்கள்.' },
  { en: 'Scholarship', ta: 'கல்வி உதவித்தொகை', phonetic: 'kalvi udhaviththogai', pos: 'Noun', topic: 'Education', exampleEn: 'Apply for the scholarship online.', exampleTa: 'கல்வி உதவித்தொகைக்கு ஆன்லைனில் விண்ணப்பிக்கவும்.' },

  // Business & Finance
  { en: 'Money', ta: 'பணம்', phonetic: 'panam', pos: 'Noun', topic: 'Business', exampleEn: 'Save money for emergencies.', exampleTa: 'அவசர தேவைக்காகப் பணத்தைச் சேமியுங்கள்.' },
  { en: 'Bank', ta: 'வங்கி', phonetic: 'vangi', pos: 'Noun', topic: 'Business', exampleEn: 'Visit the bank before 3 PM.', exampleTa: 'மதியம் 3 மணிக்கு முன் வங்கிக்குச் செல்லுங்கள்.' },
  { en: 'Savings', ta: 'சேமிப்பு', phonetic: 'semippu', pos: 'Noun', topic: 'Business', exampleEn: 'Monthly savings build security.', exampleTa: 'மாதாந்திர சேமிப்பு பாதுகாப்பைத் தரும்.' },
  { en: 'Expense', ta: 'செலவு', phonetic: 'selavu', pos: 'Noun', topic: 'Business', exampleEn: 'Track every small expense.', exampleTa: 'ஒவ்வொரு சிறிய செலவையும் கணக்கிடுங்கள்.' },
  { en: 'Income', ta: 'வருமானம்', phonetic: 'varumaanam', pos: 'Noun', topic: 'Business', exampleEn: 'Plan your budget from income.', exampleTa: 'வருமானத்திற்கு ஏற்ப பட்ஜெட் போடுங்கள்.' },
  { en: 'Profit', ta: 'லாபம்', phonetic: 'laabam', pos: 'Noun', topic: 'Business', exampleEn: 'The shop earned good profit.', exampleTa: 'கடைக்கு நல்ல லாபம் கிடைத்தது.' },
  { en: 'Loan', ta: 'கடன்', phonetic: 'kadan', pos: 'Noun', topic: 'Business', exampleEn: 'Compare loan interest rates.', exampleTa: 'கடன் வட்டி விகிதங்களை ஒப்பிடுங்கள்.' },
  { en: 'Interest', ta: 'வட்டி', phonetic: 'vatti', pos: 'Noun', topic: 'Business', exampleEn: 'Fixed deposits pay steady interest.', exampleTa: 'நிலையான வைப்புத் தொகைக்கு வட்டி கிடைக்கும்.' },
  { en: 'Tax', ta: 'வரி', phonetic: 'vari', pos: 'Noun', topic: 'Business', exampleEn: 'Include GST tax on the bill.', exampleTa: 'ரசீதில் GST வரியைச் சேர்க்கவும்.' },
  { en: 'Discount', ta: 'தள்ளுபடி', phonetic: 'thallubadi', pos: 'Noun', topic: 'Business', exampleEn: 'Festival sale offers 20% discount.', exampleTa: 'பண்டிகை விற்பனையில் 20% தள்ளுபடி உள்ளது.' },
  { en: 'Invoice / Bill', ta: 'ரசீது', phonetic: 'raseedhu', pos: 'Noun', topic: 'Business', exampleEn: 'Always collect your bill.', exampleTa: 'எப்போதும் உங்கள் ரசீதைப் பெற்றுக் கொள்ளுங்கள்.' },
  { en: 'Customer', ta: 'வாடிக்கையாளர்', phonetic: 'vaadikkaiyaalar', pos: 'Noun', topic: 'Business', exampleEn: 'Customer service is vital.', exampleTa: 'வாடிக்கையாளர் சேவை மிக முக்கியம்.' },
  { en: 'Business', ta: 'வணிகம் / தொழில்', phonetic: 'vanigam', pos: 'Noun', topic: 'Business', exampleEn: 'Small businesses create jobs.', exampleTa: 'சிறு தொழில்கள் வேலைவாய்ப்பை உருவாக்குகின்றன.' },
  { en: 'Price', ta: 'விலை', phonetic: 'vilai', pos: 'Noun', topic: 'Business', exampleEn: 'Check the price before buying.', exampleTa: 'வாங்குவதற்கு முன் விலையைச் சரிபார்க்கவும்.' },

  // Technology
  { en: 'Computer', ta: 'கணினி', phonetic: 'kanini', pos: 'Noun', topic: 'Tech', exampleEn: 'Switch off the computer after use.', exampleTa: 'பயன்படுத்திய பின் கணினியை அணைக்கவும்.' },
  { en: 'Internet', ta: 'இணையம்', phonetic: 'inaiyam', pos: 'Noun', topic: 'Tech', exampleEn: 'High-speed internet helps learning.', exampleTa: 'அதிவேக இணையம் கற்றலுக்கு உதவுகிறது.' },
  { en: 'Website', ta: 'இணையதளம்', phonetic: 'inaiyathalam', pos: 'Noun', topic: 'Tech', exampleEn: 'Bookmark this useful website.', exampleTa: 'இந்தப் பயனுள்ள இணையதளத்தைச் சேமித்து வையுங்கள்.' },
  { en: 'Password', ta: 'கடவுச்சொல்', phonetic: 'kadavuchol', pos: 'Noun', topic: 'Tech', exampleEn: 'Never share your password.', exampleTa: 'உங்கள் கடவுச்சொல்லை யாரிடமும் பகிராதீர்கள்.' },
  { en: 'File', ta: 'கோப்பு', phonetic: 'koppu', pos: 'Noun', topic: 'Tech', exampleEn: 'Save the file as PDF.', exampleTa: 'கோப்பை PDF-ஆக சேமிக்கவும்.' },
  { en: 'Download', ta: 'பதிவிறக்கம்', phonetic: 'padhivirakkam', pos: 'Noun', topic: 'Tech', exampleEn: 'Click to download your document.', exampleTa: 'உங்கள் ஆவணத்தைப் பதிவிறக்க கிளிக் செய்யவும்.' },
  { en: 'Upload', ta: 'பதிவேற்றம்', phonetic: 'padhivetram', pos: 'Noun', topic: 'Tech', exampleEn: 'Upload a clear passport photo.', exampleTa: 'தெளிவான பாஸ்போர்ட் புகைப்படத்தைப் பதிவேற்றவும்.' },
  { en: 'Search', ta: 'தேடு', phonetic: 'thedu', pos: 'Verb', topic: 'Tech', exampleEn: 'Search for the tool above.', exampleTa: 'மேலே உள்ள கருவியைத் தேடுங்கள்.' },
  { en: 'Settings', ta: 'அமைப்புகள்', phonetic: 'amaippugal', pos: 'Noun', topic: 'Tech', exampleEn: 'Open browser settings.', exampleTa: 'உலாவி அமைப்புகளைத் திறக்கவும்.' },
  { en: 'Message', ta: 'செய்தி', phonetic: 'seidhi', pos: 'Noun', topic: 'Tech', exampleEn: 'Send a short message.', exampleTa: 'சுருக்கமான செய்தியை அனுப்பவும்.' },
  { en: 'Language', ta: 'மொழி', phonetic: 'mozhi', pos: 'Noun', topic: 'Tech', exampleEn: 'Choose Tamil or English language.', exampleTa: 'தமிழ் அல்லது ஆங்கில மொழியைத் தேர்ந்தெடுக்கவும்.' },
  { en: 'Security', ta: 'பாதுகாப்பு', phonetic: 'paadhugaappu', pos: 'Noun', topic: 'Tech', exampleEn: 'Enable two-step security.', exampleTa: 'இரு-படிப் பாதுகாப்பை இயக்கவும்.' },

  // Travel
  { en: 'Travel / Journey', ta: 'பயணம்', phonetic: 'payanam', pos: 'Noun', topic: 'Travel', exampleEn: 'Have a safe journey!', exampleTa: 'இனிய பாதுகாப்பான பயணம் அமையட்டும்!' },
  { en: 'Train', ta: 'தொடர்வண்டி / ரயில்', phonetic: 'thodar vandi', pos: 'Noun', topic: 'Travel', exampleEn: 'The express train arrives at platform 2.', exampleTa: 'விரைவு ரயில் நடைமேடை 2-க்கு வருகிறது.' },
  { en: 'Bus', ta: 'பேருந்து', phonetic: 'perundhu', pos: 'Noun', topic: 'Travel', exampleEn: 'Catch the morning bus.', exampleTa: 'காலைப் பேருந்தைப் பிடியுங்கள்.' },
  { en: 'Ticket', ta: 'பயணச்சீட்டு', phonetic: 'payanacheettu', pos: 'Noun', topic: 'Travel', exampleEn: 'Keep your ticket handy.', exampleTa: 'உங்கள் பயணச்சீட்டைக் கையில் வைத்திருங்கள்.' },
  { en: 'Station', ta: 'நிலையம்', phonetic: 'nilaiyam', pos: 'Noun', topic: 'Travel', exampleEn: 'Meet me at the railway station.', exampleTa: 'ரயில் நிலையத்தில் என்னைச் சந்தியுங்கள்.' },
  { en: 'Road', ta: 'சாலை', phonetic: 'saalai', pos: 'Noun', topic: 'Travel', exampleEn: 'Drive carefully on wet roads.', exampleTa: 'ஈரமான சாலைகளில் கவனமாக ஓட்டுங்கள்.' },
  { en: 'Distance', ta: 'தூரம்', phonetic: 'dhooram', pos: 'Noun', topic: 'Travel', exampleEn: 'What is the distance to Madurai?', exampleTa: 'மதுரைக்கு எவ்வளவு தூரம்?' },
  { en: 'Map', ta: 'வரைபடம்', phonetic: 'varaipadam', pos: 'Noun', topic: 'Travel', exampleEn: 'Check the route on the map.', exampleTa: 'வரைபடத்தில் வழியைப் பாருங்கள்.' },
  { en: 'Fuel', ta: 'எரிபொருள்', phonetic: 'eriporul', pos: 'Noun', topic: 'Travel', exampleEn: 'Refill fuel before the highway.', exampleTa: 'நெடுஞ்சாலைக்கு முன் எரிபொருள் நிரப்புங்கள்.' },
  { en: 'Weather', ta: 'வானிலை', phonetic: 'vaanilai', pos: 'Noun', topic: 'Travel', exampleEn: 'The weather is pleasant today.', exampleTa: 'இன்று வானிலை இனிமையாக உள்ளது.' },

  // Food & Health
  { en: 'Food', ta: 'உணவு', phonetic: 'unavu', pos: 'Noun', topic: 'Food', exampleEn: 'Healthy food keeps you energetic.', exampleTa: 'ஆரோக்கியமான உணவு உற்சாகத்தைத் தரும்.' },
  { en: 'Rice', ta: 'அரிசி / சாதம்', phonetic: 'arisi', pos: 'Noun', topic: 'Food', exampleEn: 'Steamed rice with sambar.', exampleTa: 'சாதம் மற்றும் சாம்பார்.' },
  { en: 'Milk', ta: 'பால்', phonetic: 'paal', pos: 'Noun', topic: 'Food', exampleEn: 'Boil the milk properly.', exampleTa: 'பாலை நன்றாகக் காய்ச்சுங்கள்.' },
  { en: 'Vegetable', ta: 'காய்கறி', phonetic: 'kaaigari', pos: 'Noun', topic: 'Food', exampleEn: 'Buy fresh vegetables.', exampleTa: 'புதிய காய்கறிகளை வாங்குங்கள்.' },
  { en: 'Fruit', ta: 'பழம்', phonetic: 'pazham', pos: 'Noun', topic: 'Food', exampleEn: 'Eat seasonal fruits daily.', exampleTa: 'தினமும் பருவகாலப் பழங்களைச் சாப்பிடுங்கள்.' },
  { en: 'Salt', ta: 'உப்பு', phonetic: 'uppu', pos: 'Noun', topic: 'Food', exampleEn: 'Add a pinch of salt.', exampleTa: 'ஒரு சிட்டிகை உப்பு சேர்க்கவும்.' },
  { en: 'Sugar', ta: 'சர்க்கரை', phonetic: 'sarkkarai', pos: 'Noun', topic: 'Food', exampleEn: 'Less sugar in tea, please.', exampleTa: 'தேநீரில் சர்க்கரை குறைவாகப் போடுங்கள்.' },
  { en: 'Health', ta: 'ஆரோக்கியம் / நலம்', phonetic: 'aarokkiyam', pos: 'Noun', topic: 'Health', exampleEn: 'Health is wealth.', exampleTa: 'நோயற்ற வாழ்வே குறைவற்ற செல்வம்.' },
  { en: 'Medicine', ta: 'மருந்து', phonetic: 'marundhu', pos: 'Noun', topic: 'Health', exampleEn: 'Take medicine after meals.', exampleTa: 'சாப்பிட்ட பிறகு மருந்து எடுத்துக் கொள்ளுங்கள்.' },
  { en: 'Doctor', ta: 'மருத்துவர்', phonetic: 'maruththuvar', pos: 'Noun', topic: 'Health', exampleEn: 'Consult a doctor if fever persists.', exampleTa: 'காய்ச்சல் தொடர்ந்தால் மருத்துவரை அணுகவும்.' },
  { en: 'Hospital', ta: 'மருத்துவமனை', phonetic: 'maruththuvamanai', pos: 'Noun', topic: 'Health', exampleEn: 'The hospital is open 24 hours.', exampleTa: 'மருத்துவமனை 24 மணி நேரமும் திறந்திருக்கும்.' },
  { en: 'Exercise', ta: 'உடற்பயிற்சி', phonetic: 'udarpayirchi', pos: 'Noun', topic: 'Health', exampleEn: 'Morning exercise boosts focus.', exampleTa: 'காலை உடற்பயிற்சி கவனத்தை அதிகரிக்கும்.' },
];
