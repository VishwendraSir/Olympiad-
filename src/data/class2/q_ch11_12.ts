import type { Question } from '../../types';
import { buildChapterQuestions, buildPassageQuestions, type QTuple } from './builder';

const S11 = { en: 'Sentences & Punctuation', hi: 'वाक्य, विराम चिह्न और संयोजक' };

const CH11_ITEMS: QTuple[] = [
  // 1-14: Capital Letters & Punctuation
  ['What goes at the end of a QUESTION: "Where is my cap___"?', 'प्रश्न के अंत में कौन-सा चिह्न लगता है: "Where is my cap___"?', '?', ['.', ',', '!'], 'A question always ends with a question mark (?).', 'प्रश्नवाचक वाक्य के अंत में प्रश्न चिह्न (?) लगता है।'],
  ['What goes at the end of a statement: "I love apples___"', 'सामान्य वाक्य के अंत में क्या लगता है: "I love apples___"', '.', ['?', ',', '!'], 'A telling sentence (statement) ends with a full stop (.).', 'सामान्य वाक्य के अंत में पूर्ण विराम (.) आता है।'],
  ['Choose the sentence with the RIGHT capital letter and punctuation.', 'सही बड़े अक्षर और विराम चिह्न वाला वाक्य चुनिए।', 'My dog is cute.', ['my dog is cute.', 'My dog is cute?', 'my dog is cute'], 'Start with a capital letter and end a statement with a full stop.', 'वाक्य बड़े अक्षर से शुरू होता है और पूर्ण विराम पर खत्म होता है।'],
  ['Choose the correctly written QUESTION.', 'सही लिखा हुआ प्रश्न चुनिए।', 'What is your name?', ['what is your name?', 'What is your name.', 'what is your name.'], 'Questions start with a capital letter and end with "?".', 'प्रश्न बड़े अक्षर से शुरू होकर "?" पर समाप्त होता है।'],
  ['Which word should ALWAYS be written with a capital letter?', 'कौन-सा शब्द हमेशा बड़े अक्षर (Capital) में लिखा जाता है?', 'I', ['he', 'we', 'my'], 'The pronoun "I" is always capitalized anywhere in a sentence.', 'सर्वनाम "I" (मैं) हमेशा बड़े अक्षर में लिखा जाता है।'],
  ['Which word needs a capital letter in: "We visited delhi on Monday."?', 'किस शब्द का पहला अक्षर बड़ा होना चाहिए: "We visited delhi on Monday."?', 'delhi', ['visited', 'on', 'We'], 'Names of cities like "Delhi" always start with a capital letter.', 'शहर के नाम जैसे "Delhi" बड़े अक्षर से शुरू होते हैं।'],
  ['Which punctuation mark separates items in a list: "apples___ bananas and grapes"?', 'सूची के शब्दों को अलग करने के लिए कौन-सा चिह्न लगता है?', ',', ['?', '.', '!'], 'We use a comma (,) to separate items in a list.', 'कई नामों के बीच अल्पविराम (,) लगाया जाता है।'],
  ['What mark shows excitement: "Hurray! We won the match___"', 'खुशी या आश्चर्य दिखाने के लिए कौन-सा चिह्न लगता है?', '!', ['?', ',', '.'], 'An exclamation mark (!) shows strong feeling or joy.', 'खुशी/आश्चर्य प्रकट करने के लिए विस्मयादिबोधक (!) लगता है।'],
  ['Choose the correctly punctuated name of a day.', 'दिन का सही लिखा नाम चुनिए।', 'Friday', ['friday', 'fRIDAY', 'FRIDAY.'], 'Proper nouns like days begin with a capital letter: Friday.', 'दिनों के नाम का पहला अक्षर बड़ा होता है: Friday।'],
  ['Choose the correctly punctuated sentence.', 'सही विराम चिह्न वाला वाक्य चुनिए।', 'Is it raining today?', ['is it raining today?', 'Is it raining today.', 'Is it raining today!'], 'This asks a question, so start with capital I and end with "?".', 'यह प्रश्न है, इसलिए "?" लगेगा।'],
  ['Which word is missing a capital letter: "My friend is anaya."?', 'किस नाम का पहला अक्षर बड़ा होना चाहिए: "My friend is anaya."?', 'anaya', ['friend', 'is', 'My'], 'Special names (proper nouns) like "Anaya" always start with a capital letter.', 'विशेष नाम "Anaya" का पहला अक्षर बड़ा होना चाहिए।'],
  ['What punctuation ends: "How old are you___"', 'सही चिह्न चुनें: "How old are you___"', '?', ['.', ',', '!'], '"How old are you?" asks a question.', 'यह उम्र पूछने वाला प्रश्न है, इसलिए "?" आएगा।'],
  ['What punctuation ends: "The sky is blue today___"', 'सही चिह्न चुनें: "The sky is blue today___"', '.', ['?', ',', '!'], 'This tells a fact, so it ends with a full stop (.).', 'यह सामान्य कथन है, इसलिए पूर्ण विराम (.) आएगा।'],
  ['Choose the sentence with NO mistake.', 'बिना गलती वाला सही वाक्य चुनिए।', 'I live in India.', ['i live in india.', 'I live in india.', 'i live in India.'], 'Both "I" and the country name "India" must be capitalized.', '"I" और देश का नाम "India" दोनों बड़े अक्षर से शुरू होते हैं।'],
  // 15-28: Joining Words (and, but, or, because)
  ['Fill in the blank: "I like apples ___ mangoes."', 'सही संयोजक भरें: "मुझे सेब ___ आम पसंद हैं।"', 'and', ['but', 'or', 'so'], 'Use "and" to join two similar ideas.', 'दो समान बातों को जोड़ने के लिए "and" (और) आता है।'],
  ['Fill in the blank: "Tea is hot, ___ ice is cold."', 'सही संयोजक भरें: "चाय गर्म है, ___ बर्फ़ ठंडी है।"', 'but', ['and', 'or', 'so'], 'Use "but" to join two opposite ideas.', 'दो विपरीत बातों के लिए "but" (लेकिन) आता है।'],
  ['Fill in the blank: "Would you like milk ___ juice?"', 'सही संयोजक भरें: "क्या आप दूध ___ जूस लेंगे?"', 'or', ['and', 'but', 'because'], 'Use "or" when offering a choice.', 'चुनने (विकल्प) के लिए "or" (या) आता है।'],
  ['Fill in the blank: "I stayed home ___ it was raining."', 'सही संयोजक भरें: "मैं घर पर रुका ___ बारिश हो रही थी।"', 'because', ['but', 'or', 'and'], 'Use "because" to give a reason.', 'कारण बताने के लिए "because" (क्योंकि) आता है।'],
  ['Fill in the blank: "Riya is tall, ___ her brother is short."', 'सही संयोजक भरें: "रिया लंबी है, ___ उसका भाई छोटा है।"', 'but', ['and', 'or', 'because'], '"Tall" and "short" are opposites, so use "but".', 'विरोधी विशेषता होने पर "but" लगता है।'],
  ['Fill in the blank: "Mother bought bread, butter, ___ jam."', 'सही संयोजक भरें: "माँ ब्रेड, मक्खन ___ जैम लाईं।"', 'and', ['but', 'or', 'so'], 'Listing items together uses "and".', 'सूची में आखिरी वस्तु से पहले "and" आता है।'],
  ['Fill in the blank: "Do you want to read ___ play?"', 'सही संयोजक भरें: "क्या आप पढ़ना चाहते हैं ___ खेलना?"', 'or', ['but', 'because', 'and'], 'Asking someone to pick one option uses "or".', 'विकल्प पूछने पर "or" आता है।'],
  ['Fill in the blank: "He wore a coat ___ it was very cold."', 'सही संयोजक भरें: "उसने कोट पहना ___ बहुत ठंड थी।"', 'because', ['or', 'but', 'and'], 'Cold weather is the reason, so use "because".', 'कारण बताने के लिए "because" सही है।'],
  ['Fill in the blank: "The dog ran fast, ___ it could not catch the cat."', 'कुत्ता तेज़ दौड़ा, ___ वह बिल्ली को नहीं पकड़ सका।', 'but', ['and', 'or', 'because'], 'Showing contrast/surprise uses "but".', 'विपरीत परिणाम के लिए "but" लगता है।'],
  ['Fill in the blank: "I have a bat ___ a ball."', 'मेरे पास एक बल्ला ___ एक गेंद है।', 'and', ['but', 'or', 'because'], 'Two things owned together use "and".', 'साथ जोड़ने के लिए "and" आता है।'],
  ['Fill in the blank: "Hurry up, ___ we will miss the bus!"', 'जल्दी करो, ___ हमारी बस छूट जाएगी!', 'or', ['and', 'but', 'because'], 'Use "or" to show what happens otherwise.', '"वरना/नहीं तो" के अर्थ में "or" आता है।'],
  ['Fill in the blank: "She smiled ___ she won a prize."', 'वह मुस्कुराई ___ उसने इनाम जीता।', 'because', ['but', 'or', 'and'], 'Winning the prize is the reason she smiled.', 'कारण बताने के लिए "because" सही है।'],
  ['Fill in the blank: "A cat is small, ___ a lion is big."', 'बिल्ली छोटी होती है, ___ शेर बड़ा होता है।', 'but', ['and', 'or', 'because'], 'Small vs. big shows contrast → "but".', 'विपरीत तुलना में "but" आता है।'],
  ['Fill in the blank: "We sang ___ danced at the party."', 'हमने पार्टी में गाया ___ नाचा।', 'and', ['but', 'or', 'because'], 'Two fun actions together use "and".', 'दो समान क्रियाएँ जोड़ने में "and" आता है।'],
  // 29-38: Jumbled Sentences & Sentence Order
  ['Rearrange into a correct sentence: "is / sky / blue / the".', 'सही वाक्य बनाएँ: "is / sky / blue / the"', 'The sky is blue.', ['Sky the is blue.', 'Is the sky blue.', 'Blue is sky the.'], 'Subject + verb + describing word: "The sky is blue."', 'सही वाक्य क्रम: "The sky is blue."'],
  ['Rearrange into a correct sentence: "love / I / mango / sweet".', 'सही वाक्य बनाएँ: "love / I / sweet / mango"', 'I love sweet mango.', ['Love I sweet mango.', 'Sweet mango love I.', 'I sweet love mango.'], 'Start with "I", then verb "love", then object.', 'सही वाक्य: "I love sweet mango."'],
  ['Rearrange into a correct sentence: "milk / drinks / cat / the".', 'सही वाक्य बनाएँ: "milk / drinks / cat / the"', 'The cat drinks milk.', ['Drinks the cat milk.', 'Milk drinks the cat.', 'Cat milk the drinks.'], 'Subject "The cat" + verb "drinks" + "milk".', 'सही वाक्य: "The cat drinks milk."'],
  ['Rearrange into a correct sentence: "go / to / we / school".', 'सही वाक्य बनाएँ: "go / to / we / school"', 'We go to school.', ['Go we to school.', 'To school go we.', 'School we go to.'], 'Correct order: "We go to school."', 'सही वाक्य: "We go to school."'],
  ['Rearrange into a correct sentence: "is / good / friend / my / he".', 'सही वाक्य बनाएँ: "is / good / friend / my / he"', 'He is my good friend.', ['My friend good is he.', 'Good friend he is my.', 'Is he good my friend.'], 'Correct order: "He is my good friend."', 'सही वाक्य: "He is my good friend."'],
  ['Rearrange into a correct question: "name / your / what / is"?', 'सही प्रश्न बनाएँ: "name / your / what / is"?', 'What is your name?', ['Your name what is?', 'Is what your name?', 'Name is your what?'], 'Questions start with the Wh-word: "What is your name?"', 'सही प्रश्न: "What is your name?"'],
  ['Which group of words is a COMPLETE sentence?', 'कौन-सा शब्द-समूह एक पूर्ण वाक्य है?', 'Birds build nests.', ['In the park', 'Red shiny ball', 'Under the bed'], 'A complete sentence has a subject and verb and makes full sense.', 'पूर्ण वाक्य का पूरा अर्थ निकलता है।'],
  ['Which group of words is NOT a complete sentence?', 'कौन-सा शब्द-समूह पूर्ण वाक्य नहीं है?', 'On the green mat', ['The sun is hot.', 'Riya likes to draw.', 'I have a pet.'], '"On the green mat" has no subject or verb.', '"On the green mat" अधूरा वाक्यांश है।'],
  ['Rearrange into a correct sentence: "bark / loudly / dogs".', 'सही वाक्य बनाएँ: "bark / loudly / dogs"', 'Dogs bark loudly.', ['Loudly bark dogs.', 'Bark loudly dogs.', 'Dogs loudly bark.'], 'Subject + verb + adverb: "Dogs bark loudly."', 'सही वाक्य: "Dogs bark loudly."'],
  ['Rearrange into a correct sentence: "fly / high / kites".', 'सही वाक्य बनाएँ: "fly / high / kites"', 'Kites fly high.', ['High fly kites.', 'Fly kites high.', 'Kites high fly.'], 'Correct order: "Kites fly high."', 'सही वाक्य: "Kites fly high."'],
  // 39-50: Polite Expressions, Greetings & Wh-Questions
  ['What do you say when someone gives you a gift?', 'जब कोई आपको उपहार दे, तो क्या कहेंगे?', 'Thank you!', ['Sorry!', 'Goodbye!', 'Help!'], 'Always say "Thank you!" to show gratitude.', 'उपहार मिलने पर "Thank you!" कहते हैं।'],
  ['What do you say when you bump into someone by mistake?', 'गलती से किसी से टकरा जाने पर क्या कहेंगे?', 'I am sorry.', ['Thank you.', 'Good night.', 'Welcome.'], 'Say "I am sorry" when you make a mistake.', 'गलती होने पर "I am sorry" कहना चाहिए।'],
  ['What do you say before going to sleep at night?', 'रात को सोने से पहले क्या कहते हैं?', 'Good night', ['Good morning', 'Good afternoon', 'Good evening'], 'We say "Good night" at bedtime.', 'रात में सोने से पहले "Good night" कहते हैं।'],
  ['What do you say when you wake up in the morning?', 'सुबह जागने पर क्या कहते हैं?', 'Good morning', ['Good night', 'Good evening', 'Good afternoon'], 'We greet people with "Good morning" before noon.', 'सुबह "Good morning" कहते हैं।'],
  ['What polite word do we use to ASK for a pencil?', 'पेंसिल माँगने के लिए कौन-सा विनम्र शब्द बोलते हैं?', 'Please', ['Sorry', 'Stop', 'Later'], 'Using "Please" makes a request polite.', 'कुछ माँगते समय "Please" (कृपया) बोलते हैं।'],
  ['What do you reply when someone says "Thank you"?', 'जब कोई "Thank you" कहे, तो क्या जवाब देंगे?', 'You are welcome.', ['Sorry.', 'Excuse me.', 'No thanks.'], 'The polite reply to "Thank you" is "You are welcome."', '"Thank you" के जवाब में "You are welcome" कहते हैं।'],
  ['Choose the right question word: "___ are you crying?"', 'सही प्रश्नवाचक शब्द चुनें: "___ are you crying?"', 'Why', ['What', 'Where', 'Who'], '"Why" asks for a reason.', 'कारण पूछने के लिए "Why" (क्यों) लगता है।'],
  ['Choose the right question word: "___ is your best friend?"', 'सही प्रश्नवाचक शब्द चुनें: "___ is your best friend?"', 'Who', ['Where', 'When', 'Why'], '"Who" asks about a person.', 'व्यक्ति पूछने के लिए "Who" (कौन) आता है।'],
  ['Choose the right question word: "___ do you live?"', 'सही प्रश्नवाचक शब्द चुनें: "___ do you live?"', 'Where', ['Who', 'What', 'When'], '"Where" asks about a place.', 'स्थान पूछने के लिए "Where" (कहाँ) आता है।'],
  ['Choose the right question word: "___ is your birthday?"', 'सही प्रश्नवाचक शब्द चुनें: "___ is your birthday?"', 'When', ['Who', 'Where', 'Which'], '"When" asks about a time or date.', 'समय/तारीख़ पूछने के लिए "When" (कब) आता है।'],
  ['What do you say to get permission to enter the classroom?', 'कक्षा में आने की अनुमति लेने के लिए क्या कहते हैं?', 'May I come in, ma\'am?', ['Go out now!', 'I am coming.', 'Close the door.'], '"May I come in?" is the polite way to ask permission.', 'अनुमति माँगने के लिए "May I come in?" कहते हैं।'],
  ['What do you say when someone sneezes?', 'जब कोई छींके, तो विनम्रता से क्या कहते हैं?', 'Bless you!', ['Good night!', 'Hurray!', 'Goodbye!'], 'Saying "Bless you!" is a kind polite habit.', 'छींकने पर "Bless you!" कहना अच्छी आदत है।'],
];

