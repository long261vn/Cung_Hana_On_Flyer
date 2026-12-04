import type {
  DialogueLine,
  ListeningPart1Item,
  ListeningPart2Item,
  ListeningPart3Item,
  ListeningPart4Item,
  ListeningPart5Task,
} from '../types/flyers';
import storyPicnicScene1 from '../assets/images/story_picnic_scene_1_1796270378364.jpg';
import storyPicnicScene2 from '../assets/images/story_picnic_scene_2_1796270378724.jpg';
import storyPicnicScene3 from '../assets/images/story_picnic_scene_3_1796270381000.jpg';

// ==========================================
// LISTENING PRACTICE DATA (PARTS 1 - 5)
// ==========================================

export const LISTENING_PART1 = {
  title: 'Listening Part 1 — A Sunny Afternoon in Riverside Park',
  instructionVi: 'Nghe đoạn hội thoại giữa Emma và bố, sau đó chọn đúng tên nhân vật cho từng vị trí (1–5) trong bức tranh công viên.',
  dialogue: [
    { speaker: 'A', speakerName: 'Dad', text: 'Look at this lovely photo from our school picnic at Riverside Park, Emma! Do you know everyone here?' },
    { speaker: 'B', speakerName: 'Emma', text: 'Yes, Dad! That’s my friend Robert sitting on the bench. He’s reading a thick dictionary.' },
    { speaker: 'A', speakerName: 'Dad', text: 'Oh yes, I see Robert with his book. Who is the girl wearing the striped shirt next to the wooden bridge?' },
    { speaker: 'B', speakerName: 'Emma', text: 'That’s Katy! She is taking a photograph of the white swan on the river.' },
    { speaker: 'A', speakerName: 'Dad', text: 'She looks like a real photographer! And who is the boy carrying the big yellow rucksack near the big oak tree?' },
    { speaker: 'B', speakerName: 'Emma', text: 'Oh, that’s George. He brought all the sandwiches and honey biscuits inside his bag.' },
    { speaker: 'A', speakerName: 'Dad', text: 'How kind! What about the girl flying the bright red kite on the grassy hill?' },
    { speaker: 'B', speakerName: 'Emma', text: 'That’s Helen. She loves windy autumn afternoons because her kite flies so high!' },
    { speaker: 'A', speakerName: 'Dad', text: 'And lastly, who is the boy playing the small drum beside the picnic blanket?' },
    { speaker: 'B', speakerName: 'Emma', text: 'Haha, that’s Harry! He is practising for our school concert next Friday.' },
  ] as DialogueLine[],
  namesBank: ['Robert', 'Katy', 'George', 'Helen', 'Harry', 'Michael', 'Betty'],
  slots: [
    { id: 'slot-bench', number: 1, labelVi: 'Người ngồi trên ghế gỗ đọc sách', x: 18, y: 66 },
    { id: 'slot-bridge', number: 2, labelVi: 'Bạn nữ áo sọc chụp ảnh gần cầu', x: 54, y: 38 },
    { id: 'slot-tree', number: 3, labelVi: 'Bạn nam đeo ba lô vàng dưới gốc cây', x: 15, y: 34 },
    { id: 'slot-hill', number: 4, labelVi: 'Bạn nữ thả diều đỏ trên đồi cỏ', x: 82, y: 26 },
    { id: 'slot-blanket', number: 5, labelVi: 'Bạn nam đánh trống bên tấm thảm', x: 74, y: 74 },
  ],
  items: [
    { id: 'lp1-1', name: 'Robert', targetSlotId: 'slot-bench', clueVi: 'Robert đang ngồi trên ghế băng đọc từ điển.' },
    { id: 'lp1-2', name: 'Katy', targetSlotId: 'slot-bridge', clueVi: 'Katy mặc áo sọc chụp ảnh thiên nga gần cầu.' },
    { id: 'lp1-3', name: 'George', targetSlotId: 'slot-tree', clueVi: 'George đeo chiếc ba lô màu vàng lớn dưới gốc cây.' },
    { id: 'lp1-4', name: 'Helen', targetSlotId: 'slot-hill', clueVi: 'Helen đang thả diều màu đỏ trên đồi cỏ.' },
    { id: 'lp1-5', name: 'Harry', targetSlotId: 'slot-blanket', clueVi: 'Harry đang đánh trống cạnh tấm thảm dã ngoại.' },
  ] as ListeningPart1Item[],
};

