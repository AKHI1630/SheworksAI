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
    textPlaceholder: 'Or type naturally in any language...',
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
    textPlaceholder: 'లేదా మీ భాషలో ఇక్కడ టైప్ చేయండి...',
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
    textPlaceholder: 'या किसी भी भाषा में यहाँ लिखें...',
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
