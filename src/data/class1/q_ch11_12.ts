import type { Question } from '../../types';
import { buildClass1PassageQuestions, buildClass1Questions, type QTuple } from './builder';

const S11 = { en: 'Describing & Position Words', hi: 'कैसा और कहाँ वाले शब्द' };

const CH11_ITEMS: QTuple[] = [
  // 1-20: Simple Describing Words (Adjectives)
  ['Find the describing word: "a red apple"', 'विशेषता बताने वाला शब्द: "a red apple"', 'red', ['a', 'apple', 'None'], '"Red" tells the colour of the apple.', '"red" (लाल) सेब का रंग बताता है।'],
  ['Find the describing word: "a big lion"', 'विशेषता बताने वाला शब्द: "a big lion"', 'big', ['a', 'lion', 'None'], '"Big" tells the size of the lion.', '"big" (बड़ा) शेर का आकार बताता है।'],
  ['Find the describing word: "sweet milk"', 'विशेषता बताने वाला शब्द: "sweet milk"', 'sweet', ['milk', 'None', 'All'], '"Sweet" tells the taste of the milk.', '"sweet" (मीठा) स्वाद बताता है।'],
  ['Find the describing word: "a soft pillow"', 'विशेषता बताने वाला शब्द: "a soft pillow"', 'soft', ['a', 'pillow', 'None'], '"Soft" tells how the pillow feels.', '"soft" (मुलायम) स्पर्श बताता है।'],
  ['Find the describing word: "three ducks"', 'विशेषता बताने वाला शब्द: "three ducks"', 'three', ['ducks', 'None', 'All'], '"Three" tells how many ducks.', '"three" (तीन) संख्या बताता है।'],
  ['Find the describing word: "a happy boy"', 'विशेषता बताने वाला शब्द: "a happy boy"', 'happy', ['a', 'boy', 'None'], '"Happy" tells how the boy feels.', '"happy" (खुश) भाव बताता है।'],
  ['Find the describing word: "cold water"', 'विशेषता बताने वाला शब्द: "cold water"', 'cold', ['water', 'None', 'All'], '"Cold" tells how the water feels.', '"cold" (ठंडा) गुण बताता है।'],
  ['Find the describing word: "a round ball"', 'विशेषता बताने वाला शब्द: "a round ball"', 'round', ['a', 'ball', 'None'], '"Round" tells the shape of the ball.', '"round" (गोल) आकार बताता है।'],
  ['Find the describing word: "a tall tree"', 'विशेषता बताने वाला शब्द: "a tall tree"', 'tall', ['a', 'tree', 'None'], '"Tall" tells the height of the tree.', '"tall" (लंबा) ऊँचाई बताता है।'],
  ['Find the describing word: "a cute puppy"', 'विशेषता बताने वाला शब्द: "a cute puppy"', 'cute', ['a', 'puppy', 'None'], '"Cute" describes the puppy.', '"cute" (प्यारा) पिल्ले की विशेषता है।'],
  ['Fill in: "Sugar is ___."', 'चीनी ___ होती है।', 'sweet', ['sour', 'salty', 'loud'], 'Sugar tastes sweet.', 'चीनी मीठी (sweet) होती है।'],
  ['Fill in: "Ice is ___."', 'बर्फ़ ___ होती है।', 'cold', ['hot', 'warm', 'red'], 'Ice feels cold.', 'बर्फ़ ठंडी (cold) होती है।'],
  ['Fill in: "A lemon is ___."', 'नींबू ___ होता है।', 'sour', ['sweet', 'soft', 'tall'], 'A lemon tastes sour.', 'नींबू खट्टा (sour) होता है।'],
  ['Fill in: "A frog is ___."', 'मेंढक ___ रंग का होता है।', 'green', ['pink', 'black', 'white'], 'Many frogs are green.', 'मेंढक हरा (green) होता है।'],
  ['Fill in: "A crow is ___."', 'कौआ ___ होता है।', 'black', ['yellow', 'green', 'blue'], 'A crow is black.', 'कौआ काला (black) होता है।'],
  ['Fill in: "A stone is ___."', 'पत्थर ___ होता है।', 'hard', ['soft', 'sweet', 'wet'], 'A stone is hard.', 'पत्थर सख्त (hard) होता है।'],
  ['Fill in: "Cotton is ___."', 'रुई ___ होती है।', 'soft', ['hard', 'sour', 'hot'], 'Cotton is soft.', 'रुई मुलायम (soft) होती है।'],
  ['Fill in: "The sun is ___."', 'सूरज ___ होता है।', 'hot', ['cold', 'blue', 'small'], 'The sun is very hot.', 'सूरज गर्म (hot) होता है।'],
  ['Fill in: "A baby cat is ___."', 'बिल्ली का बच्चा ___ होता है।', 'tiny', ['huge', 'tall', 'old'], 'A kitten is tiny.', 'बिल्ली का बच्चा छोटा (tiny) होता है।'],
  ['Fill in: "My shoes are ___."', 'मेरे जूते ___ हैं।', 'clean', ['sweet', 'sour', 'loud'], 'Clean describes neat shoes.', 'साफ (clean) एक विशेषण है।'],
  // 21-40: Position Words (in, on, under, near, behind, over, between)
  ['Fill in: "The pen is ___ the box." (inside)', 'पेन डिब्बे के अंदर है।', 'in', ['on', 'under', 'over'], 'Inside = in.', 'अंदर के लिए "in" आता है।'],
  ['Fill in: "The cup is ___ the table." (top)', 'कप मेज़ के ऊपर है।', 'on', ['in', 'under', 'into'], 'On top = on.', 'ऊपर के लिए "on" आता है।'],
  ['Fill in: "The cat is ___ the chair." (below)', 'बिल्ली कुर्सी के नीचे है।', 'under', ['on', 'in', 'over'], 'Below = under.', 'नीचे के लिए "under" आता है।'],
  ['Fill in: "The fish is ___ the pond."', 'मछली तालाब के अंदर है।', 'in', ['on', 'under', 'over'], 'Inside water = in.', 'पानी के अंदर "in" आता है।'],
  ['Fill in: "The hat is ___ my head."', 'टोपी मेरे सिर पर है।', 'on', ['in', 'under', 'between'], 'On top of head = on.', 'सिर के ऊपर "on" आता है।'],
  ['Fill in: "The ball is ___ the bed." (below)', 'गेंद बिस्तर के नीचे है।', 'under', ['on', 'in', 'above'], 'Below the bed = under.', 'बिस्तर के नीचे "under" आता है।'],
  ['Fill in: "The toys are ___ the bag."', 'खिलौने बैग के अंदर हैं।', 'in', ['on', 'under', 'over'], 'Inside the bag = in.', 'बैग के अंदर "in" आता है।'],
  ['Fill in: "A bird sits ___ the tree branch."', 'पक्षी पेड़ की डाल पर बैठा है।', 'on', ['in', 'under', 'into'], 'Resting on a branch = on.', 'डाल पर बैठना = on।'],
  ['Fill in: "We sit ___ a shady tree."', 'हम छायादार पेड़ के नीचे बैठते हैं।', 'under', ['on', 'in', 'over'], 'Below the tree = under.', 'पेड़ के नीचे = under।'],
  ['Fill in: "The letter B is ___ A and C."', 'अक्षर B, A और C के बीच है।', 'between', ['on', 'in', 'under'], 'Middle of two = between.', 'दो के बीच = between।'],
  ['Fill in: "The boy hides ___ the door."', 'लड़का दरवाज़े के पीछे छिपा है।', 'behind', ['on', 'in', 'over'], 'At the back = behind.', 'पीछे = behind।'],
  ['Fill in: "The park is ___ my home." (close)', 'पार्क मेरे घर के पास है।', 'near', ['under', 'over', 'in'], 'Close to = near.', 'पास = near।'],
  ['Fill in: "The bird flew ___ the wall."', 'पक्षी दीवार के ऊपर से उड़ गया।', 'over', ['in', 'under', 'between'], 'Above moving across = over.', 'ऊपर से उड़ना = over।'],
  ['Fill in: "The clock is ___ the wall."', 'घड़ी दीवार पर लगी है।', 'on', ['in', 'under', 'between'], 'Attached to a wall = on.', 'दीवार पर = on।'],
  ['Fill in: "Milk is ___ the glass."', 'दूध गिलास में है।', 'in', ['on', 'under', 'over'], 'Inside the glass = in.', 'गिलास में = in।'],
  ['Fill in: "My shoes are ___ the sofa." (below)', 'मेरे जूते सोफे के नीचे हैं।', 'under', ['on', 'in', 'over'], 'Below = under.', 'नीचे = under।'],
  ['Fill in: "Put your book ___ the desk." (top)', 'किताब डेस्क के ऊपर रखो।', 'on', ['in', 'under', 'into'], 'On top = on.', 'ऊपर = on।'],
  ['Fill in: "The sun hides ___ the cloud."', 'सूरज बादल के पीछे छिप जाता है।', 'behind', ['in', 'on', 'under'], 'At the back = behind.', 'पीछे = behind।'],
  ['Fill in: "Two sits ___ one and three."', '2 संख्या 1 और 3 के बीच है।', 'between', ['on', 'under', 'over'], 'Middle of two = between.', 'बीच में = between।'],
  ['Fill in: "Come and stand ___ me." (close)', 'आओ और मेरे पास खड़े हो जाओ।', 'near', ['under', 'in', 'over'], 'Close to = near.', 'पास = near।'],
  // 41-50: Simple Sentences, Capitals & End Marks
  ['How does every sentence START?', 'हर वाक्य किस अक्षर से शुरू होता है?', 'Capital letter', ['Small letter', 'Number', 'Dot'], 'Always start a sentence with a capital letter.', 'हर वाक्य बड़े अक्षर से शुरू होता है।'],
  ['What mark ends: "I like milk___"', 'सामान्य वाक्य के अंत में क्या लगता है: "I like milk___"', '.', ['?', '!', ','], 'A telling sentence ends with a full stop (.).', 'सामान्य वाक्य पर पूर्ण विराम (.) लगता है।'],
  ['What mark ends: "Who are you___"', 'प्रश्न के अंत में क्या लगता है: "Who are you___"', '?', ['.', ',', '!'], 'A question ends with a question mark (?).', 'प्रश्न के अंत में (?) लगता है।'],
  ['Choose the RIGHT sentence.', 'सही वाक्य चुनिए।', 'The cat is cute.', ['the cat is cute.', 'The cat is cute?', 'the cat is cute'], 'Capital first letter and full stop at the end.', 'बड़े अक्षर से शुरू और पूर्ण विराम पर खत्म।'],
  ['Choose the RIGHT question.', 'सही प्रश्न चुनिए।', 'Where is my toy?', ['where is my toy?', 'Where is my toy.', 'where is my toy.'], 'Capital first letter and "?" at the end.', 'बड़े अक्षर से शुरू और "?" पर खत्म।'],
  ['Which word is ALWAYS capital?', 'कौन-सा शब्द हमेशा बड़ा लिखा जाता है?', 'I', ['he', 'we', 'it'], '"I" is always written as a capital letter.', '"I" हमेशा बड़ा अक्षर होता है।'],
  ['Put in order: "is / red / this / ball".', 'सही क्रम बनाएँ: "is / red / this / ball"', 'This ball is red.', ['Ball is this red.', 'Red this ball is.', 'Is red ball this.'], 'Correct order: This ball is red.', 'सही वाक्य: This ball is red.'],
  ['Put in order: "love / I / Mom".', 'सही क्रम बनाएँ: "love / I / Mom"', 'I love Mom.', ['Mom I love.', 'Love I Mom.', 'I Mom love.'], 'Correct order: I love Mom.', 'सही वाक्य: I love Mom.'],
  ['Fill in: "I have a bat ___ a ball."', 'मेरे पास बल्ला ___ गेंद है।', 'and', ['but', 'or', 'no'], 'Use "and" to join two things.', 'जोड़ने के लिए "and" (और) आता है।'],
  ['What do you say when you get a gift?', 'उपहार मिलने पर आप क्या कहते हैं?', 'Thank you!', ['Sorry!', 'Bye!', 'No!'], 'Say "Thank you!" politely.', 'उपहार मिलने पर "Thank you!" कहते हैं।'],
];