const CH12_PASSAGE_A: QTuple[] = [
  ['Who owns the puppy Milo?', 'माइलो पिल्ले का मालिक कौन है?', 'Aarav', ['Rohan', 'Meera', 'Kabir'], 'The first line says: "Aarav has a cute brown puppy named Milo."', 'पहली पंक्ति में बताया गया है कि माइलो आरव का पिल्ला है।'],
  ['What colour is Milo?', 'माइलो का रंग कैसा है?', 'Brown', ['Black', 'White', 'Yellow'], 'Milo is a cute brown puppy.', 'माइलो एक भूरे (brown) रंग का पिल्ला है।'],
  ['How are Milo\'s ears?', 'माइलो के कान कैसे हैं?', 'Floppy', ['Pointed', 'Tiny', 'Stiff'], 'The story says "Milo has two floppy ears."', 'माइलो के दो लटकते (floppy) कान हैं।'],
  ['What colour are Milo\'s eyes?', 'माइलो की आँखें किस रंग की हैं?', 'Black', ['Blue', 'Green', 'Brown'], 'Milo has bright black eyes.', 'माइलो की आँखें चमकदार काली (black) हैं।'],
  ['How does Milo wake Aarav up every morning?', 'माइलो हर सुबह आरव को कैसे जगाता है?', 'Soft bark and lick', ['Loud howling', 'Jumping on bed', 'Chewing shoes'], 'He wakes Aarav with a soft bark and a playful lick.', 'वह हल्के भौंकने और प्यार से चाटकर जगाता है।'],
  ['What colour is the rubber ball?', 'रबर की गेंद का रंग क्या है?', 'Red', ['Blue', 'Green', 'Yellow'], 'Aarav throws a red rubber ball in the park.', 'आरव लाल (red) रबर की गेंद फेंकता है।'],
  ['Where does Aarav throw the ball?', 'आरव गेंद कहाँ फेंकता है?', 'In the green park', ['Inside the kitchen', 'On the roof', 'Near the lake'], 'They play in the green park after breakfast.', 'वे हरे पार्क में खेलते हैं।'],
  ['Where does Milo drop the ball after catching it?', 'गेंद पकड़कर माइलो उसे कहाँ गिराता है?', 'Near Aarav\'s shoes', ['Under the bed', 'In his bowl', 'On a branch'], 'Milo drops it near Aarav\'s shoes.', 'वह गेंद आरव के जूतों के पास गिरा देता है।'],
  ['What colour is Milo\'s water bowl?', 'माइलो के पानी का कटोरा किस रंग का है?', 'Blue', ['Red', 'Pink', 'White'], 'Milo drinks cool water from his blue bowl.', 'माइलो नीले (blue) कटोरे से पानी पीता है।'],
  ['Where does Milo take a nap when it gets sunny?', 'धूप होने पर माइलो कहाँ सो जाता है?', 'Under the mango tree', ['On the sofa', 'In a kennel', 'Beside the gate'], 'He naps under the mango tree.', 'वह आम के पेड़ के नीचे सोता है।'],
];