export const LISTENING_PART2 = {
  title: 'Listening Part 2 — School Science Club Trip',
  instructionVi: 'Nghe thầy giáo thông báo về chuyến tham quan Bảo tàng Khoa học và điền 1 từ hoặc số vào chỗ trống (chú ý phần đánh vần tên riêng!).',
  dialogue: [
    { speaker: 'A', speakerName: 'Teacher', text: 'Good morning, class! Please write down the information for our Science Club trip next week.' },
    { speaker: 'B', speakerName: 'Hana', text: 'Exciting! Which day are we going, Mr. Brown?' },
    { speaker: 'A', speakerName: 'Teacher', text: 'We are going on Thursday. Make sure you arrive at school early!' },
    { speaker: 'B', speakerName: 'Hana', text: 'What is the name of the museum we are visiting?' },
    { speaker: 'A', speakerName: 'Teacher', text: 'It’s called the Rocket Museum. Let me spell Rocket for you: R - O - C - K - E - T.' },
    { speaker: 'B', speakerName: 'Hana', text: 'Got it, R-O-C-K-E-T! And what time does our coach leave school?' },
    { speaker: 'A', speakerName: 'Teacher', text: 'The coach leaves at eight thirty, so please be at the gate by eight fifteen.' },
    { speaker: 'B', speakerName: 'Hana', text: 'How much money should we bring for the ticket?' },
    { speaker: 'A', speakerName: 'Teacher', text: 'Each student ticket costs twelve pounds. That includes a space film too!' },
    { speaker: 'B', speakerName: 'Hana', text: 'Wonderful! What should we bring inside our rucksacks?' },
    { speaker: 'A', speakerName: 'Teacher', text: 'Please bring a notebook and a camera so you can take photos of the planets.' },
  ] as DialogueLine[],
  items: [
    { id: 'lp2-1', label: 'Day of the trip', acceptedAnswers: ['thursday'], hintVi: 'Thứ Năm trong tuần.' },
    { id: 'lp2-2', label: 'Name of museum', suffix: 'Museum', acceptedAnswers: ['rocket'], hintVi: 'Thầy giáo đánh vần: R-O-C-K-E-T.' },
    { id: 'lp2-3', label: 'Coach leaves at', acceptedAnswers: ['8:30', '8.30', 'eight thirty', 'half past eight'], hintVi: '8 giờ 30 phút (eight thirty).' },
    { id: 'lp2-4', label: 'Ticket price', prefix: '£', acceptedAnswers: ['12', 'twelve'], hintVi: '12 bảng Anh (twelve).' },
    { id: 'lp2-5', label: 'Bring a notebook and a', acceptedAnswers: ['camera'], hintVi: 'Vật dùng để chụp ảnh các hành tinh.' },
  ] as ListeningPart2Item[],
};

export const LISTENING_PART3 = {
  title: 'Listening Part 3 — Holiday Presents for the Family',
  instructionVi: 'Bác Richard đi du lịch về và mua quà cho 5 người trong gia đình. Nghe và chọn chữ cái (A–H) tương ứng với món quà của mỗi người.',
  dialogue: [
    { speaker: 'A', speakerName: 'Hana', text: 'Welcome home, Uncle Richard! Did you buy any presents during your holiday?' },
    { speaker: 'B', speakerName: 'Uncle Richard', text: 'Yes! First, I bought a lovely silver necklace for your Mum at a little market near the castle.' },
    { speaker: 'A', speakerName: 'Hana', text: 'She will love wearing that! What did you get for Dad?' },
    { speaker: 'B', speakerName: 'Uncle Richard', text: 'Your Dad loves camping, so I got him a strong metal torch for his night walks.' },
    { speaker: 'A', speakerName: 'Hana', text: 'Brilliant! What about Grandma?' },
    { speaker: 'B', speakerName: 'Uncle Richard', text: 'I found a jar of delicious mountain honey for Grandma to put in her morning tea.' },
    { speaker: 'A', speakerName: 'Hana', text: 'Yum! And did you get something for my cousin David?' },
    { speaker: 'B', speakerName: 'Uncle Richard', text: 'Of course! David loves board games, so I bought him a wooden chess set.' },
    { speaker: 'A', speakerName: 'Hana', text: 'And what is that colourful box for my little sister Holly?' },
    { speaker: 'B', speakerName: 'Uncle Richard', text: 'That’s a spotted umbrella! It rains a lot here in autumn, so she can use it on her way to school.' },
  ] as DialogueLine[],
  options: [
    { letter: 'A', label: 'Honey jar', emoji: '🍯' },
    { letter: 'B', label: 'Silver necklace', emoji: '📿' },
    { letter: 'C', label: 'Sunglasses', emoji: '🕶️' },
    { letter: 'D', label: 'Metal torch', emoji: '🔦' },
    { letter: 'E', label: 'Wooden chess set', emoji: '♟️' },
    { letter: 'F', label: 'Spotted umbrella', emoji: '☂️' },
    { letter: 'G', label: 'Wool gloves', emoji: '🧤' },
    { letter: 'H', label: 'Toy rocket', emoji: '🚀' },
  ],
  items: [
    { id: 'lp3-1', person: 'Mum', role: 'Mẹ', correctLetter: 'B', clueVi: 'Bác mua một chiếc vòng cổ bạc (silver necklace).' },
    { id: 'lp3-2', person: 'Dad', role: 'Bố', correctLetter: 'D', clueVi: 'Bố thích cắm trại nên được tặng đèn pin kim loại (metal torch).' },
    { id: 'lp3-3', person: 'Grandma', role: 'Bà nội', correctLetter: 'A', clueVi: 'Bà thích uống trà với mật ong núi (mountain honey).' },
    { id: 'lp3-4', person: 'David', role: 'Anh họ', correctLetter: 'E', clueVi: 'David thích trò chơi bàn cờ nên được tặng bộ cờ vua gỗ (chess set).' },
    { id: 'lp3-5', person: 'Holly', role: 'Em gái', correctLetter: 'F', clueVi: 'Holly được tặng chiếc ô chấm bi (spotted umbrella).' },
  ] as ListeningPart3Item[],
};