const CH12_A: QTuple[] = [
  ['What is the cat\'s name?', 'बिल्ली का नाम क्या है?', 'Kitty', ['Milo', 'Tina', 'Anu'], 'The story says: "Kitty is a soft white cat."', 'बिल्ली का नाम किटी है।'],
  ['What colour is Kitty?', 'किटी का रंग कैसा है?', 'White', ['Black', 'Brown', 'Yellow'], 'Kitty is a soft white cat.', 'किटी सफ़ेद रंग की है।'],
  ['What colour are Kitty\'s ears?', 'किटी के कान किस रंग के हैं?', 'Pink', ['Red', 'Blue', 'Green'], 'She has two tiny pink ears.', 'किटी के कान गुलाबी हैं।'],
  ['How many ears does Kitty have?', 'किटी के कितने कान हैं?', 'Two', ['One', 'Three', 'Four'], 'She has two tiny pink ears.', 'किटी के दो कान हैं।'],
  ['How is Kitty\'s tail?', 'किटी की पूँछ कैसी है?', 'Long', ['Short', 'Square', 'Blue'], 'She has a long tail.', 'उसकी पूँछ लंबी है।'],
  ['What does Kitty drink every morning?', 'किटी हर सुबह क्या पीती है?', 'Warm milk', ['Cold juice', 'Hot tea', 'Plain water'], 'Kitty drinks warm milk every morning.', 'किटी गर्म दूध पीती है।'],
  ['What colour is Kitty\'s cup?', 'किटी का कप किस रंग का है?', 'Red', ['Blue', 'White', 'Green'], 'She drinks from a red cup.', 'कप लाल रंग का है।'],
  ['What colour is the ball of yarn?', 'ऊन की गेंद का रंग क्या है?', 'Blue', ['Yellow', 'Pink', 'Red'], 'She plays with a blue ball of yarn.', 'गेंद नीली है।'],
  ['Where does Kitty play with the yarn?', 'किटी गेंद से कहाँ खेलती है?', 'On the mat', ['In a box', 'On the roof', 'In the pond'], 'She plays on the mat.', 'वह चटाई पर खेलती है।'],
  ['Where does Kitty sleep at noon?', 'दोपहर में किटी कहाँ सोती है?', 'Under a green bush', ['On a bed', 'Inside a car', 'Near a wall'], 'She sleeps under a green bush.', 'वह हरे पौधे के नीचे सोती है।'],
];