const CH12_PASSAGE_B: QTuple[] = [
  ['What colour are the little bees?', 'छोटी मधुमक्खियाँ किस रंग की हैं?', 'Yellow', ['Brown', 'Black', 'Blue'], 'Line 1 says: "Little yellow bees buzz near the rose."', 'कविता में पीली (yellow) मधुमक्खियों का वर्णन है।'],
  ['Near which flower do the bees buzz?', 'मधुमक्खियाँ किस फूल के पास भिनभिनाती हैं?', 'Rose', ['Lotus', 'Lily', 'Daisy'], 'They buzz near the rose.', 'वे गुलाब (rose) के पास भिनभिनाती हैं।'],
  ['What tickles the speaker\'s nose?', 'कवि की नाक को क्या गुदगुदाता है?', 'Sweet fresh scent', ['Cold wind', 'Bright light', 'Soft rain'], 'The sweet fresh scent tickles the nose.', 'मीठी ताज़ी खुशबू नाक को गुदगुदाती है।'],
  ['How many tulips stand in a row?', 'पंक्ति में कितने ट्यूलिप खड़े हैं?', 'Five', ['Three', 'Four', 'Six'], 'The poem mentions "Five red tulips".', 'कविता में पाँच (five) लाल ट्यूलिप हैं।'],
  ['What colour are the tulips?', 'ट्यूलिप का रंग क्या है?', 'Red', ['Yellow', 'Pink', 'White'], 'They are five red tulips.', 'ट्यूलिप लाल (red) रंग के हैं।'],
  ['What do the tulips drink as they grow?', 'बढ़ते हुए ट्यूलिप क्या पीते हैं?', 'Morning dew', ['Warm milk', 'Orange juice', 'Hot tea'], 'They are "drinking morning dew as they grow".', 'वे सुबह की ओस (morning dew) पीते हैं।'],
  ['Where does the tiny green frog sit?', 'छोटा हरा मेंढक कहाँ बैठा है?', 'On a stone', ['In a basket', 'On a branch', 'Under a leaf'], 'A tiny green frog sits on a stone.', 'हरा मेंढक पत्थर (stone) पर बैठा है।'],
  ['What is the frog doing on the stone?', 'मेंढक पत्थर पर क्या कर रहा है?', 'Singing a happy song', ['Eating flies', 'Sleeping soundly', 'Hiding fast'], 'He is singing a happy song all alone.', 'वह अकेले एक प्यारा गीत गा रहा है।'],
  ['Who dances in the warm bright sun?', 'गुनगुनी धूप में कौन नाच रहा है?', 'Butterflies', ['Ants', 'Crows', 'Squirrels'], 'Butterflies dance in the warm bright sun.', 'तितलियाँ धूप में नाचती हैं।'],
  ['Choose a rhyming pair from the poem.', 'कविता से तुकांत (rhyming) जोड़ा चुनिए।', 'rose – nose', ['bee – frog', 'tulip – stone', 'sun – red'], '"Rose" and "nose" rhyme in the poem.', '"rose" और "nose" तुकांत शब्द हैं।'],
];