export const LISTENING_PART4: ListeningPart4Item[] = [
  {
    id: 'lp4-1',
    question: '1. What is Betty going to eat for breakfast?',
    dialogue: [
      { speaker: 'A', speakerName: 'Mum', text: 'Betty, would you like some cereal with milk this morning?' },
      { speaker: 'B', speakerName: 'Betty', text: 'Not today, Mum. I had cereal yesterday. Can I have toast with strawberry jam, please?' },
      { speaker: 'A', speakerName: 'Mum', text: 'Sure! And no biscuits before school, okay?' },
    ],
    options: [
      { letter: 'A', label: 'Cereal & milk', emoji: '🥣' },
      { letter: 'B', label: 'Toast with jam', emoji: '🍓' },
      { letter: 'C', label: 'Chocolate biscuits', emoji: '🍪' },
    ],
    correctLetter: 'B',
    explanationVi: 'Betty nói hôm qua đã ăn ngũ cốc rồi, hôm nay bạn ấy muốn bánh mì nướng với mứt dâu (toast with strawberry jam).',
  },
  {
    id: 'lp4-2',
    question: '2. Which school subject does William like best?',
    dialogue: [
      { speaker: 'A', speakerName: 'Teacher', text: 'Do you enjoy history, William?' },
      { speaker: 'B', speakerName: 'William', text: 'History is interesting, and art is fun, but science is my absolute favourite because I love doing experiments!' },
    ],
    options: [
      { letter: 'A', label: 'History', emoji: '📜' },
      { letter: 'B', label: 'Art', emoji: '🎨' },
      { letter: 'C', label: 'Science', emoji: '🔬' },
    ],
    correctLetter: 'C',
    explanationVi: 'William thích nhất môn Khoa học (science) vì thích làm thí nghiệm.',
  },
  {
    id: 'lp4-3',
    question: '3. How did Helen travel to the museum?',
    dialogue: [
      { speaker: 'A', speakerName: 'Michael', text: 'Did your family drive to the city museum on Saturday?' },
      { speaker: 'B', speakerName: 'Helen', text: 'Our car was at the mechanic’s, and the bus was full, so we took the fast train from platform three!' },
    ],
    options: [
      { letter: 'A', label: 'By car', emoji: '🚗' },
      { letter: 'B', label: 'By train', emoji: '🚆' },
      { letter: 'C', label: 'By bus', emoji: '🚌' },
    ],
    correctLetter: 'B',
    explanationVi: 'Ô tô đang sửa, xe buýt đầy chỗ nên gia đình Helen đi bằng tàu hỏa (train).',
  },
  {
    id: 'lp4-4',
    question: '4. What job does George want to do when he grows up?',
    dialogue: [
      { speaker: 'A', speakerName: 'Grandpa', text: 'Do you still want to be a firefighter, George?' },
      { speaker: 'B', speakerName: 'George', text: 'Firefighters are super brave, Grandpa, but now I dream of becoming an astronaut and flying in a rocket!' },
    ],
    options: [
      { letter: 'A', label: 'Astronaut', emoji: '👩‍🚀' },
      { letter: 'B', label: 'Firefighter', emoji: '🧑‍🚒' },
      { letter: 'C', label: 'Pilot', emoji: '🧑‍✈️' },
    ],
    correctLetter: 'A',
    explanationVi: 'Bây giờ George mơ ước trở thành phi hành gia (astronaut) để bay trên tên lửa.',
  },
  {
    id: 'lp4-5',
    question: '5. What was the weather like during the picnic?',
    dialogue: [
      { speaker: 'A', speakerName: 'Katy', text: 'Was it snowy or foggy on your camping trip?' },
      { speaker: 'B', speakerName: 'David', text: 'No, it rained for ten minutes, and then a huge colourful rainbow appeared in the sunny sky!' },
    ],
    options: [
      { letter: 'A', label: 'Snowy', emoji: '❄️' },
      { letter: 'B', label: 'Foggy', emoji: '🌫️' },
      { letter: 'C', label: 'Rainbow after rain', emoji: '🌈' },
    ],
    correctLetter: 'C',
    explanationVi: 'Trời mưa ngắn 10 phút rồi xuất hiện cầu vồng rực rỡ (rainbow).',
  },
];