const CH12_B: QTuple[] = [
  ['How many ducks go out to play?', 'कितनी बत्तखें खेलने निकलती हैं?', 'Five', ['Two', 'Three', 'Six'], 'Five little ducks go out to play.', 'पाँच बत्तखें खेलने निकलती हैं।'],
  ['Where do the ducks go?', 'बत्तखें कहाँ जाती हैं?', 'Over the pond', ['In a shop', 'On a bus', 'Under a bed'], 'They go over the pond.', 'वे तालाब पर जाती हैं।'],
  ['How is the day?', 'दिन कैसा है?', 'Sunny', ['Rainy', 'Dark', 'Cold'], 'It is a sunny day.', 'धूप वाला दिन है।'],
  ['What colour are the ducks\' feathers?', 'बत्तखों के पंख किस रंग के हैं?', 'Yellow', ['Black', 'Red', 'Pink'], 'They have yellow feathers.', 'पंख पीले हैं।'],
  ['How are their feet?', 'उनके पैर कैसे हैं?', 'Tiny', ['Huge', 'Long', 'Hard'], 'They have tiny feet.', 'पैर छोटे (tiny) हैं।'],
  ['How does the water feel?', 'पानी कैसा लगता है?', 'Cool and sweet', ['Hot and dry', 'Dirty', 'Sticky'], 'Splashing water, cool and sweet.', 'पानी ठंडा और मीठा है।'],
  ['What sound does mother duck say?', 'माँ बत्तख क्या बोलती है?', 'Quack, quack, quack!', ['Moo, moo!', 'Woof, woof!', 'Meow!'], 'Mother duck says "Quack, quack, quack!"', 'माँ बत्तख क्वैक-क्वैक करती है।'],
  ['What do the ducklings do when mom calls?', 'माँ के बुलाने पर बच्चे क्या करते हैं?', 'Swim right back', ['Run away', 'Go to sleep', 'Fly high'], 'All five ducklings swim right back.', 'सब वापस तैर आते हैं।'],
  ['Choose a rhyming pair from Poem B.', 'बालगीत से तुकांत जोड़ा चुनें।', 'play – day', ['duck – water', 'yellow – feet', 'five – back'], 'Play and day rhyme.', 'play और day तुकांत शब्द हैं।'],
  ['How many ducklings swim back?', 'कितने बच्चे वापस आते हैं?', 'All five', ['Only one', 'Two', 'Four'], 'All five ducklings come back.', 'पाँचों बच्चे वापस आते हैं।'],
];

