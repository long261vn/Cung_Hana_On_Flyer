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

export const LISTENING_PART2_SETS = [
  {
    id: 'lp2-set-1',
    shortLabelVi: 'Đề 1: Bảo tàng Khoa học',
    title: 'Listening Part 2 — School Science Club Trip',
    instructionVi: 'Nghe thầy giáo thông báo về chuyến tham quan Bảo tàng Khoa học và điền 1 từ hoặc số vào chỗ trống (chú ý phần đánh vần tên riêng!).',
    dialogue: [
      { speaker: 'A', speakerName: 'Teacher', text: 'Good morning, class! Please write down the information for our Science Club trip next week.' },
      { speaker: 'B', speakerName: 'Student', text: 'Exciting! Which day are we going, Mr. Brown?' },
      { speaker: 'A', speakerName: 'Teacher', text: 'We are going on Thursday. Make sure you arrive at school early!' },
      { speaker: 'B', speakerName: 'Student', text: 'What is the name of the museum we are visiting?' },
      { speaker: 'A', speakerName: 'Teacher', text: 'It’s called the Rocket Museum. Let me spell Rocket for you: R - O - C - K - E - T.' },
      { speaker: 'B', speakerName: 'Student', text: 'Got it, R-O-C-K-E-T! And what time does our coach leave school?' },
      { speaker: 'A', speakerName: 'Teacher', text: 'The coach leaves at eight thirty, so please be at the gate by eight fifteen.' },
      { speaker: 'B', speakerName: 'Student', text: 'How much money should we bring for the ticket?' },
      { speaker: 'A', speakerName: 'Teacher', text: 'Each student ticket costs twelve pounds. That includes a space film too!' },
      { speaker: 'B', speakerName: 'Student', text: 'Wonderful! What should we bring inside our rucksacks?' },
      { speaker: 'A', speakerName: 'Teacher', text: 'Please bring a notebook and a camera so you can take photos of the planets.' },
    ] as DialogueLine[],
    items: [
      { id: 'lp2-1', label: 'Day of the trip', acceptedAnswers: ['thursday'], hintVi: 'Thứ Năm trong tuần.' },
      { id: 'lp2-2', label: 'Name of museum', suffix: 'Museum', acceptedAnswers: ['rocket'], hintVi: 'Thầy giáo đánh vần: R-O-C-K-E-T.' },
      { id: 'lp2-3', label: 'Coach leaves at', acceptedAnswers: ['8:30', '8.30', 'eight thirty', 'half past eight'], hintVi: '8 giờ 30 phút (eight thirty).' },
      { id: 'lp2-4', label: 'Ticket price', prefix: '£', acceptedAnswers: ['12', 'twelve'], hintVi: '12 bảng Anh (twelve).' },
      { id: 'lp2-5', label: 'Bring a notebook and a', acceptedAnswers: ['camera'], hintVi: 'Vật dùng để chụp ảnh các hành tinh.' },
    ] as ListeningPart2Item[],
  },
  {
    id: 'lp2-set-2',
    shortLabelVi: 'Đề 2: Thăm Sở thú Mùa thu',
    title: 'Listening Part 2 — Autumn Visit to Wild Zoo',
    instructionVi: 'Nghe cô giáo thông báo về chuyến đi Sở thú và điền đúng 1 từ hoặc số vào chỗ trống (cẩn thận bẫy đổi ngày và đánh vần họ cô hướng dẫn viên!).',
    dialogue: [
      { speaker: 'A', speakerName: 'Teacher', text: 'Hello everyone! Here are the notes for our autumn school trip to the zoo.' },
      { speaker: 'B', speakerName: 'Oliver', text: 'Great! Is the trip on Tuesday, Miss Green?' },
      { speaker: 'A', speakerName: 'Teacher', text: 'We planned Tuesday first, Oliver, but the zoo is busy then, so we are going on Wednesday instead.' },
      { speaker: 'B', speakerName: 'Oliver', text: 'Wednesday! Who will be our guide at the zoo?' },
      { speaker: 'A', speakerName: 'Teacher', text: 'Her name is Mrs. Carter. Let me spell Carter for you: C - A - R - T - E - R.' },
      { speaker: 'B', speakerName: 'Oliver', text: 'C-A-R-T-E-R. How many kinds of animals can we see there?' },
      { speaker: 'A', speakerName: 'Teacher', text: 'There are over forty different animals, including polar bears and friendly dolphins!' },
      { speaker: 'B', speakerName: 'Oliver', text: 'Awesome! Where will our class eat lunch?' },
      { speaker: 'A', speakerName: 'Teacher', text: 'We are going to have a picnic next to the waterfall at midday.' },
      { speaker: 'B', speakerName: 'Oliver', text: 'And what should we wear if the weather is windy?' },
      { speaker: 'A', speakerName: 'Teacher', text: 'Please wear a warm jacket and bring your sunglasses just in case it is sunny too.' },
    ] as DialogueLine[],
    items: [
      { id: 'lp2b-1', label: 'Day of the trip', acceptedAnswers: ['wednesday'], hintVi: 'Cô giáo đổi từ Tuesday sang Wednesday (nhớ chữ d câm!).' },
      { id: 'lp2b-2', label: 'Guide’s surname', prefix: 'Mrs.', acceptedAnswers: ['carter'], hintVi: 'Cô giáo đánh vần: C-A-R-T-E-R.' },
      { id: 'lp2b-3', label: 'Number of animal kinds', prefix: 'Over', acceptedAnswers: ['40', 'forty'], hintVi: 'Hơn 40 loài (forty).' },
      { id: 'lp2b-4', label: 'Have lunch next to the', acceptedAnswers: ['waterfall'], hintVi: 'Thác nước (waterfall).' },
      { id: 'lp2b-5', label: 'Wear a warm', acceptedAnswers: ['jacket'], hintVi: 'Áo khoác ấm (jacket).' },
    ] as ListeningPart2Item[],
  },
];