export const LISTENING_PART5 = {
  title: 'Listening Part 5 — Colour and Write on the Park Scene',
  instructionVi: 'Nghe hướng dẫn, chọn đúng bút màu để tô 3 chi tiết trên bức tranh công viên và gõ đúng 2 từ lên biển báo/tờ áp phích!',
  dialogue: [
    { speaker: 'A', speakerName: 'Teacher', text: 'Hello Hana! Would you like to colour this picture of the village square?' },
    { speaker: 'B', speakerName: 'Hana', text: 'Yes, please! What shall I colour first?' },
    { speaker: 'A', speakerName: 'Teacher', text: 'Look at the little flag on top of the castle tower. Colour that flag red.' },
    { speaker: 'B', speakerName: 'Hana', text: 'Okay, a red flag on the castle! What next?' },
    { speaker: 'A', speakerName: 'Teacher', text: 'Can you see the tent on the grass? Colour the tent green, please.' },
    { speaker: 'B', speakerName: 'Hana', text: 'Done! The tent is green now. Should I write a word on the wooden sign?' },
    { speaker: 'A', speakerName: 'Teacher', text: 'Yes! On the park sign above the gate, please write the word SUNNY.' },
    { speaker: 'B', speakerName: 'Hana', text: 'S - U - N - N - Y. That’s a nice name for a park! What else shall I colour?' },
    { speaker: 'A', speakerName: 'Teacher', text: 'Find the big suitcase next to the bench. Colour the suitcase blue.' },
    { speaker: 'B', speakerName: 'Hana', text: 'A blue suitcase! And what about the banner on the music stage?' },
    { speaker: 'A', speakerName: 'Teacher', text: 'Please write the word MUSIC on the stage banner. Great job!' },
  ] as DialogueLine[],
  palette: [
    { id: 'red', labelVi: 'Đỏ', hex: '#EF4444' },
    { id: 'blue', labelVi: 'Xanh dương', hex: '#0284C7' },
    { id: 'green', labelVi: 'Xanh lá', hex: '#16A34A' },
    { id: 'yellow', labelVi: 'Vàng', hex: '#EAB308' },
    { id: 'purple', labelVi: 'Tím', hex: '#9333EA' },
  ],
  tasks: [
    {
      id: 'lp5-1',
      kind: 'color',
      targetId: 'flag',
      targetLabelVi: 'Lá cờ trên tháp lâu đài',
      expectedColor: 'red',
      instructionEn: 'Colour the flag on the castle tower RED.',
    },
    {
      id: 'lp5-2',
      kind: 'color',
      targetId: 'tent',
      targetLabelVi: 'Chiếc lều cắm trại trên cỏ',
      expectedColor: 'green',
      instructionEn: 'Colour the tent on the grass GREEN.',
    },
    {
      id: 'lp5-3',
      kind: 'color',
      targetId: 'suitcase',
      targetLabelVi: 'Chiếc va-li bên ghế băng',
      expectedColor: 'blue',
      instructionEn: 'Colour the suitcase next to the bench BLUE.',
    },
    {
      id: 'lp5-4',
      kind: 'write',
      targetId: 'sign',
      targetLabelVi: 'Biển tên cổng công viên',
      acceptedWords: ['sunny'],
      instructionEn: 'Write the word SUNNY on the park gate sign.',
    },
    {
      id: 'lp5-5',
      kind: 'write',
      targetId: 'banner',
      targetLabelVi: 'Băng rôn sân khấu',
      acceptedWords: ['music'],
      instructionEn: 'Write the word MUSIC on the stage banner.',
    },
  ] as ListeningPart5Task[],
};

// ==========================================
// READING & WRITING DATA (PARTS 1 - 7)
// ==========================================