const CH12_C: QTuple[] = [
  ['Who has a big apple tree?', 'सेब का बड़ा पेड़ किसके पास है?', 'Tom', ['Sam', 'Ram', 'Riya'], 'Tom has a big apple tree in his yard.', 'टॉम के आँगन में पेड़ है।'],
  ['Where is the apple tree?', 'पेड़ कहाँ है?', 'In Tom\'s yard', ['On the road', 'In a room', 'At the zoo'], 'It is in his yard.', 'पेड़ आँगन में है।'],
  ['What colour are the leaves?', 'पत्तियाँ किस रंग की हैं?', 'Green', ['Yellow', 'Blue', 'Red'], 'The tree has green leaves.', 'पत्तियाँ हरी हैं।'],
  ['How many apples are on the tree?', 'पेड़ पर कितने सेब हैं?', 'Ten', ['Five', 'Six', 'Eight'], 'There are ten shiny red apples.', 'पेड़ पर दस सेब हैं।'],
  ['What colour are the apples?', 'सेब किस रंग के हैं?', 'Red', ['Green', 'Yellow', 'Blue'], 'They are shiny red apples.', 'सेब लाल हैं।'],
  ['On which day does Tom pick apples?', 'टॉम किस दिन सेब तोड़ता है?', 'Sunday', ['Monday', 'Friday', 'Tuesday'], 'He picks apples on Sunday.', 'वह रविवार को सेब तोड़ता है।'],
  ['Who helps Tom pick apples?', 'टॉम के साथ सेब कौन तोड़ता है?', 'His dad', ['His cat', 'His teacher', 'His dog'], 'Tom picks apples with his dad.', 'उसके पापा साथ होते हैं।'],
  ['How many apples does Tom pick?', 'टॉम कितने सेब तोड़ता है?', 'Two', ['One', 'Five', 'Ten'], 'Tom picks two sweet apples.', 'वह दो सेब तोड़ता है।'],
  ['Who does Tom share one apple with?', 'टॉम एक सेब किसे देता है?', 'His sister Tina', ['His mom', 'His uncle', 'A bird'], 'He shares one apple with Tina.', 'वह अपनी बहन टीना को देता है।'],
  ['What do both children say?', 'दोनों बच्चे क्या कहते हैं?', '"Yummy!"', ['"Cold!"', '"Stop!"', '"No!"'], 'They smile and say "Yummy!"', 'वे कहते हैं "वाह, स्वादिष्ट!" (Yummy!)'],
];