const CH12_PASSAGE_C: QTuple[] = [
  ['On which day did Meera go for a picnic?', 'मीरा किस दिन पिकनिक पर गई?', 'Sunday', ['Monday', 'Friday', 'Saturday'], 'The story starts: "Last Sunday, Meera went for a picnic."', 'मीरा पिछले रविवार (Sunday) पिकनिक पर गई।'],
  ['Where did the family go for the picnic?', 'परिवार पिकनिक मनाने कहाँ गया?', 'Near the lake', ['On a mountain', 'At the mall', 'To the farm'], 'They went near the lake.', 'वे झील के पास गए थे।'],
  ['Who went with Meera?', 'मीरा के साथ कौन गया था?', 'Mother, father, and baby brother', ['Her cousins', 'Her teacher', 'Only her friend'], 'She went with her mother, father, and baby brother.', 'मीरा माता-पिता और छोटे भाई के साथ गई थी।'],
  ['What did they carry their food in?', 'वे खाना किसमें लेकर गए थे?', 'A big woven basket', ['A red suitcase', 'A paper bag', 'A steel trunk'], 'They carried a big woven basket.', 'वे एक बड़ी बुनी हुई टोकरी लेकर गए।'],
  ['Which fruit is mentioned in the picnic basket?', 'टोकरी में कौन-से फल थे?', 'Mangoes and apples', ['Grapes and pears', 'Plums and kiwis', 'Papayas and figs'], 'They packed sweet mangoes and fresh apples.', 'टोकरी में मीठे आम और ताज़े सेब थे।'],
  ['What juice did they bring?', 'वे कौन-सा जूस लेकर गए थे?', 'Orange juice', ['Grape juice', 'Mango shake', 'Lemon water'], 'They brought orange juice.', 'वे संतरे का जूस लाए थे।'],
  ['What did father spread on the soft grass?', 'पिताजी ने नरम घास पर क्या बिछाया?', 'A checked mat', ['A thick blanket', 'A blue towel', 'A newspaper'], 'Father spread a checked mat beneath a shady tree.', 'पिताजी ने चौखाने वाली चटाई बिछाई।'],
  ['How many white ducks did Meera count?', 'मीरा ने कितनी सफ़ेद बत्तखें गिनीं?', 'Six', ['Four', 'Five', 'Eight'], 'She counted six white ducks swimming smoothly.', 'मीरा ने छह (six) सफ़ेद बत्तखें गिनीं।'],
  ['What game did the family play after lunch?', 'दोपहर के खाने के बाद परिवार ने क्या खेला?', 'Hide-and-seek', ['Cricket', 'Football', 'Chess'], 'After lunch, they played hide-and-seek.', 'खाना खाने के बाद उन्होंने लुका-छिपी खेली।'],
  ['What good habit did they show before going home?', 'घर जाने से पहले उन्होंने कौन-सी अच्छी आदत दिखाई?', 'Cleaned up every wrapper', ['Left plates behind', 'Plucked flowers', 'Fed plastic to ducks'], 'They cleaned up every wrapper before sunset.', 'उन्होंने जाते समय सारा कचरा/रैपर साफ किया।'],
];