export const RW_PART1 = {
  title: 'Reading & Writing Part 1 — Words & Definitions (10 questions)',
  instructionVi: 'Chọn đúng từ từ ngân hàng 15 từ vựng bên trên để điền vào 10 định nghĩa tiếng Anh chuẩn Cambridge.',
  wordBank: [
    'an astronaut',
    'a dictionary',
    'honey',
    'a bridge',
    'scissors',
    'a museum',
    'gloves',
    'a mechanic',
    'a postcard',
    'a swan',
    'flour',
    'a torch',
    'an ambulance',
    'a diary',
    'pyjamas',
  ],
  questions: [
    { id: 'rw1-1', definition: 'This person travels into space inside a rocket and visits planets.', answer: 'an astronaut' },
    { id: 'rw1-2', definition: 'You look inside this book when you want to check the meaning or spelling of a word.', answer: 'a dictionary' },
    { id: 'rw1-3', definition: 'Bees make this sweet sticky yellow food from flowers.', answer: 'honey' },
    { id: 'rw1-4', definition: 'Cars and people cross a river or railway by going over this.', answer: 'a bridge' },
    { id: 'rw1-5', definition: 'You use this tool with two sharp metal blades to cut paper.', answer: 'scissors' },
    { id: 'rw1-6', definition: 'You can visit this big building to see dinosaur bones and ancient crowns.', answer: 'a museum' },
    { id: 'rw1-7', definition: 'You wear these on your hands in winter to keep your fingers warm.', answer: 'gloves' },
    { id: 'rw1-8', definition: 'If your car engine is broken, this person can repair it for you.', answer: 'a mechanic' },
    { id: 'rw1-9', definition: 'This emergency vehicle takes sick or injured people quickly to hospital.', answer: 'an ambulance' },
    { id: 'rw1-10', definition: 'You shine this small battery light when you walk inside a dark cave.', answer: 'a torch' },
  ],
};

export const RW_PART2 = {
  title: 'Reading & Writing Part 2 — Complete the Dialogue (5 questions)',
  instructionVi: 'Hana đang trò chuyện với David về kỳ nghỉ cuối tuần. Chọn 5 câu trả lời phù hợp nhất (A–H) để hoàn thành đoạn hội thoại.',
  options: [
    { letter: 'A', text: 'Yes, I took lots of photos with my new camera!' },
    { letter: 'B', text: 'We went to an old stone castle near the mountains.' },
    { letter: 'C', text: 'No, it’s made of silver.' },
    { letter: 'D', text: 'Because the weather was sunny and warm all day.' },
    { letter: 'E', text: 'By train! It only took forty minutes.' },
    { letter: 'F', text: 'Of course! Shall I bring them to school tomorrow?' },
    { letter: 'G', text: 'We ate delicious sandwiches and strawberry jam biscuits.' },
    { letter: 'H', text: 'I’m ten years old.' },
  ],
  turns: [
    { id: 'rw2-1', hana: 'Hi David! Where did your family go last weekend?', answer: 'B' },
    { id: 'rw2-2', hana: 'That sounds exciting! How did you travel there?', answer: 'E' },
    { id: 'rw2-3', hana: 'Did you take any photographs of the castle?', answer: 'A' },
    { id: 'rw2-4', hana: 'What did you have for lunch during the trip?', answer: 'G' },
    { id: 'rw2-5', hana: 'Can I see your holiday photos soon?', answer: 'F' },
  ],
};

export const RW_PART3 = {
  title: 'Reading & Writing Part 3 — Story Cloze & Best Title (6 questions)',
  instructionVi: 'Chọn 5 từ đúng trong hộp từ vựng để điền vào câu chuyện của Helen, sau đó chọn tiêu đề hay nhất cho câu chuyện (Câu 6).',
  wordBank: [
    'rucksack',
    'suddenly',
    'bridge',
    'whispered',
    'butterfly',
    'torch',
    'decide',
    'delicious',
    'worried',
    'planet',
  ],
  segments: [
    'Last Saturday, Helen and her dog Max went for a walk in the countryside. Helen packed a bottle of water and two ',
    ' cheese sandwiches in her ',
    '. They walked across a small wooden ',
    ' over a clear stream. ',
    ', Max saw a bright blue ',
    ' and ran playfully into the tall grass! Helen laughed and watched him jump until it was time for lunch.',
  ],
  answers: ['delicious', 'rucksack', 'bridge', 'suddenly', 'butterfly'],
  titleQuestion: {
    prompt: '6. Now choose the best name for the story:',
    options: [
      'A. Helen’s Fun Walk in the Countryside',
      'B. A Lost Dog in the City',
      'C. How to Build a Wooden Bridge',
    ],
    correctIndex: 0,
  },
};