export const LISTENING_PART2 = LISTENING_PART2_SETS[0];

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

export const LISTENING_PART4_SETS: {
  id: string;
  shortLabelVi: string;
  title: string;
  questions: ListeningPart4Item[];
}[] = [
  {
    id: 'lp4-set-1',
    shortLabelVi: 'Đề 1: Đời sống & Trường học',
    title: 'Listening Part 4 — Multiple Choice (Set 1)',
    questions: [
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
    ],
  },
  {
    id: 'lp4-set-2',
    shortLabelVi: 'Đề 2: Cuối tuần & Lễ hội',
    title: 'Listening Part 4 — Multiple Choice (Set 2)',
    questions: [
      {
        id: 'lp4b-1',
        question: '1. Where did Harry leave his yellow torch?',
        dialogue: [
          { speaker: 'A', speakerName: 'Dad', text: 'Harry, is your torch inside your rucksack or on the kitchen table?' },
          { speaker: 'B', speakerName: 'Harry', text: 'I checked my rucksack and the table, Dad. Oh! I just remembered — I put it inside my tent before lunch!' },
        ],
        options: [
          { letter: 'A', label: 'In his rucksack', emoji: '🎒' },
          { letter: 'B', label: 'On the table', emoji: '🪑' },
          { letter: 'C', label: 'Inside the tent', emoji: '⛺' },
        ],
        correctLetter: 'C',
        explanationVi: 'Harry kiểm tra ba lô và bàn rồi mới nhớ ra đã cất đèn pin trong lều (inside my tent).',
      },
      {
        id: 'lp4b-2',
        question: '2. Which musical instrument is Emma learning this term?',
        dialogue: [
          { speaker: 'A', speakerName: 'Robert', text: 'Are you still playing the drum in the school concert, Emma?' },
          { speaker: 'B', speakerName: 'Emma', text: 'I played the drum last year and I tried the guitar in summer, but this term I’m learning the violin!' },
        ],
        options: [
          { letter: 'A', label: 'Violin', emoji: '🎻' },
          { letter: 'B', label: 'Drum', emoji: '🥁' },
          { letter: 'C', label: 'Guitar', emoji: '🎸' },
        ],
        correctLetter: 'A',
        explanationVi: 'Năm ngoái chơi trống, mùa hè thử guitar, còn học kỳ này Emma đang học đàn vĩ cầm (violin).',
      },
      {
        id: 'lp4b-3',
        question: '3. What time does the space film start at the cinema?',
        dialogue: [
          { speaker: 'A', speakerName: 'Mum', text: 'Hurry up, Michael! Doesn’t the space film start at quarter past three?' },
          { speaker: 'B', speakerName: 'Michael', text: 'No, Mum, that’s the cartoon! The space film starts at quarter to four, so we have plenty of time.' },
        ],
        options: [
          { letter: 'A', label: '3:15', emoji: '🕒' },
          { letter: 'B', label: '3:45', emoji: '🕞' },
          { letter: 'C', label: '4:15', emoji: '🕓' },
        ],
        correctLetter: 'B',
        explanationVi: '3:15 là phim hoạt hình; phim vũ trụ bắt đầu lúc “quarter to four” = 3:45 (4 giờ kém 15).',
      },
      {
        id: 'lp4b-4',
        question: '4. What did Grandma buy for Holly’s birthday?',
        dialogue: [
          { speaker: 'A', speakerName: 'Uncle', text: 'Did Grandma get Holly a spotted scarf or a silver necklace?' },
          { speaker: 'B', speakerName: 'Mum', text: 'She looked at both, but then she found a lovely wooden chess set that Holly has wanted for months!' },
        ],
        options: [
          { letter: 'A', label: 'Spotted scarf', emoji: '🧣' },
          { letter: 'B', label: 'Silver necklace', emoji: '📿' },
          { letter: 'C', label: 'Wooden chess set', emoji: '♟️' },
        ],
        correctLetter: 'C',
        explanationVi: 'Bà chỉ xem khăn và vòng cổ, cuối cùng mua bộ cờ vua gỗ (wooden chess set).',
      },
      {
        id: 'lp4b-5',
        question: '5. How did Sarah hurt her leg?',
        dialogue: [
          { speaker: 'A', speakerName: 'Nurse', text: 'Did you fall off your skateboard or while playing badminton, Sarah?' },
          { speaker: 'B', speakerName: 'Sarah', text: 'Neither! I was sledging down the snowy hill when I bumped into a soft pile of snow.' },
        ],
        options: [
          { letter: 'A', label: 'Skateboarding', emoji: '🛹' },
          { letter: 'B', label: 'Sledging in snow', emoji: '🛷' },
          { letter: 'C', label: 'Playing badminton', emoji: '🏸' },
        ],
        correctLetter: 'B',
        explanationVi: 'Sarah nói “Neither!” (không phải cả hai) và kể bạn ấy bị ngã khi đang trượt xe tuyết (sledging).',
      },
    ],
  },
];