const CH12_PASSAGE_D: QTuple[] = [
  ['What did the little red hen find?', 'छोटी लाल मुर्गी को क्या मिला?', 'Five golden grains of wheat', ['Three apples', 'A loaf of bread', 'Two gold coins'], 'She found five golden grains of wheat on the farm.', 'उसे गेहूँ के पाँच सुनहरे दाने मिले।'],
  ['How many grains of wheat did she find?', 'उसे गेहूँ के कितने दाने मिले?', 'Five', ['Two', 'Four', 'Seven'], 'The story says "five golden grains of wheat".', 'उसे पाँच (five) दाने मिले।'],
  ['Which friends did the hen ask for help?', 'मुर्गी ने किन दोस्तों से मदद माँगी?', 'Cat, dog, and duck', ['Cow, goat, and pig', 'Crow, ant, and bee', 'Fox, wolf, and bear'], 'She asked the lazy cat, sleepy dog, and noisy duck.', 'उसने बिल्ली, कुत्ते और बत्तख से मदद माँगी।'],
  ['What did all three friends say when asked to help?', 'मदद माँगने पर तीनों दोस्तों ने क्या कहा?', '"Not I!"', ['"Yes, sure!"', '"Tomorrow!"', '"Wait a minute!"'], 'All three answered lazily: "Not I!"', 'तीनों ने कहा, "मैं नहीं!" (Not I!)'],
  ['Who planted, watered, and cut the wheat?', 'गेहूँ किसने बोया, पानी दिया और काटा?', 'The little red hen alone', ['The lazy cat', 'The sleepy dog', 'All four together'], 'She did all the work by herself.', 'लाल मुर्गी ने सारा काम खुद ही किया।'],
  ['What did the hen bake from the flour?', 'मुर्गी ने आटे से क्या पकाया?', 'A soft loaf of bread', ['A chocolate cake', 'Sweet cookies', 'A pizza'], 'She baked a soft, yummy loaf of bread.', 'उसने नरम स्वादिष्ट ब्रेड पकाई।'],
  ['Where did she carry the flour?', 'वह आटा कहाँ ले गई?', 'To the warm kitchen', ['To the green park', 'To the river bank', 'To the school'], 'She carried the flour to the warm kitchen.', 'वह आटा गर्म रसोई में ले गई।'],
  ['What made the three friends rush in?', 'तीनों दोस्त दौड़कर अंदर क्यों आए?', 'The sweet smell of bread', ['Loud music', 'Rain outside', 'A ringing bell'], 'The sweet smell filled the yard and brought them running.', 'ब्रेड की मीठी खुशबू से वे दौड़े आए।'],
  ['What did the word "lazy" describe in the story?', 'कहानी में "lazy" (आलसी) शब्द किसके लिए आया?', 'The cat', ['The hen', 'The wheat', 'The kitchen'], 'The story calls her "the lazy cat".', 'कहानी में बिल्ली को आलसी (lazy) कहा गया है।'],
  ['What lesson (moral) does the story teach?', 'यह कहानी हमें क्या सीख देती है?', 'Hard work brings good rewards', ['Always sleep all day', 'Never share toys', 'Wait for others to work'], 'The hen says: "The one who works hard enjoys the bread."', 'जो मेहनत करता है, वही फल पाता है।'],
];