const CH12_D: QTuple[] = [
  ['At what time does the bus stop?', 'बस कितने बजे रुकती है?', 'Eight o\'clock', ['Six o\'clock', 'Nine o\'clock', 'Ten o\'clock'], 'It stops at eight o\'clock every morning.', 'बस आठ बजे रुकती है।'],
  ['What colour is the school bus?', 'स्कूल बस किस रंग की है?', 'Yellow', ['Red', 'Blue', 'Green'], 'It is a bright yellow bus.', 'बस पीली है।'],
  ['Where does the bus stop?', 'बस कहाँ रुकती है?', 'Near my gate', ['At the park', 'Inside the room', 'Near a pond'], 'The bus stops near my gate.', 'गेट के पास रुकती है।'],
  ['How many wheels does the bus have?', 'बस के कितने पहिये हैं?', 'Four', ['Two', 'Three', 'Six'], 'The bus has four big black wheels.', 'बस के चार पहिये हैं।'],
  ['What colour are the wheels?', 'पहियों का रंग कैसा है?', 'Black', ['White', 'Red', 'Blue'], 'They are big black wheels.', 'पहिये काले हैं।'],
  ['What sound does the horn make?', 'हॉर्न कैसी आवाज़ करता है?', 'Beep-beep', ['Quack-quack', 'Meow', 'Roar'], 'The horn goes beep-beep.', 'हॉर्न बीप-बीप करता है।'],
  ['Who drives the bus safely?', 'बस कौन चलाता है?', 'Uncle Ram', ['Tom', 'Tina', 'Kitty'], 'Uncle Ram drives the bus safely.', 'राम अंकल बस चलाते हैं।'],
  ['Where do I sit in the bus?', 'मैं बस में कहाँ बैठती हूँ?', 'Near the window', ['On the roof', 'Behind the wheel', 'Under the seat'], 'I sit near the window.', 'मैं खिड़की के पास बैठती हूँ।'],
  ['Who is my best friend?', 'मेरी सबसे अच्छी दोस्त कौन है?', 'Anu', ['Tina', 'Rina', 'Milo'], 'My best friend is Anu.', 'सबसे अच्छी दोस्त अनु है।'],
  ['What do we do on the way to school?', 'स्कूल जाते समय हम क्या करते हैं?', 'Sing songs', ['Sleep loudly', 'Cry', 'Hide'], 'We sing songs all the way to school.', 'हम गाना गाते हैं।'],
];