export const LISTENING_PART4: ListeningPart4Item[] = LISTENING_PART4_SETS[0].questions;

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

export const RW_PART1_SETS = [
  {
    id: 'rw1-set-1',
    shortLabelVi: 'Đề 1: Nghề nghiệp & Đồ vật',
    title: 'Reading & Writing Part 1 — Words & Definitions (Đề 1 · 10 câu)',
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
      { id: 'rw1-1', definition: 'This person travels into space inside a rocket and visits planets.', answer: 'an astronaut', explanationVi: 'Phi hành gia (astronaut) là người bay vào vũ trụ bằng tên lửa.' },
      { id: 'rw1-2', definition: 'You look inside this book when you want to check the meaning or spelling of a word.', answer: 'a dictionary', explanationVi: 'Từ điển (dictionary) dùng để tra nghĩa và chính tả của từ.' },
      { id: 'rw1-3', definition: 'Bees make this sweet sticky yellow food from flowers.', answer: 'honey', explanationVi: 'Mật ong (honey) là chất ngọt màu vàng do ong tạo ra từ hoa.' },
      { id: 'rw1-4', definition: 'Cars and people cross a river or railway by going over this.', answer: 'a bridge', explanationVi: 'Cây cầu (bridge) giúp xe cộ và người đi bộ băng qua sông hoặc đường sắt.' },
      { id: 'rw1-5', definition: 'You use this tool with two sharp metal blades to cut paper.', answer: 'scissors', explanationVi: 'Cái kéo (scissors) có 2 lưỡi kim loại sắc dùng để cắt giấy.' },
      { id: 'rw1-6', definition: 'You can visit this big building to see dinosaur bones and ancient crowns.', answer: 'a museum', explanationVi: 'Bảo tàng (museum) trưng bày xương khủng long và vương miện cổ.' },
      { id: 'rw1-7', definition: 'You wear these on your hands in winter to keep your fingers warm.', answer: 'gloves', explanationVi: 'Găng tay (gloves) đeo vào bàn tay để giữ ấm các ngón tay mùa đông.' },
      { id: 'rw1-8', definition: 'If your car engine is broken, this person can repair it for you.', answer: 'a mechanic', explanationVi: 'Thợ sửa xe (mechanic) sửa chữa động cơ ô tô khi bị hỏng.' },
      { id: 'rw1-9', definition: 'This emergency vehicle takes sick or injured people quickly to hospital.', answer: 'an ambulance', explanationVi: 'Xe cứu thương (ambulance) đưa người ốm/bị thương gấp tới bệnh viện.' },
      { id: 'rw1-10', definition: 'You shine this small battery light when you walk inside a dark cave.', answer: 'a torch', explanationVi: 'Đèn pin (torch) chạy bằng pin để soi sáng trong hang tối.' },
    ],
  },
  {
    id: 'rw1-set-2',
    shortLabelVi: 'Đề 2: Du lịch & Trường học',
    title: 'Reading & Writing Part 1 — Words & Definitions (Đề 2 · 10 câu)',
    instructionVi: 'Chọn đúng từ từ ngân hàng 15 từ vựng cho 10 định nghĩa mới về du lịch, ẩm thực và trường học.',
    wordBank: [
      'a waiter',
      'a suitcase',
      'a chemist',
      'chopsticks',
      'a desert',
      'a journalist',
      'an envelope',
      'a timetable',
      'a castle',
      'a sledge',
      'yoghurt',
      'a tent',
      'a stamp',
      'a pilot',
      'a camel',
    ],
    questions: [
      { id: 'rw1b-1', definition: 'This person brings your food and drinks to your table in a restaurant.', answer: 'a waiter', explanationVi: 'Người phục vụ bàn (waiter) mang đồ ăn và thức uống ra bàn.' },
      { id: 'rw1b-2', definition: 'You pack your clothes inside this large rectangular bag before going on holiday.', answer: 'a suitcase', explanationVi: 'Va-li (suitcase) dùng để xếp quần áo khi đi du lịch.' },
      { id: 'rw1b-3', definition: 'You go to this shop or person when you need to buy medicine.', answer: 'a chemist', explanationVi: 'Hiệu thuốc / dược sĩ (chemist) là nơi mua thuốc (tiếng Anh-Anh).' },
      { id: 'rw1b-4', definition: 'People use a pair of these thin wooden sticks to pick up noodles or rice.', answer: 'chopsticks', explanationVi: 'Đôi đũa (chopsticks) gồm hai chiếc que mảnh để gắp mì hoặc cơm.' },
      { id: 'rw1b-5', definition: 'This is a huge dry place covered with sand where very little rain falls.', answer: 'a desert', explanationVi: 'Sa mạc (desert) là vùng đất khô cằn nhiều cát và rất ít mưa.' },
      { id: 'rw1b-6', definition: 'This person writes news stories for newspapers, magazines, or websites.', answer: 'a journalist', explanationVi: 'Nhà báo (journalist) viết tin tức cho báo chí và tạp chí.' },
      { id: 'rw1b-7', definition: 'You put a letter inside this flat paper cover before you post it.', answer: 'an envelope', explanationVi: 'Phong bì (envelope) dùng để đựng thư trước khi gửi bưu điện.' },
      { id: 'rw1b-8', definition: 'This list shows the times of all your school lessons or trains each day.', answer: 'a timetable', explanationVi: 'Thời khóa biểu / lịch trình (timetable) liệt kê giờ học hoặc giờ tàu chạy.' },
      { id: 'rw1b-9', definition: 'Kings and queens used to live inside this huge strong stone building.', answer: 'a castle', explanationVi: 'Lâu đài (castle) là tòa nhà đá kiên cố xưa kia vua và hoàng hậu ở.' },
      { id: 'rw1b-10', definition: 'You sit on this wooden board to slide quickly down a snowy mountain hill.', answer: 'a sledge', explanationVi: 'Xe trượt tuyết (sledge) dùng để trượt xuống đồi tuyết.' },
    ],
  },
];

