/**
 * Language-aware UI labels for the Dynamic Visual Workspace & Live Voice states.
 * Never forces Telugu when another language is active — defaults cleanly to English
 * when locale is undetermined or unsupported in this label table.
 */

const STRINGS = {
  'en-IN': {
    emptyWorkspace:
      'Ask about business ideas, government schemes, eligibility, documents, application steps, or your business growth.',
    statusLabels: {
      idle: 'Ready to talk',
      requesting_permission: 'Requesting microphone...',
      connecting: 'Starting live session...',
      listening: 'Listening...',
      speech_detected: 'Hearing you...',
      processing: 'Understanding...',
      assistant_speaking: 'Speaking...',
      interrupted: 'Interrupted — listening...',
      reconnecting: 'Reconnecting...',
      error: 'Needs attention',
    },
    startLive: 'Start Live Voice',
    endSession: 'End Conversation',
    interrupt: 'Interrupt',
    retry: 'Retry',
    resumeVoice: 'Resume Listening',
    textPlaceholder: 'Or type naturally in any language...',
    sttErrors: {
      quotaExceeded:
        'Voice transcription limit reached. Listening is paused — continue by typing below, or tap Retry later.',
      insufficientCredits:
        'Voice credits are exhausted. Listening is paused — continue by typing below.',
      authFailed:
        'Voice service authentication failed. Listening is paused — check backend/.env or continue by typing below.',
      notConfigured:
        'Voice transcription is not configured on the backend. Continue by typing below.',
      providerUnavailable:
        'Voice service is temporarily unavailable. Listening is paused — tap Retry when ready or continue by typing below.',
      networkError:
        'Could not reach the voice server. Listening is paused — tap Retry or continue by typing below.',
      noSpeech:
        'No clear speech was detected. Please speak again or type below.',
      generic:
        'Voice transcription failed. Listening is paused — tap Retry or continue by typing below.',
    },
    headings: {
      businessIdeas: 'Business Recommendations',
      schemes: 'Verified Government Schemes',
      eligibility: 'Eligibility Checklist',
      documents: 'Document Checklist',
      steps: 'Application Steps',
      dailySummary: 'Review Daily Summary',
      growth: 'Business Growth Overview',
    },
    eligibilityOverall: {
      potentially_eligible: 'Potentially eligible (preliminary check only)',
      not_eligible: 'One or more published conditions are not met',
      insufficient_information: 'More information needed',
      verification_required: 'Official verification required',
    },
    docStatus: { have: 'Have', need: 'Still need', unclear: 'Unclear' },
    docProgress: (have, total) => `${have} of ${total} documents marked as have`,
    met: 'Met',
    notMet: 'Not met',
    missing: 'Missing',
  },
  'te-IN': {
    emptyWorkspace:
      'వ్యాపార ఆలోచనలు, ప్రభుత్వ పథకాలు, అర్హత, డాక్యుమెంట్లు, అప్లై చేసే విధానం లేదా మీ వ్యాపార వృద్ధి గురించి అడగండి.',
    statusLabels: {
      idle: 'మాట్లాడటానికి సిద్ధంగా ఉంది',
      requesting_permission: 'మైక్రోఫోన్ అనుమతి అడుగుతోంది...',
      connecting: 'లైవ్ సెషన్ మొదలవుతోంది...',
      listening: 'వింటున్నాను...',
      speech_detected: 'మీ మాటలు వినిపిస్తున్నాయి...',
      processing: 'అర్థం చేసుకుంటున్నాను...',
      assistant_speaking: 'మాట్లాడుతున్నాను...',
      interrupted: 'ఆపాను — మళ్లీ వింటున్నాను...',
      reconnecting: 'మళ్లీ కనెక్ట్ అవుతోంది...',
      error: 'సమస్య ఏర్పడింది',
    },
    startLive: 'లైవ్ వాయిస్ ప్రారంభించండి',
    endSession: 'సంభాషణ ముగించండి',
    interrupt: 'ఆపండి',
    retry: 'మళ్లీ ప్రయత్నించండి',
    resumeVoice: 'మళ్లీ వినండి',
    textPlaceholder: 'లేదా మీ భాషలో ఇక్కడ టైప్ చేయండి...',
    sttErrors: {
      quotaExceeded:
        'వాయిస్ లిమిట్ పూర్తయింది. మైక్రోఫోన్ వినడం ఆపాము — కింద టైప్ చేసి కొనసాగండి లేదా తర్వాత మళ్లీ ప్రయత్నించండి.',
      insufficientCredits:
        'వాయిస్ క్రెడిట్లు పూర్తయ్యాయి. మైక్రోఫోన్ ఆపాము — కింద టైప్ చేసి కొనసాగండి.',
      authFailed:
        'వాయిస్ సర్వీస్ అనుమతి విఫలమైంది. మైక్రోఫోన్ ఆపాము — దయచేసి కింద టైప్ చేసి కొనసాగండి.',
      notConfigured:
        'వాయిస్ ట్రాన్స్‌క్రిప్షన్ సెటప్ కాలేదు. కింద టైప్ చేసి కొనసాగండి.',
      providerUnavailable:
        'వాయిస్ సర్వీస్ తాత్కాలికంగా అందుబాటులో లేదు. మైక్రోఫోన్ ఆపాము — సిద్ధమైనప్పుడు మళ్లీ ప్రయత్నించండి లేదా టైప్ చేయండి.',
      networkError:
        'వాయిస్ సర్వర్‌కు కనెక్ట్ కాలేకపోయాము. మైక్రోఫోన్ ఆపాము — మళ్లీ ప్రయత్నించండి లేదా టైప్ చేయండి.',
      noSpeech:
        'మాటలు స్పష్టంగా వినిపించలేదు. మళ్లీ మాట్లాడండి లేదా కింద టైప్ చేయండి.',
      generic:
        'వాయిస్ ట్రాన్స్‌క్రిప్షన్ విఫలమైంది. మైక్రోఫోన్ ఆపాము — మళ్లీ ప్రయత్నించండి లేదా టైప్ చేయండి.',
    },
    headings: {
      businessIdeas: 'వ్యాపార సూచనలు',
      schemes: 'ధృవీకరించిన ప్రభుత్వ పథకాలు',
      eligibility: 'అర్హత తనిఖీ జాబితా',
      documents: 'అవసరమైన డాక్యుమెంట్లు',
      steps: 'దరఖాస్తు విధానం',
      dailySummary: 'రోజువారీ సారాంశం సమీక్ష',
      growth: 'వ్యాపార వృద్ధి అవలోకనం',
    },
    eligibilityOverall: {
      potentially_eligible: 'అర్హత ఉండే అవకాశం ఉంది (ప్రాథమిక తనిఖీ మాత్రమే)',
      not_eligible: 'ఒకటి లేదా అంతకంటే ఎక్కువ షరతులు సరిపోలేదు',
      insufficient_information: 'మరింత సమాచారం అవసరం',
      verification_required: 'అధికారిక ధృవీకరణ అవసరం',
    },
    docStatus: { have: 'నా దగ్గర ఉంది', need: 'ఇంకా కావాలి', unclear: 'స్పష్టం లేదు' },
    docProgress: (have, total) => `${total} లో ${have} డాక్యుమెంట్లు సిద్ధంగా ఉన్నాయి`,
    met: 'సరిపోయింది',
    notMet: 'సరిపోలేదు',
    missing: 'తెలియదు',
  },
  'hi-IN': {
    emptyWorkspace:
      'व्यापार विचारों, सरकारी योजनाओं, पात्रता, दस्तावेज़ों, आवेदन चरणों या व्यापार की प्रगति के बारे में पूछें।',
    statusLabels: {
      idle: 'बात करने के लिए तैयार',
      requesting_permission: 'माइक्रोफ़ोन अनुमति ली जा रही है...',
      connecting: 'लाइव सत्र शुरू हो रहा है...',
      listening: 'सुन रही हूँ...',
      speech_detected: 'आपकी आवाज़ आ रही है...',
      processing: 'समझ रही हूँ...',
      assistant_speaking: 'बोल रही हूँ...',
      interrupted: 'रोक दिया — फिर से सुन रही हूँ...',
      reconnecting: 'फिर से जुड़ रहा है...',
      error: 'ध्यान चाहिए',
    },
    startLive: 'लाइव वॉयस शुरू करें',
    endSession: 'बातचीत समाप्त करें',
    interrupt: 'रोकें',
    retry: 'फिर से प्रयास करें',
    resumeVoice: 'फिर से सुनें',
    textPlaceholder: 'या किसी भी भाषा में यहाँ लिखें...',
    sttErrors: {
      quotaExceeded:
        'वॉयस सीमा पूरी हो गई है। माइक्रोफ़ोन सुनना रोक दिया गया है — नीचे लिखकर जारी रखें या बाद में फिर से प्रयास करें।',
      insufficientCredits:
        'वॉयस क्रेडिट समाप्त हो गए हैं। माइक्रोफ़ोन रोक दिया गया है — नीचे लिखकर जारी रखें।',
      authFailed:
        'वॉयस सेवा प्रमाणीकरण विफल रहा। माइक्रोफ़ोन रोक दिया गया है — कृपया नीचे लिखकर जारी रखें।',
      notConfigured:
        'वॉयस ट्रांसक्रिप्शन कॉन्फ़िगर नहीं है। नीचे लिखकर जारी रखें।',
      providerUnavailable:
        'वॉयस सेवा अस्थायी रूप से अनुपलब्ध है। माइक्रोफ़ोन रोक दिया गया है — तैयार होने पर फिर से प्रयास करें या नीचे लिखें।',
      networkError:
        'वॉयस सर्वर से संपर्क नहीं हो पाया। माइक्रोफ़ोन रोक दिया गया है — फिर से प्रयास करें या नीचे लिखें।',
      noSpeech:
        'स्पष्ट आवाज़ नहीं मिली। कृपया फिर से बोलें या नीचे लिखें।',
      generic:
        'वॉयस ट्रांसक्रिप्शन विफल रहा। माइक्रोफ़ोन रोक दिया गया है — फिर से प्रयास करें या नीचे लिखें।',
    },
    headings: {
      businessIdeas: 'व्यवसाय सुझाव',
      schemes: 'सत्यापित सरकारी योजनाएँ',
      eligibility: 'पात्रता जाँच सूची',
      documents: 'आवश्यक दस्तावेज़',
      steps: 'आवेदन चरण',
      dailySummary: 'दैनिक सारांश समीक्षा',
      growth: 'व्यापार वृद्धि अवलोकन',
    },
    eligibilityOverall: {
      potentially_eligible: 'संभावित रूप से पात्र (प्रारंभिक जाँच केवल)',
      not_eligible: 'एक या अधिक शर्तें पूरी नहीं होतीं',
      insufficient_information: 'अधिक जानकारी आवश्यक है',
      verification_required: 'आधिकारिक सत्यापन आवश्यक है',
    },
    docStatus: { have: 'मेरे पास है', need: 'अभी चाहिए', unclear: 'स्पष्ट नहीं' },
    docProgress: (have, total) => `${total} में से ${have} दस्तावेज़ तैयार`,
    met: 'सही',
    notMet: 'पूरा नहीं',
    missing: 'अज्ञात',
  },
};

export function getWorkspaceStrings(localeCode) {
  if (localeCode && STRINGS[localeCode]) return STRINGS[localeCode];
  if (localeCode === 'te-en-mix') return STRINGS['te-IN'];
  if (localeCode?.startsWith('te')) return STRINGS['te-IN'];
  if (localeCode?.startsWith('hi')) return STRINGS['hi-IN'];
  return STRINGS['en-IN'];
}