const CH12_E: QTuple[] = [
  ['Where is the tiny star?', 'छोटा तारा कहाँ है?', 'High in the sky', ['Under the bed', 'In a cup', 'On a mat'], 'High in the sky so dark and blue.', 'ऊपर आसमान में है।'],
  ['What colours describe the night sky?', 'रात का आसमान कैसा है?', 'Dark and blue', ['Pink and red', 'Yellow', 'Green'], 'Line 1 says "dark and blue".', 'गहरा और नीला।'],
  ['What does the tiny star do?', 'तारा तुम्हें देखकर क्या करता है?', 'Smiles down at you', ['Barks', 'Swims', 'Runs'], 'A tiny star smiles down at you.', 'वह मुस्कुराता है।'],
  ['What colour is the star?', 'तारा कैसा दिखता है?', 'Soft and white', ['Black', 'Brown', 'Red'], 'Twinkle, twinkle, soft and white.', 'कोमल और सफ़ेद।'],
  ['What does the star look like?', 'तारा किसकी तरह चमकता है?', 'A lamp', ['A shoe', 'A bus', 'A duck'], 'Like a lamp that glows at night.', 'दीये (lamp) की तरह।'],
  ['When does the star glow?', 'तारा कब चमकता है?', 'At night', ['At noon', 'In morning', 'Never'], 'It glows at night.', 'रात में चमकता है।'],
  ['Who does the poem say "Good night" to?', 'कविता में किसे "Good night" कहा गया है?', 'Moon and sleepy trees', ['Cats and dogs', 'Cars', 'Books'], '"Good night, moon, and sleepy trees."', 'चाँद और सोते पेड़ों को।'],
  ['Choose a rhyming pair from Poem E.', 'बालगीत से तुकांत जोड़ा चुनें।', 'white – night', ['star – blue', 'sky – moon', 'lamp – tree'], 'White and night rhyme.', 'white और night तुकांत हैं।'],
  ['What is gentle in the last line?', 'आखिरी पंक्ति में क्या कोमल है?', 'Breeze', ['Rock', 'Horn', 'Rain'], 'Wind and gentle breeze.', 'हवा और प्यारी बयार (breeze)।'],
  ['What time is this poem about?', 'यह बालगीत किस समय के बारे में है?', 'Night / bedtime', ['Morning', 'Lunch time', 'School time'], 'It wishes good night at bedtime.', 'यह रात/सोने के समय के बारे में है।'],
];

export const CLASS1_Q_CH11_12: Question[] = [
  ...buildClass1Questions(11, S11, CH11_ITEMS),
  ...buildClass1PassageQuestions(12, 1, { en: 'Story A: Kitty the White Cat', hi: 'कहानी A: किटी सफ़ेद बिल्ली' }, 'c1-story-cat', CH12_A),
  ...buildClass1PassageQuestions(12, 11, { en: 'Poem B: Five Little Ducks', hi: 'बालगीत B: पाँच छोटी बत्तखें' }, 'c1-poem-duck', CH12_B),
  ...buildClass1PassageQuestions(12, 21, { en: 'Story C: The Red Apple Tree', hi: 'कहानी C: लाल सेब का पेड़' }, 'c1-story-apple', CH12_C),
  ...buildClass1PassageQuestions(12, 31, { en: 'Story D: My Yellow School Bus', hi: 'कहानी D: मेरी पीली स्कूल बस' }, 'c1-story-bus', CH12_D),
  ...buildClass1PassageQuestions(12, 41, { en: 'Poem E: Bright Little Star', hi: 'बालगीत E: चमकीला छोटा तारा' }, 'c1-poem-star', CH12_E),
];