export const RW_PART1 = RW_PART1_SETS[0];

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
    { id: 'rw2-1', hana: 'Hi David! Where did your family go last weekend?', answer: 'B', explanationVi: 'Câu hỏi “Where did you go?” (đi đâu) → trả lời bằng địa điểm: went to an old stone castle (B).' },
    { id: 'rw2-2', hana: 'That sounds exciting! How did you travel there?', answer: 'E', explanationVi: 'Câu hỏi “How did you travel?” (đi bằng phương tiện gì) → trả lời “By train!” (E).' },
    { id: 'rw2-3', hana: 'Did you take any photographs of the castle?', answer: 'A', explanationVi: 'Câu hỏi Yes/No “Did you take any photographs?” → trả lời “Yes, I took lots of photos...” (A).' },
    { id: 'rw2-4', hana: 'What did you have for lunch during the trip?', answer: 'G', explanationVi: 'Câu hỏi “What did you have for lunch?” (ăn trưa món gì) → trả lời món ăn “sandwiches and biscuits” (G).' },
    { id: 'rw2-5', hana: 'Can I see your holiday photos soon?', answer: 'F', explanationVi: 'Câu đề nghị “Can I see your photos?” → đáp lại lịch sự “Of course! Shall I bring them...?” (F).' },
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
  explanationsVi: [
    'Cần tính từ mô tả bánh mì kẹp phô mai → “delicious” (ngon tuyệt).',
    'Sau “in her ___” cần danh từ vật đựng đồ ăn mang đi dạo → “rucksack” (ba lô).',
    'Đi qua con suối trên một cây cầu gỗ nhỏ (“a small wooden ___”) → “bridge”.',
    'Đứng đầu câu trước dấu phẩy để tạo tình huống bất ngờ → trạng từ “Suddenly” (Đột nhiên).',
    'Sau “a bright blue ___” cần danh từ con vật có thể bay khiến chú chó đuổi theo → “butterfly” (con bướm).',
  ],
  titleQuestion: {
    prompt: '6. Now choose the best name for the story:',
    options: [
      'A. Helen’s Fun Walk in the Countryside',
      'B. A Lost Dog in the City',
      'C. How to Build a Wooden Bridge',
    ],
    correctIndex: 0,
    explanationVi: 'Cả bài kể về buổi đi dạo vui vẻ của Helen và cún Max ở vùng quê — không bị lạc trong thành phố (B) cũng không hướng dẫn xây cầu (C).',
  },
};