export const RW_PART4 = {
  title: 'Reading & Writing Part 4 — Grammar Cloze: Amazing Swans (10 questions)',
  instructionVi: 'Đọc đoạn văn khoa học ngắn về loài thiên nga và chọn đáp án đúng (A, B hoặc C) cho 10 chỗ trống.',
  segments: [
    'Swans are among the largest water birds ',
    ' the world. Most swans have bright white feathers and very long necks, ',
    ' in Australia there are black swans too! Swans usually live near quiet lakes and rivers ',
    ' they can easily find water plants to eat. During spring, a mother and father swan build a huge nest ',
    ' is made of sticks and grass. A baby swan is ',
    ' a cygnet. When baby swans ',
    ' very young, they sometimes ride safely on their mother’s back while she ',
    ' across the lake! Swans are strong flyers and can travel hundreds of kilometres ',
    ' autumn to find warmer places. People enjoy watching swans ',
    ' they look so graceful, so we ',
    ' always keep their rivers clean.',
  ],
  questions: [
    { id: 'rw4-1', options: ['in', 'on', 'at'], correctIndex: 0 },
    { id: 'rw4-2', options: ['because', 'but', 'so'], correctIndex: 1 },
    { id: 'rw4-3', options: ['who', 'which', 'where'], correctIndex: 2 },
    { id: 'rw4-4', options: ['which', 'who', 'where'], correctIndex: 0 },
    { id: 'rw4-5', options: ['call', 'calling', 'called'], correctIndex: 2 },
    { id: 'rw4-6', options: ['is', 'are', 'was'], correctIndex: 1 },
    { id: 'rw4-7', options: ['swims', 'swam', 'swimming'], correctIndex: 0 },
    { id: 'rw4-8', options: ['during', 'until', 'between'], correctIndex: 0 },
    { id: 'rw4-9', options: ['so', 'because', 'or'], correctIndex: 1 },
    { id: 'rw4-10', options: ['should', 'shouldn’t', 'might not'], correctIndex: 0 },
  ],
};

export const RW_PART5 = {
  title: 'Reading & Writing Part 5 — Reading Story Comprehension (7 questions)',
  instructionVi: 'Đọc câu chuyện về buổi hòa nhạc của trường và điền từ 1 đến 4 từ để hoàn thành 7 câu tóm tắt bên dưới.',
  storyTitle: 'Michael’s Drum Surprise',
  paragraphs: [
    'Last Friday evening, Michael’s school held its annual autumn concert in the big hall. Michael was the drummer in the school band, and his parents and grandmother came early to sit in the front row. Michael felt a little worried before the show began because he had never played in front of two hundred people before.',
    'Ten minutes before the concert started, Michael opened his yellow rucksack to get his wooden drumsticks, but they were not there! He remembered leaving them on the kitchen table beside his cereal bowl. Suddenly, his friend Katy smiled and ran to the music room. Two minutes later, she returned with a spare pair of shiny silver drumsticks.',
    'The concert was wonderful! Michael played every beat carefully, and the audience clapped loudly at the end. After the show, Michael thanked Katy and bought her a delicious strawberry ice cream at the café next door.',
  ],
  questions: [
    {
      id: 'rw5-1',
      before: 'The school held its autumn concert on ',
      after: '.',
      acceptedAnswers: ['friday evening', 'last friday evening', 'friday'],
    },
    {
      id: 'rw5-2',
      before: 'Michael’s family sat in the ',
      after: ' of the big hall.',
      acceptedAnswers: ['front row'],
    },
    {
      id: 'rw5-3',
      before: 'Michael felt worried because there were ',
      after: ' people in the audience.',
      acceptedAnswers: ['two hundred', '200'],
    },
    {
      id: 'rw5-4',
      before: 'Michael accidentally left his wooden drumsticks on the ',
      after: '.',
      acceptedAnswers: ['kitchen table'],
    },
    {
      id: 'rw5-5',
      before: 'Katy found a spare pair of drumsticks in the ',
      after: '.',
      acceptedAnswers: ['music room'],
    },
    {
      id: 'rw5-6',
      before: 'The spare drumsticks were shiny and ',
      after: '.',
      acceptedAnswers: ['silver'],
    },
    {
      id: 'rw5-7',
      before: 'After the concert, Michael bought Katy a ',
      after: '.',
      acceptedAnswers: ['strawberry ice cream', 'delicious strawberry ice cream', 'ice cream'],
    },
  ],
};

export const RW_PART6 = {
  title: 'Reading & Writing Part 6 — Open Cloze Diary (5 questions)',
  instructionVi: 'Đọc trang nhật ký của Hana và TỰ ĐIỀN ĐÚNG 1 TỪ vào mỗi chỗ trống (không có từ gợi ý sẵn).',
  segments: [
    'Dear Diary,\nToday was an amazing day! Our class went ',
    ' a school trip to the Science Museum. We arrived ',
    ' nine o’clock in the morning. First, we watched a short film about astronauts ',
    ' live on a space station. After lunch, I bought a postcard for my grandma ',
    ' I love sending her letters. Tomorrow I ',
    ' going to show all my photos to my parents!',
  ],
  questions: [
    { id: 'rw6-1', acceptedAnswers: ['on'], hintVi: 'Cụm từ cố định: go ___ a school trip.' },
    { id: 'rw6-2', acceptedAnswers: ['at'], hintVi: 'Giới từ đi trước giờ giấc (nine o’clock).' },
    { id: 'rw6-3', acceptedAnswers: ['who', 'that'], hintVi: 'Đại từ quan hệ chỉ người (astronauts).' },
    { id: 'rw6-4', acceptedAnswers: ['because'], hintVi: 'Liên từ chỉ nguyên nhân ("bởi vì tôi thích...").' },
    { id: 'rw6-5', acceptedAnswers: ['am'], hintVi: 'Động từ to-be của "I" trong thì "be going to".' },
  ],
};