const CH12_PASSAGE_E: QTuple[] = [
  ['What colour does morning bring to the sky?', 'सुबह आसमान में कौन-सा रंग लाती है?', 'Gentle blue', ['Deep black', 'Bright green', 'Dark red'], 'Line 1: "Morning brings a gentle blue."', 'सुबह कोमल नीला रंग लाती है।'],
  ['What shines bright at noon?', 'दोपहर में क्या तेज़ चमकता है?', 'Golden light', ['Silver snow', 'Purple mist', 'Grey fog'], 'Line 3: "Noon shines bright with golden light."', 'दोपहर सुनहरी रोशनी से चमकती है।'],
  ['What colour does noon light make every hilltop?', 'दोपहर की रोशनी पहाड़ी को कैसा बनाती है?', 'White', ['Brown', 'Green', 'Blue'], '"Making every hilltop white."', 'हर पहाड़ी उजली (white) दिखती है।'],
  ['Which colours paint the evening sky?', 'शाम को आसमान किन रंगों से सजता है?', 'Gold, orange, and purple', ['Black and grey', 'Only white', 'Green and pink'], 'Evening paints gold, orange streaks, and purple bold.', 'सुनहरा, नारंगी और गहरा बैंगनी रंग।'],
  ['What peeks out when night comes?', 'रात होने पर क्या झाँकता है?', 'Silver stars', ['Yellow bees', 'Paper kites', 'White ducks'], '"When the silver stars peek out."', 'चाँदी जैसे तारे झाँकते हैं।'],
  ['What does the poem compare the moon to?', 'कविता में चाँद की तुलना किससे की गई है?', 'A glowing boat', ['A red ball', 'A silver coin', 'A shiny plate'], '"Moon hangs high, a glowing boat."', 'चाँद को चमकती नाव (glowing boat) कहा गया है।'],
  ['What does "drops of dew" refer to?', '"drops of dew" का क्या अर्थ है?', 'Morning water drops', ['Falling leaves', 'Bright sparks', 'Tiny pebbles'], 'Dew forms tiny water drops in the cool morning.', 'सुबह की ओस की बूँदें।'],
  ['What word describes the night sky in the last line?', 'आखिरी पंक्ति में रात के आसमान को कैसा कहा गया है?', 'Velvet', ['Muddy', 'Sandy', 'Noisy'], '"In a velvet sky afloat."', 'मखमली (velvet) आसमान।'],
  ['Choose a rhyming pair from Poem E.', 'कविता E से तुकांत शब्द जोड़ा चुनिए।', 'boat – afloat', ['blue – gold', 'moon – star', 'noon – night'], '"Boat" and "afloat" rhyme at the end of the poem.', '"boat" और "afloat" तुकांत शब्द हैं।'],
  ['What is the poem mainly about?', 'यह कविता मुख्य रूप से किस बारे में है?', 'Sky colours at different times of day', ['Animals in a jungle', 'Cooking in a kitchen', 'Games in a school'], 'It describes morning, noon, evening, and night skies.', 'यह सुबह, दोपहर, शाम और रात के आसमान के रंगों के बारे में है।'],
];

export const CLASS2_Q_CH11_12: Question[] = [
  ...buildChapterQuestions(11, S11, CH11_ITEMS),
  ...buildPassageQuestions(12, 1, { en: 'Story A: Milo the Little Puppy', hi: 'कहानी A: माइलो छोटा पिल्ला' }, 'c2-story-puppy', CH12_PASSAGE_A),
  ...buildPassageQuestions(12, 11, { en: 'Poem B: My Happy Garden', hi: 'कविता B: मेरा प्यारा बगीचा' }, 'c2-poem-garden', CH12_PASSAGE_B),
  ...buildPassageQuestions(12, 21, { en: 'Story C: The Sunday Picnic', hi: 'कहानी C: रविवार की पिकनिक' }, 'c2-story-picnic', CH12_PASSAGE_C),
  ...buildPassageQuestions(12, 31, { en: 'Story D: The Little Red Hen', hi: 'कहानी D: छोटी लाल मुर्गी' }, 'c2-story-hen', CH12_PASSAGE_D),
  ...buildPassageQuestions(12, 41, { en: 'Poem E: Colours of the Sky', hi: 'कविता E: आसमान के रंग' }, 'c2-poem-rainbow', CH12_PASSAGE_E),
];