export const RW_PART4_SETS = [
  {
    id: 'rw4-set-1',
    shortLabelVi: 'Đề 1: Loài thiên nga',
    title: 'Reading & Writing Part 4 — Grammar Cloze: Amazing Swans (10 câu)',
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
      { id: 'rw4-1', options: ['in', 'on', 'at'], correctIndex: 0, explanationVi: 'Cụm cố định “in the world” (trên thế giới).' },
      { id: 'rw4-2', options: ['because', 'but', 'so'], correctIndex: 1, explanationVi: 'Hai vế tương phản (đa số lông trắng NHƯNG ở Úc có thiên nga đen) → dùng “but”.' },
      { id: 'rw4-3', options: ['who', 'which', 'where'], correctIndex: 2, explanationVi: 'Chỉ nơi chốn (lakes and rivers — nơi mà chúng tìm đồ ăn) → dùng “where”.' },
      { id: 'rw4-4', options: ['which', 'who', 'where'], correctIndex: 0, explanationVi: 'Đại từ quan hệ thay cho vật “a huge nest” làm chủ ngữ → dùng “which”.' },
      { id: 'rw4-5', options: ['call', 'calling', 'called'], correctIndex: 2, explanationVi: 'Câu bị động “is called...” (được gọi là thiên nga con).' },
      { id: 'rw4-6', options: ['is', 'are', 'was'], correctIndex: 1, explanationVi: 'Chủ ngữ số nhiều “baby swans” ở thì Hiện tại đơn → dùng “are”.' },
      { id: 'rw4-7', options: ['swims', 'swam', 'swimming'], correctIndex: 0, explanationVi: 'Sự thật hiện tại với chủ ngữ số ít “she” → động từ thêm -s: “swims”.' },
      { id: 'rw4-8', options: ['during', 'until', 'between'], correctIndex: 0, explanationVi: '“during autumn” nghĩa là trong suốt mùa thu.' },
      { id: 'rw4-9', options: ['so', 'because', 'or'], correctIndex: 1, explanationVi: 'Giải thích lý do mọi người thích ngắm thiên nga → dùng “because” (bởi vì).' },
      { id: 'rw4-10', options: ['should', 'shouldn’t', 'might not'], correctIndex: 0, explanationVi: 'Đưa ra lời khuyên tích cực: chúng ta NÊN giữ sạch dòng sông → “should”.' },
    ],
  },
  {
    id: 'rw4-set-2',
    shortLabelVi: 'Đề 2: Lạc đà sa mạc',
    title: 'Reading & Writing Part 4 — Grammar Cloze: Clever Camels (10 câu)',
    instructionVi: 'Đọc đoạn văn khoa học về loài lạc đà trên sa mạc và chọn đáp án đúng (A, B hoặc C) cho 10 chỗ trống.',
    segments: [
      'Camels are amazing animals ',
      ' can live in very hot, dry deserts. Some camels have one hump on their back, ',
      ' others have two humps. Many people think a camel’s hump is full ',
      ' water, but actually it stores fat for energy! Camels have very long eyelashes ',
      ' protect their eyes when windy sandstorms blow. Their wide, flat feet stop them from sinking ',
      ' the soft desert sand. A thirsty camel ',
      ' drink more than one hundred litres of water in just ten minutes! For centuries, travellers ',
      ' used camels to carry heavy tents and food across the desert. Camels usually walk slowly, ',
      ' they can run faster than a horse if they need to! Today, visitors enjoy ',
      ' gentle camels ',
      ' desert holidays.',
    ],
    questions: [
      { id: 'rw4b-1', options: ['who', 'which', 'where'], correctIndex: 1, explanationVi: 'Đại từ quan hệ chỉ động vật “animals” → dùng “which”.' },
      { id: 'rw4b-2', options: ['and', 'because', 'until'], correctIndex: 0, explanationVi: 'Nối 2 ý bổ sung về lạc đà 1 bướu và 2 bướu → dùng “and”.' },
      { id: 'rw4b-3', options: ['with', 'of', 'at'], correctIndex: 1, explanationVi: 'Cụm tính từ cố định “full of...” (đầy ắp cái gì).' },
      { id: 'rw4b-4', options: ['to', 'for', 'by'], correctIndex: 0, explanationVi: 'Chỉ mục đích “to + V nguyên thể” (to protect = để bảo vệ).' },
      { id: 'rw4b-5', options: ['into', 'above', 'behind'], correctIndex: 0, explanationVi: 'Động từ “sink into the sand” (lún sâu vào cát).' },
      { id: 'rw4b-6', options: ['can', 'did', 'is'], correctIndex: 0, explanationVi: 'Diễn tả khả năng của lạc đà trước động từ nguyên thể “drink” → dùng “can”.' },
      { id: 'rw4b-7', options: ['has', 'have', 'having'], correctIndex: 1, explanationVi: 'Thì Hiện tại hoàn thành với “For centuries” và chủ ngữ số nhiều “travellers” → “have used”.' },
      { id: 'rw4b-8', options: ['so', 'but', 'or'], correctIndex: 1, explanationVi: 'Hai vế đối lập (thường đi chậm NHƯNG có thể chạy nhanh hơn ngựa) → “but”.' },
      { id: 'rw4b-9', options: ['ride', 'rode', 'riding'], correctIndex: 2, explanationVi: 'Sau động từ “enjoy” luôn dùng V-ing → “enjoy riding”.' },
      { id: 'rw4b-10', options: ['during', 'between', 'under'], correctIndex: 0, explanationVi: '“during desert holidays” (trong suốt kỳ nghỉ ở sa mạc).' },
    ],
  },
];