export const RW_PART7 = {
  title: 'Reading & Writing Part 7 — Write the Story (3 Pictures)',
  instructionVi: 'Quan sát 3 bức tranh dưới đây và viết một câu chuyện ngắn bằng tiếng Anh (ít nhất 20 từ, khuyến khích 35–55 từ). Hệ thống sẽ tự động đếm từ, kiểm tra ý của 3 tranh và chấm gợi ý 0 token!',
  pictures: [
    {
      number: 1,
      src: storyPicnicScene1,
      alt: 'Tranh 1: Hai bạn nhỏ và chú cún trải thảm dã ngoại với bánh mì, táo, nước ép bên bờ sông và cây cầu gỗ.',
      vocabHints: ['picnic', 'blanket', 'river', 'bridge', 'sandwiches', 'puppy'],
    },
    {
      number: 2,
      src: storyPicnicScene2,
      alt: 'Tranh 2: Chú cún nhảy lên đuổi theo bướm xanh trong khi trời bắt đầu đổ mưa từ đám mây xám.',
      vocabHints: ['suddenly', 'rain', 'clouds', 'chased', 'butterfly', 'laughed'],
    },
    {
      number: 3,
      src: storyPicnicScene3,
      alt: 'Tranh 3: Hai bạn nhỏ và chú cún vui vẻ ăn bánh mì và bánh cupcake trong nhà chòi gỗ, phía ngoài có cầu vồng rực rỡ.',
      vocabHints: ['shelter', 'rainbow', 'cupcakes', 'happy', 'sunny', 'shared'],
    },
  ],
  sceneKeywords: [
    ['picnic', 'blanket', 'river', 'bridge', 'sandwich', 'sandwiches', 'apple', 'apples', 'basket', 'puppy', 'dog'],
    ['rain', 'raining', 'rained', 'cloud', 'clouds', 'butterfly', 'chase', 'chased', 'chasing', 'jumped', 'suddenly', 'laugh', 'laughed'],
    ['shelter', 'house', 'wooden', 'rainbow', 'cupcake', 'cupcakes', 'eat', 'ate', 'eating', 'happy', 'dry', 'smile', 'smiled'],
  ] as [string[], string[], string[]],
  modelBand3:
    'Two children went for a picnic near a river with their dog. They put sandwiches and apples on a blanket. Then it started to rain and the dog chased a butterfly. Finally, they sat in a wooden house and ate cupcakes under a rainbow.',
  modelBand5:
    'One sunny morning, Helen and David went for a picnic by the river with their playful brown puppy. They spread a checkered blanket and put out delicious sandwiches and apples. Suddenly, grey clouds appeared and it began to rain while the puppy jumped to chase a blue butterfly! Quickly, they ran into a cosy wooden shelter, shared their sandwiches and cupcakes, and smiled at a bright rainbow in the sky.',
};

// ==========================================
// SPEAKING PRACTICE DATA (PARTS 1 - 4)
// ==========================================

export const SPEAKING_PART1_DIFFERENCES = [
  {
    id: 'diff-1',
    examinerSays: 'In my picture, the tent on the grass is GREEN.',
    hanaSample: 'In my picture, the tent on the grass is YELLOW!',
    labelVi: 'Màu chiếc lều (Xanh lá ↔ Vàng)',
  },
  {
    id: 'diff-2',
    examinerSays: 'In my picture, there is a bright SUN in the sky.',
    hanaSample: 'In my picture, there is a RAINBOW in the sky!',
    labelVi: 'Bầu trời (Mặt trời ↔ Cầu vồng)',
  },
  {
    id: 'diff-3',
    examinerSays: 'In my picture, there are TWO ducks swimming on the river.',
    hanaSample: 'In my picture, there are THREE ducks swimming on the river!',
    labelVi: 'Số lượng chú vịt trên sông (2 ↔ 3)',
  },
  {
    id: 'diff-4',
    examinerSays: 'In my picture, the rucksack beside the bench is RED.',
    hanaSample: 'In my picture, the rucksack beside the bench is BLUE!',
    labelVi: 'Màu chiếc ba lô bên ghế (Đỏ ↔ Xanh dương)',
  },
  {
    id: 'diff-5',
    examinerSays: 'In my picture, a small BIRD is sitting on the fence.',
    hanaSample: 'In my picture, a friendly CAT is sitting on the fence!',
    labelVi: 'Con vật trên hàng rào (Chim nhỏ ↔ Mèo)',
  },
  {
    id: 'diff-6',
    examinerSays: 'In my picture, the boy is wearing a HAT.',
    hanaSample: 'In my picture, the boy is NOT wearing a hat!',
    labelVi: 'Cậu bé có đội mũ hay không (Đội mũ ↔ Không đội mũ)',
  },
];