export const RW_PART4 = RW_PART4_SETS[0];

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
      explanationVi: 'Đoạn 1 câu đầu: “Last Friday evening, Michael’s school held its annual autumn concert...”',
    },
    {
      id: 'rw5-2',
      before: 'Michael’s family sat in the ',
      after: ' of the big hall.',
      acceptedAnswers: ['front row'],
      explanationVi: 'Đoạn 1: “his parents and grandmother came early to sit in the front row.”',
    },
    {
      id: 'rw5-3',
      before: 'Michael felt worried because there were ',
      after: ' people in the audience.',
      acceptedAnswers: ['two hundred', '200'],
      explanationVi: 'Đoạn 1 câu cuối: “he had never played in front of two hundred people before.”',
    },
    {
      id: 'rw5-4',
      before: 'Michael accidentally left his wooden drumsticks on the ',
      after: '.',
      acceptedAnswers: ['kitchen table'],
      explanationVi: 'Đoạn 2: “He remembered leaving them on the kitchen table beside his cereal bowl.”',
    },
    {
      id: 'rw5-5',
      before: 'Katy found a spare pair of drumsticks in the ',
      after: '.',
      acceptedAnswers: ['music room'],
      explanationVi: 'Đoạn 2: “his friend Katy smiled and ran to the music room... returned with a spare pair...”',
    },
    {
      id: 'rw5-6',
      before: 'The spare drumsticks were shiny and ',
      after: '.',
      acceptedAnswers: ['silver'],
      explanationVi: 'Đoạn 2 câu cuối: “a spare pair of shiny silver drumsticks.”',
    },
    {
      id: 'rw5-7',
      before: 'After the concert, Michael bought Katy a ',
      after: '.',
      acceptedAnswers: ['strawberry ice cream', 'delicious strawberry ice cream', 'ice cream'],
      explanationVi: 'Đoạn 3 câu cuối: “bought her a delicious strawberry ice cream at the café next door.”',
    },
  ],
};

export const RW_PART6_SETS = [
  {
    id: 'rw6-set-1',
    shortLabelVi: 'Đề 1: Nhật ký Bảo tàng',
    title: 'Reading & Writing Part 6 — Open Cloze Diary (Đề 1 · 5 câu)',
    instructionVi: 'Đọc trang nhật ký và TỰ ĐIỀN ĐÚNG 1 TỪ vào mỗi chỗ trống (không có từ gợi ý sẵn).',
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
  },
  {
    id: 'rw6-set-2',
    shortLabelVi: 'Đề 2: Bưu thiếp cắm trại',
    title: 'Reading & Writing Part 6 — Postcard from Camp (Đề 2 · 5 câu)',
    instructionVi: 'Đọc tấm bưu thiếp từ chuyến cắm trại mùa hè và TỰ ĐIỀN ĐÚNG 1 TỪ vào mỗi chỗ trống.',
    segments: [
      'Dear Grandma,\nWe are having a brilliant holiday in the mountains! Our green tent is next ',
      ' a quiet stream with clear water. Yesterday we walked across an old bridge ',
      ' saw three white swans. Have you ',
      ' slept inside a tent before? Tonight Dad is going to cook soup, and then we ',
      ' look at the stars with our telescope. There are so ',
      ' bright stars up here!\nLove, Oliver',
    ],
    questions: [
      { id: 'rw6b-1', acceptedAnswers: ['to'], hintVi: 'Cụm giới từ chỉ vị trí: next ___ (bên cạnh).' },
      { id: 'rw6b-2', acceptedAnswers: ['and'], hintVi: 'Liên từ nối hai hành động quá khứ liên tiếp (walked ... saw).' },
      { id: 'rw6b-3', acceptedAnswers: ['ever'], hintVi: 'Câu hỏi kinh nghiệm thì Hiện tại hoàn thành: Have you ___ + V3?' },
      { id: 'rw6b-4', acceptedAnswers: ['will', 'can', 'might', 'may'], hintVi: 'Trợ động từ chỉ kế hoạch/khả năng tối nay trước động từ nguyên thể “look” (will / can).' },
      { id: 'rw6b-5', acceptedAnswers: ['many'], hintVi: 'Đi với danh từ đếm được số nhiều “bright stars” sau “so ___”.' },
    ],
  },
];

export const RW_PART6 = RW_PART6_SETS[0];

export interface RwPart7Topic {
  id: string;
  shortLabelVi: string;
  title: string;
  instructionVi: string;
  pictures: {
    number: number;
    src?: string;
    svgSceneId?: string;
    alt: string;
    vocabHints: string[];
  }[];
  sceneKeywords: [string[], string[], string[]];
  modelBand3: string;
  modelBand5: string;
}

export const RW_PART7_TOPICS: RwPart7Topic[] = [
  {
    id: 'rw7-picnic',
    shortLabelVi: 'Đề 1: Dã ngoại bờ sông',
    title: 'Reading & Writing Part 7 — The Riverside Picnic',
    instructionVi:
      'Quan sát 3 bức tranh dưới đây và viết một câu chuyện ngắn bằng tiếng Anh (ít nhất 20 từ, khuyến khích 35–55 từ). Hệ thống sẽ tự động đếm từ, kiểm tra đủ ý 3 tranh và nhận xét ngay lập tức!',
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
    ],
    modelBand3:
      'Two children went for a picnic near a river with their dog. They put sandwiches and apples on a blanket. Then it started to rain and the dog chased a butterfly. Finally, they sat in a wooden house and ate cupcakes under a rainbow.',
    modelBand5:
      'One sunny morning, Helen and David went for a picnic by the river with their playful brown puppy. They spread a checkered blanket and put out delicious sandwiches and apples. Suddenly, grey clouds appeared and it began to rain while the puppy jumped to chase a blue butterfly! Quickly, they ran into a cosy wooden shelter, shared their sandwiches and cupcakes, and smiled at a bright rainbow in the sky.',
  },
  {
    id: 'rw7-cake',
    shortLabelVi: 'Đề 2: Bánh sinh nhật',
    title: 'Reading & Writing Part 7 — The Surprise Birthday Cake',
    instructionVi:
      'Nhìn 3 tranh về chiếc bánh sinh nhật bất ngờ của gia đình và viết câu chuyện 20–55 từ (dùng thì Quá khứ đơn hoặc Hiện tại tiếp diễn).',
    pictures: [
      {
        number: 1,
        svgSceneId: 'cake-1',
        alt: 'Tranh 1: Mẹ và hai bạn nhỏ cùng trộn bột, trứng và sô-cô-la làm bánh sinh nhật trong bếp.',
        vocabHints: ['kitchen', 'baked', 'chocolate cake', 'flour', 'bowl', 'table'],
      },
      {
        number: 2,
        svgSceneId: 'cake-2',
        alt: 'Tranh 2: Khi mọi người ra mở cửa đón khách, chú mèo cam tinh nghịch nhảy lên bàn và nếm phần kem bánh!',
        vocabHints: ['doorbell', 'cat', 'jumped', 'ate', 'cream', 'surprised'],
      },
      {
        number: 3,
        svgSceneId: 'cake-3',
        alt: 'Tranh 3: Cả nhà cùng cười vui, thổi nến với những chiếc bánh cupcake dâu tây và bóng bay rực rỡ.',
        vocabHints: ['laughed', 'cupcakes', 'candles', 'balloons', 'birthday', 'happy'],
      },
    ],
    sceneKeywords: [
      ['kitchen', 'bake', 'baked', 'baking', 'make', 'made', 'cake', 'chocolate', 'flour', 'bowl', 'table', 'mum', 'mother'],
      ['cat', 'jump', 'jumped', 'jumping', 'eat', 'ate', 'eating', 'cream', 'door', 'doorbell', 'surprised', 'shocked', 'oh'],
      ['laugh', 'laughed', 'cupcake', 'cupcakes', 'candle', 'candles', 'balloon', 'balloons', 'party', 'birthday', 'happy', 'smile', 'smiled'],
    ],
    modelBand3:
      'Mum and two children made a big chocolate cake in the kitchen. Then the doorbell rang, and their orange cat jumped on the table and ate some cake! Everyone was surprised, but later they laughed and ate birthday cupcakes with candles.',
    modelBand5:
      'On Saturday afternoon, Betty and her brother helped Mum bake a delicious chocolate birthday cake in the kitchen. While they went to open the front door for Grandma, their cheeky orange cat jumped onto the table and licked the sweet cream! At first everyone looked surprised, but then they laughed together and celebrated the birthday with pretty strawberry cupcakes and colourful balloons.',
  },
  {
    id: 'rw7-snow',
    shortLabelVi: 'Đề 3: Giải cứu ngày tuyết',
    title: 'Reading & Writing Part 7 — A Snowy Mountain Rescue',
    instructionVi:
      'Quan sát 3 tranh chuyến trượt tuyết trên núi và viết câu chuyện hoàn chỉnh bằng tiếng Anh (ít nhất 20 từ).',
    pictures: [
      {
        number: 1,
        svgSceneId: 'snow-1',
        alt: 'Tranh 1: Hai bạn nhỏ mặc áo khoác ấm, quàng khăn đỏ vui vẻ trượt xe gỗ xuống đồi tuyết trắng.',
        vocabHints: ['winter', 'snowy hill', 'sledge', 'scarves', 'mountain', 'trees'],
      },
      {
        number: 2,
        svgSceneId: 'snow-2',
        alt: 'Tranh 2: Dưới gốc cây thông, hai bạn nhìn thấy một chú cún con đang run rẩy bị kẹt trong đống tuyết sâu.',
        vocabHints: ['suddenly', 'heard', 'puppy', 'cold', 'deep snow', 'pine tree'],
      },
      {
        number: 3,
        svgSceneId: 'snow-3',
        alt: 'Tranh 3: Hai bạn quấn khăn ấm cho chú cún rồi đưa vào ngôi nhà gỗ ấm cúng uống ca cao nóng.',
        vocabHints: ['warm scarf', 'carried', 'wooden house', 'hot chocolate', 'safe', 'happy'],
      },
    ],
    sceneKeywords: [
      ['winter', 'snow', 'snowy', 'hill', 'mountain', 'sledge', 'sledging', 'ski', 'coat', 'scarf', 'scarves', 'playing'],
      ['puppy', 'dog', 'cold', 'stuck', 'deep', 'tree', 'found', 'saw', 'heard', 'suddenly', 'helped', 'rescue'],
      ['warm', 'scarf', 'carry', 'carried', 'house', 'chalet', 'cabin', 'hot', 'chocolate', 'safe', 'happy', 'fire', 'smile', 'smiled'],
    ],
    modelBand3:
      'In winter, two friends were sledging down a snowy hill. Suddenly, they saw a small puppy stuck in the deep snow under a tree. They wrapped it in a warm scarf and took it into a wooden house to get warm.',
    modelBand5:
      'One cold winter morning, George and Katy were sledging happily down a snowy mountain hill. Suddenly, they heard a quiet sound near a tall pine tree and discovered a tiny puppy shivering in the deep snow! Quickly, Katy wrapped the cold puppy in her red scarf and carried it back to their cosy wooden house, where it felt warm and safe beside a cup of hot chocolate.',
  },
];