export const SPEAKING_PART2 = {
  title: 'Speaking Part 2 — Information Exchange (Trao đổi thông tin)',
  hanaCardTitle: 'Hana’s Science Club (Bé trả lời giám khảo)',
  hanaFacts: [
    { label: 'Name of club', value: 'Star Explorers' },
    { label: 'Day', value: 'Wednesday' },
    { label: 'Time', value: '4:30 p.m.' },
    { label: 'Teacher’s name', value: 'Mrs. Silver' },
    { label: 'What children make', value: 'Paper rockets' },
  ],
  examinerCardTitle: 'David’s Art Club (Bé đặt 5 câu hỏi cho giám khảo)',
  askPrompts: [
    {
      cue: 'Name of club / ?',
      sampleQuestion: 'What is the name of David’s art club?',
      examinerAnswer: 'It is called the Rainbow Studio.',
    },
    {
      cue: 'Which day / ?',
      sampleQuestion: 'Which day does the art club meet?',
      examinerAnswer: 'It meets every Friday after school.',
    },
    {
      cue: 'What time / start?',
      sampleQuestion: 'What time does the club start?',
      examinerAnswer: 'It starts at a quarter past four.',
    },
    {
      cue: 'Teacher’s name / ?',
      sampleQuestion: 'Who is the art teacher?',
      examinerAnswer: 'Her name is Miss Betty.',
    },
    {
      cue: 'Expensive or cheap / ?',
      sampleQuestion: 'Is the art club expensive or cheap?',
      examinerAnswer: 'It’s very cheap — only two pounds a week!',
    },
  ],
};

export const SPEAKING_PART3 = {
  title: 'Speaking Part 3 — Tell the 5-Picture Story: “The Lost Rucksack”',
  examinerStarter:
    'Picture 1: George and his sister Emma are waiting on platform four at the train station. George is holding his comic magazine, and his yellow rucksack is sitting next to him on the bench.',
  panels: [
    {
      number: 1,
      title: 'Waiting at the Station',
      emoji: '🚉🎒',
      keywords: ['platform', 'waiting', 'magazine', 'yellow rucksack'],
      modelSentence: 'George and Emma are waiting for the train on platform four with a yellow rucksack.',
    },
    {
      number: 2,
      title: 'Getting on the Train',
      emoji: '🚆💨',
      keywords: ['train arrived', 'hurried', 'forgot', 'left on bench'],
      modelSentence: 'When the train arrived, George hurried inside and accidentally left his yellow rucksack on the bench!',
    },
    {
      number: 3,
      title: 'Feeling Worried',
      emoji: '😟💭',
      keywords: ['checked', 'worried', 'missing', 'told Emma'],
      modelSentence: 'On the train, George looked for his snacks and felt very worried because his rucksack was missing.',
    },
    {
      number: 4,
      title: 'Kind Station Officer',
      emoji: '👮‍♂️📞',
      keywords: ['friendly', 'police officer', 'called', 'found'],
      modelSentence: 'At the next station, a friendly railway officer telephoned platform four and heard that someone had found the bag.',
    },
    {
      number: 5,
      title: 'Happy Ending!',
      emoji: '🎉😊',
      keywords: ['returned', 'thanked', 'smiling', 'lucky'],
      modelSentence: 'Half an hour later, the next train brought George’s yellow rucksack back. George smiled and felt very lucky!',
    },
  ],
};

export const SPEAKING_PART4_QUESTIONS = [
  {
    id: 'sp4-1',
    question: 'What is your favourite school subject, and why do you like it?',
    sampleAnswer: 'My favourite school subject is English because I love reading stories and talking to friends from other countries.',
  },
  {
    id: 'sp4-2',
    question: 'What did you do last weekend with your family?',
    sampleAnswer: 'Last weekend, I went to the park with my parents. We had a picnic and rode our bicycles.',
  },
  {
    id: 'sp4-3',
    question: 'What is your favourite season of the year?',
    sampleAnswer: 'I prefer autumn because the weather is cool and the park looks lovely with yellow leaves.',
  },
  {
    id: 'sp4-4',
    question: 'What job would you like to do when you grow up?',
    sampleAnswer: 'When I grow up, I would like to be an engineer or an artist because I love designing creative things.',
  },
  {
    id: 'sp4-5',
    question: 'Tell me about your best friend at school.',
    sampleAnswer: 'My best friend is very friendly and funny. We always walk to class together and play games at break time.',
  },
  {
    id: 'sp4-6',
    question: 'What are you going to do during your next summer holiday?',
    sampleAnswer: 'Next summer, I am going to visit the beach with my family and learn how to swim faster!',
  },
];