export const RW_PART7 = RW_PART7_TOPICS[0];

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
  hanaCardTitle: 'Your Science Club (Bạn trả lời giám khảo)',
  hanaFacts: [
    {
      label: 'Name of club',
      value: 'Star Explorers',
      examinerQuestion: 'What is the name of your science club?',
      sampleAnswer: 'It is called Star Explorers.',
    },
    {
      label: 'Day',
      value: 'Wednesday',
      examinerQuestion: 'Which day does your science club meet?',
      sampleAnswer: 'It meets on Wednesday.',
    },
    {
      label: 'Time',
      value: '4:30 p.m.',
      examinerQuestion: 'What time does the club start?',
      sampleAnswer: 'It starts at half past four in the afternoon.',
    },
    {
      label: 'Teacher’s name',
      value: 'Mrs. Silver',
      examinerQuestion: 'Who is the science club teacher?',
      sampleAnswer: 'Her name is Mrs. Silver.',
    },
    {
      label: 'What children make',
      value: 'Paper rockets',
      examinerQuestion: 'What do the children make at the club?',
      sampleAnswer: 'They make paper rockets!',
    },
  ],
  examinerCardTitle: 'David’s Art Club (Bạn đặt 5 câu hỏi cho giám khảo)',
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

export interface SpeakingPart3Story {
  id: string;
  shortLabelVi: string;
  title: string;
  examinerStarter: string;
  panels: {
    number: number;
    title: string;
    emoji: string;
    keywords: string[];
    modelSentence: string;
  }[];
}

export const SPEAKING_PART3_STORIES: SpeakingPart3Story[] = [
  {
    id: 'sp3-rucksack',
    shortLabelVi: 'Truyện 1: Ba lô bị quên',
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
  },
  {
    id: 'sp3-beach-dog',
    shortLabelVi: 'Truyện 2: Chú cún bãi biển',
    title: 'Speaking Part 3 — Tell the 5-Picture Story: “The Clever Dog at the Beach”',
    examinerStarter:
      'Picture 1: It is a sunny afternoon at the beach. Dad is relaxing under a striped umbrella with his blue sun hat, while Holly and her little brown dog are building a big sandcastle.',
    panels: [
      {
        number: 1,
        title: 'Sunny Beach Day',
        emoji: '🏖️🐶',
        keywords: ['beach', 'umbrella', 'blue hat', 'sandcastle'],
        modelSentence: 'Dad is sitting under a striped umbrella wearing a blue hat while Holly builds a sandcastle with her dog.',
      },
      {
        number: 2,
        title: 'A Windy Gust!',
        emoji: '💨👒',
        keywords: ['fell asleep', 'windy', 'blew away', 'blue hat'],
        modelSentence: 'Soon Dad fell asleep, and a strong wind suddenly blew his blue hat off his head!',
      },
      {
        number: 3,
        title: 'Near the Waves',
        emoji: '🌊❗',
        keywords: ['flying', 'sea waves', 'wet', 'noticed'],
        modelSentence: 'The hat flew quickly across the sand towards the sea waves, and only the little dog noticed it.',
      },
      {
        number: 4,
        title: 'The Clever Rescue',
        emoji: '🐕✨',
        keywords: ['ran fast', 'jumped', 'caught', 'mouth'],
        modelSentence: 'The clever brown dog ran very fast and caught the blue hat in its mouth just before a wave arrived!',
      },
      {
        number: 5,
        title: 'A Tasty Reward',
        emoji: '🦴😊',
        keywords: ['woke up', 'brought back', 'biscuit', 'proud'],
        modelSentence: 'Dad woke up, smiled brightly, and gave the clever dog a delicious biscuit to say thank you!',
      },
    ],
  },
];

export const SPEAKING_PART3 = SPEAKING_PART3_STORIES[0];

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
