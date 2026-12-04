import type { DialogueLine, ListeningPart2Item, ListeningPart4Item } from '../types/flyers';

export interface MockDefinitionQuestion {
  id: string;
  definition: string;
  answer: string;
  explanationVi: string;
}

export interface MockClozeQuestion {
  id: string;
  options: [string, string, string];
  correctIndex: number;
  explanationVi: string;
}

export interface MockTestPaper {
  id: string;
  code: string;
  titleVi: string;
  subtitleVi: string;
  listeningNote: {
    title: string;
    instructionVi: string;
    exampleLabel: string;
    exampleValue: string;
    dialogue: DialogueLine[];
    items: ListeningPart2Item[];
  };
  listeningMcq: ListeningPart4Item[];
  rwDefinitions: {
    wordBank: string[];
    questions: MockDefinitionQuestion[];
  };
  rwCloze: {
    title: string;
    segments: string[];
    questions: MockClozeQuestion[];
  };
  speakingChecklist: string[];
}

export const MOCK_TEST_PAPERS: MockTestPaper[] = [
  {
    id: 'mock-paper-1',
    code: 'Đề số 1',
    titleVi: 'Đề Thi Thử 1 — Khám Phá & Vũ Trụ',
    subtitleVi: 'Bộ câu hỏi độc lập chuẩn A2 Flyers (không trùng với phần Luyện thi)',
    listeningNote: {
      title: 'Phần A — School Space & Art Competition (5 câu)',
      instructionVi: 'Nghe cô giáo thông báo về cuộc thi Vũ trụ ở trường và điền 1 từ hoặc số còn thiếu (chú ý tên riêng được đánh vần).',
      exampleLabel: 'Place (Ví dụ mẫu)',
      exampleValue: 'School Hall',
      dialogue: [
        { speaker: 'A', speakerName: 'Teacher', text: 'Listen carefully, everyone! Next week we are having our Space and Art Competition in the School Hall.' },
        { speaker: 'B', speakerName: 'Student', text: 'Great! Which day is the competition, Miss Green?' },
        { speaker: 'A', speakerName: 'Teacher', text: 'It is on Friday, right after morning assembly.' },
        { speaker: 'B', speakerName: 'Student', text: 'Who is the special judge this year?' },
        { speaker: 'A', speakerName: 'Teacher', text: 'A famous scientist called Mister Silver. Let me spell Silver for you: S - I - L - V - E - R.' },
        { speaker: 'B', speakerName: 'Student', text: 'S-I-L-V-E-R. And what time does the competition start?' },
        { speaker: 'A', speakerName: 'Teacher', text: 'Please arrive at nine o’clock, because the competition starts at nine fifteen.' },
        { speaker: 'B', speakerName: 'Student', text: 'Ooh, what is the first prize for the winner?' },
        { speaker: 'A', speakerName: 'Teacher', text: 'The winner will get a shiny new telescope to look at the moon and stars!' },
        { speaker: 'B', speakerName: 'Student', text: 'Awesome! What do we need to bring from home?' },
        { speaker: 'A', speakerName: 'Teacher', text: 'We already have paper and paint, so please bring your own scissors.' },
      ],
      items: [
        {
          id: 'm1-ln1',
          label: 'Day of competition',
          acceptedAnswers: ['friday'],
          hintVi: 'Cô giáo nói cuộc thi diễn ra vào thứ Sáu (Friday).',
        },
        {
          id: 'm1-ln2',
          label: 'Judge’s surname',
          prefix: 'Mr.',
          acceptedAnswers: ['silver'],
          hintVi: 'Cô giáo đánh vần rõ từng chữ cái: S - I - L - V - E - R.',
        },
        {
          id: 'm1-ln3',
          label: 'Starts at',
          acceptedAnswers: ['9:15', '9.15', 'nine fifteen', 'quarter past nine', 'a quarter past nine'],
          hintVi: '9 giờ có mặt, nhưng cuộc thi bắt đầu lúc 9:15 (nine fifteen).',
        },
        {
          id: 'm1-ln4',
          label: 'First prize',
          prefix: 'a new',
          acceptedAnswers: ['telescope'],
          hintVi: 'Giải nhất là một chiếc kính thiên văn mới (telescope).',
        },
        {
          id: 'm1-ln5',
          label: 'Must bring from home',
          acceptedAnswers: ['scissors', 'a pair of scissors'],
          hintVi: 'Trường đã có giấy và màu, học sinh cần tự mang kéo (scissors).',
        },
      ],
    },
    listeningMcq: [
      {
        id: 'm1-lm1',
        question: '1. Where did Robert find his lost watch?',
        dialogue: [
          { speaker: 'A', speakerName: 'Mum', text: 'Did you find your watch under the sofa, Robert?' },
          { speaker: 'B', speakerName: 'Robert', text: 'I looked under the sofa and inside my rucksack, Mum, but it was actually inside my jacket pocket!' },
        ],
        options: [
          { letter: 'A', label: 'Under the sofa', emoji: '🛋️' },
          { letter: 'B', label: 'In his jacket pocket', emoji: '🧥' },
          { letter: 'C', label: 'Inside his rucksack', emoji: '🎒' },
        ],
        correctLetter: 'B',
        explanationVi: 'Robert tìm dưới ghế sofa và trong ba lô nhưng không thấy — hóa ra chiếc đồng hồ nằm trong túi áo khoác (jacket pocket).',
      },
      {
        id: 'm1-lm2',
        question: '2. Which musical instrument is Katy going to play at the concert?',
        dialogue: [
          { speaker: 'A', speakerName: 'David', text: 'Are you playing the piano in the school concert, Katy?' },
          { speaker: 'B', speakerName: 'Katy', text: 'I played the piano last year! This year I’m playing the violin because our band needs one.' },
        ],
        options: [
          { letter: 'A', label: 'The violin', emoji: '🎻' },
          { letter: 'B', label: 'The piano', emoji: '🎹' },
          { letter: 'C', label: 'The drum', emoji: '🥁' },
        ],
        correctLetter: 'A',
        explanationVi: 'Năm ngoái Katy chơi piano, còn năm nay bạn ấy sẽ chơi đàn vi-ô-lông (violin).',
      },
      {
        id: 'm1-lm3',
        question: '3. Which animal did Emma take a photo of first at the zoo?',
        dialogue: [
          { speaker: 'A', speakerName: 'Grandpa', text: 'Tell me about your zoo trip, Emma! Did you photograph the camels?' },
          { speaker: 'B', speakerName: 'Emma', text: 'The camels were sleeping, so first I took a picture of a huge white swan, and later we saw the penguins.' },
        ],
        options: [
          { letter: 'A', label: 'Camels', emoji: '🐪' },
          { letter: 'B', label: 'Penguins', emoji: '🐧' },
          { letter: 'C', label: 'A white swan', emoji: '🦢' },
        ],
        correctLetter: 'C',
        explanationVi: 'Lạc đà đang ngủ nên đầu tiên Emma chụp ảnh một chú thiên nga trắng (white swan), sau đó mới xem chim cánh cụt.',
      },
      {
        id: 'm1-lm4',
        question: '4. What is Dad going to cook for dinner tonight?',
        dialogue: [
          { speaker: 'A', speakerName: 'Holly', text: 'Are we having pizza or burgers for dinner tonight, Dad?' },
          { speaker: 'B', speakerName: 'Dad', text: 'We had pizza yesterday! Tonight I’m making warm vegetable soup with fresh bread.' },
        ],
        options: [
          { letter: 'A', label: 'Pizza', emoji: '🍕' },
          { letter: 'B', label: 'Vegetable soup', emoji: '🍲' },
          { letter: 'C', label: 'Burgers', emoji: '🍔' },
        ],
        correctLetter: 'B',
        explanationVi: 'Hôm qua cả nhà đã ăn pizza rồi, tối nay bố nấu súp rau củ (vegetable soup) với bánh mì tươi.',
      },
      {
        id: 'm1-lm5',
        question: '5. When will Harry visit his grandparents?',
        dialogue: [
          { speaker: 'A', speakerName: 'Helen', text: 'Are you visiting your grandparents this Saturday, Harry?' },
          { speaker: 'B', speakerName: 'Harry', text: 'I have a football match on Saturday, so we’re going to drive there on Sunday morning instead.' },
        ],
        options: [
          { letter: 'A', label: 'Friday evening', emoji: '🌆' },
          { letter: 'B', label: 'Saturday', emoji: '⚽' },
          { letter: 'C', label: 'Sunday morning', emoji: '☀️' },
        ],
        correctLetter: 'C',
        explanationVi: 'Thứ Bảy Harry có trận bóng đá nên gia đình sẽ đi thăm ông bà vào sáng Chủ Nhật (Sunday morning).',
      },
    ],
    rwDefinitions: {
      wordBank: [
        'a pyramid',
        'a journalist',
        'a suitcase',
        'soap',
        'an octopus',
        'a chemist',
        'a calendar',
        'a cushion',
        'a waiter',
        'fog',
      ],
      questions: [
        {
          id: 'm1-rw1-1',
          definition: 'This sea animal has a soft body and eight long arms.',
          answer: 'an octopus',
          explanationVi: 'Loài vật biển có 8 xúc tu dài là bạch tuộc (an octopus).',
        },
        {
          id: 'm1-rw1-2',
          definition: 'This person writes news stories for a newspaper or magazine.',
          answer: 'a journalist',
          explanationVi: 'Người viết tin tức cho báo hoặc tạp chí là nhà báo (a journalist).',
        },
        {
          id: 'm1-rw1-3',
          definition: 'You pack your clothes inside this large bag when you go on holiday.',
          answer: 'a suitcase',
          explanationVi: 'Chiếc túi/va-li lớn để xếp quần áo khi đi du lịch là "a suitcase".',
        },
        {
          id: 'm1-rw1-4',
          definition: 'You look at this on your wall to see the days and months of the year.',
          answer: 'a calendar',
          explanationVi: 'Vật treo tường để xem ngày và tháng trong năm là tờ lịch (a calendar).',
        },
        {
          id: 'm1-rw1-5',
          definition: 'You use this with water to wash your hands so they are clean.',
          answer: 'soap',
          explanationVi: 'Thứ dùng với nước để rửa tay sạch là xà phòng (soap).',
        },
      ],
    },
    rwCloze: {
      title: 'Amazing Dolphins (10 câu)',
      segments: [
        'Dolphins are clever sea animals that live ',
        ' warm oceans around the world. Many people think dolphins are fish, ',
        ' they are actually mammals! Dolphins need to come up to the top of the water ',
        ' they can breathe air. They usually swim in friendly groups ',
        ' are called pods. A baby dolphin ',
        ' born underwater and stays very close to its mother. Dolphins communicate ',
        ' making whistling and clicking sounds. Sometimes they jump high out of the waves ',
        ' boats sail past them. Scientists ',
        ' studied dolphins for many years because they are so smart. We ',
        ' never throw plastic into the sea ',
        ' it can hurt these wonderful animals.',
      ],
      questions: [
        { id: 'm1-rw4-1', options: ['in', 'on', 'at'], correctIndex: 0, explanationVi: 'Sống trong đại dương dùng giới từ "in" (in warm oceans).' },
        { id: 'm1-rw4-2', options: ['and', 'but', 'so'], correctIndex: 1, explanationVi: 'Hai vế đối lập (nhiều người nghĩ là cá, NHƯNG thực ra là động vật có vú) dùng "but".' },
        { id: 'm1-rw4-3', options: ['so', 'until', 'before'], correctIndex: 0, explanationVi: 'Chỉ kết quả/mục đích ("để chúng có thể hít thở không khí") dùng "so".' },
        { id: 'm1-rw4-4', options: ['who', 'which', 'where'], correctIndex: 1, explanationVi: 'Đại từ quan hệ thay cho danh từ chỉ vật/nhóm động vật (groups) dùng "which".' },
        { id: 'm1-rw4-5', options: ['is', 'are', 'be'], correctIndex: 0, explanationVi: 'Chủ ngữ số ít "A baby dolphin" đi với "is" (câu bị động: is born).' },
        { id: 'm1-rw4-6', options: ['by', 'from', 'to'], correctIndex: 0, explanationVi: 'Cấu trúc chỉ phương tiện/cách thức: "by + V-ing" (bằng cách tạo ra âm thanh).' },
        { id: 'm1-rw4-7', options: ['during', 'when', 'between'], correctIndex: 1, explanationVi: 'Liên từ nối với mệnh đề thời gian ("khi những chiếc thuyền đi qua") dùng "when".' },
        { id: 'm1-rw4-8', options: ['has', 'have', 'having'], correctIndex: 1, explanationVi: 'Chủ ngữ số nhiều "Scientists" + Hiện tại hoàn thành ("for many years") dùng "have".' },
        { id: 'm1-rw4-9', options: ['should', 'might', 'may'], correctIndex: 0, explanationVi: 'Đưa ra lời khuyên mạnh mẽ ("chúng ta không bao giờ nên xả nhựa") dùng "should".' },
        { id: 'm1-rw4-10', options: ['or', 'because', 'than'], correctIndex: 1, explanationVi: 'Giải thích lý do ("bởi vì nó có thể làm hại...") dùng "because".' },
      ],
    },
    speakingChecklist: [
      'Part 1: Mô tả trôi chảy ít nhất 4–6 điểm khác nhau giữa 2 tranh bằng mẫu "In my picture...".',
      'Part 2: Trả lời đủ 5 thông tin trên thẻ và tự đặt được 5 câu hỏi đầy đủ trợ động từ.',
      'Part 3: Kể mạch lạc câu chuyện 5 tranh có dùng từ nối (First, Next, Suddenly, Finally).',
      'Part 4: Trả lời câu hỏi cá nhân dài từ 2–3 câu hoàn chỉnh, phát âm rõ âm cuối.',
    ],
  },
  {
    id: 'mock-paper-2',
    code: 'Đề số 2',
    titleVi: 'Đề Thi Thử 2 — Đảo Xanh & Hội Chợ Trường',
    subtitleVi: 'Bộ câu hỏi độc lập chuẩn A2 Flyers (chủ đề mới hoàn toàn)',
    listeningNote: {
      title: 'Phần A — Summer School Fair (5 câu)',
      instructionVi: 'Nghe thầy hiệu trưởng thông báo về Hội chợ Mùa Hè và điền 1 từ hoặc số vào chỗ trống (chú ý phần đánh vần).',
      exampleLabel: 'Month (Ví dụ mẫu)',
      exampleValue: 'June',
      dialogue: [
        { speaker: 'A', speakerName: 'Headteacher', text: 'Good afternoon, students! Our Summer School Fair is happening this June on the sports field.' },
        { speaker: 'B', speakerName: 'Emma', text: 'Exciting! Which day of the week is the fair?' },
        { speaker: 'A', speakerName: 'Headteacher', text: 'It will be on Saturday, so your whole family can come together.' },
        { speaker: 'B', speakerName: 'Emma', text: 'What is the name of the big games tent?' },
        { speaker: 'A', speakerName: 'Headteacher', text: 'It’s called the Castle Tent! Let me spell Castle for you: C - A - S - T - L - E.' },
        { speaker: 'B', speakerName: 'Emma', text: 'Got it, C-A-S-T-L-E! What time do the gates open?' },
        { speaker: 'A', speakerName: 'Headteacher', text: 'Teachers arrive at nine, and the fair opens to families at ten thirty.' },
        { speaker: 'B', speakerName: 'Emma', text: 'How much is a ticket to enter the fair?' },
        { speaker: 'A', speakerName: 'Headteacher', text: 'It is very cheap — only four pounds per person, and children under five are free!' },
        { speaker: 'B', speakerName: 'Emma', text: 'What is the best prize in the lucky draw game?' },
        { speaker: 'A', speakerName: 'Headteacher', text: 'The top prize this year is a brand new green bicycle!' },
      ],
      items: [
        {
          id: 'm2-ln1',
          label: 'Day of the fair',
          acceptedAnswers: ['saturday'],
          hintVi: 'Hội chợ tổ chức vào thứ Bảy (Saturday).',
        },
        {
          id: 'm2-ln2',
          label: 'Name of games tent',
          suffix: 'Tent',
          acceptedAnswers: ['castle'],
          hintVi: 'Thầy hiệu trưởng đánh vần: C - A - S - T - L - E.',
        },
        {
          id: 'm2-ln3',
          label: 'Opens to families at',
          acceptedAnswers: ['10:30', '10.30', 'ten thirty', 'half past ten'],
          hintVi: 'Giáo viên đến lúc 9h, nhưng hội chợ mở cửa đón gia đình lúc 10:30 (ten thirty).',
        },
        {
          id: 'm2-ln4',
          label: 'Ticket price',
          prefix: '£',
          acceptedAnswers: ['4', 'four'],
          hintVi: 'Giá vé vào cửa là 4 bảng Anh (four pounds).',
        },
        {
          id: 'm2-ln5',
          label: 'Top prize in lucky draw',
          prefix: 'a green',
          acceptedAnswers: ['bicycle', 'bike'],
          hintVi: 'Giải thưởng lớn nhất là một chiếc xe đạp màu xanh lá (bicycle).',
        },
      ],
    },
    listeningMcq: [
      {
        id: 'm2-lm1',
        question: '1. Which costume is Betty going to wear to the school party?',
        dialogue: [
          { speaker: 'A', speakerName: 'George', text: 'Are you dressing up as a queen or a pirate for the party, Betty?' },
          { speaker: 'B', speakerName: 'Betty', text: 'I wore a pirate hat last year! This time I made a silver astronaut costume with a helmet.' },
        ],
        options: [
          { letter: 'A', label: 'A queen', emoji: '👑' },
          { letter: 'B', label: 'A pirate', emoji: '🏴‍☠️' },
          { letter: 'C', label: 'An astronaut', emoji: '👩‍🚀' },
        ],
        correctLetter: 'C',
        explanationVi: 'Năm ngoái Betty đội mũ cướp biển, năm nay bạn ấy tự làm bộ đồ phi hành gia màu bạc (astronaut).',
      },
      {
        id: 'm2-lm2',
        question: '2. How will David’s family travel to the sunny island?',
        dialogue: [
          { speaker: 'A', speakerName: 'Aunt Sue', text: 'Are you flying to the island by plane, David?' },
          { speaker: 'B', speakerName: 'David', text: 'The island doesn’t have an airport! We are taking a big blue boat from the harbour.' },
        ],
        options: [
          { letter: 'A', label: 'By boat', emoji: '⛴️' },
          { letter: 'B', label: 'By plane', emoji: '✈️' },
          { letter: 'C', label: 'By helicopter', emoji: '🚁' },
        ],
        correctLetter: 'A',
        explanationVi: 'Hòn đảo không có sân bay nên gia đình David đi bằng tàu thủy lớn màu xanh (boat).',
      },
      {
        id: 'm2-lm3',
        question: '3. What happened to William’s umbrella on the way home?',
        dialogue: [
          { speaker: 'A', speakerName: 'Dad', text: 'Why are you so wet, William? Did you forget your umbrella at school?' },
          { speaker: 'B', speakerName: 'William', text: 'No, I had it! But the wind was so strong near the bridge that it broke my umbrella!' },
        ],
        options: [
          { letter: 'A', label: 'Left it at school', emoji: '🏫' },
          { letter: 'B', label: 'The wind broke it', emoji: '💨' },
          { letter: 'C', label: 'Gave it to a friend', emoji: '🤝' },
        ],
        correctLetter: 'B',
        explanationVi: 'William có mang ô nhưng gió quá mạnh gần cây cầu đã làm gãy ô (the wind broke it).',
      },
      {
        id: 'm2-lm4',
        question: '4. What was Helen’s geography project about?',
        dialogue: [
          { speaker: 'A', speakerName: 'Michael', text: 'Did you write your geography project about dry deserts, Helen?' },
          { speaker: 'B', speakerName: 'Helen', text: 'Deserts were taken by Katy, and Richard chose mountains, so I wrote mine about rainforests!' },
        ],
        options: [
          { letter: 'A', label: 'Deserts', emoji: '🏜️' },
          { letter: 'B', label: 'Mountains', emoji: '⛰️' },
          { letter: 'C', label: 'Rainforests', emoji: '🌴' },
        ],
        correctLetter: 'C',
        explanationVi: 'Katy chọn sa mạc, Richard chọn núi, nên Helen làm bài về rừng mưa nhiệt đới (rainforests).',
      },
      {
        id: 'm2-lm5',
        question: '5. Where are the friends going to meet before the film?',
        dialogue: [
          { speaker: 'A', speakerName: 'Katy', text: 'Shall we meet outside the cinema entrance at four o’clock?' },
          { speaker: 'B', speakerName: 'Harry', text: 'It might rain! Let’s meet inside the bookshop next door instead.' },
        ],
        options: [
          { letter: 'A', label: 'Outside the cinema', emoji: '🎬' },
          { letter: 'B', label: 'Inside the bookshop', emoji: '📚' },
          { letter: 'C', label: 'At the bus stop', emoji: '🚌' },
        ],
        correctLetter: 'B',
        explanationVi: 'Sợ trời mưa nên hai bạn thống nhất gặp nhau bên trong hiệu sách kế bên (inside the bookshop).',
      },
    ],
    rwDefinitions: {
      wordBank: [
        'an airport',
        'a dentist',
        'butter',
        'a cave',
        'an envelope',
        'a violin',
        'a desert',
        'a firefighter',
        'gold',
        'a storm',
      ],
      questions: [
        {
          id: 'm2-rw1-1',
          definition: 'Planes arrive at and leave from this very busy place.',
          answer: 'an airport',
          explanationVi: 'Nơi máy bay hạ cánh và cất cánh là sân bay (an airport).',
        },
        {
          id: 'm2-rw1-2',
          definition: 'You put a letter or birthday card inside this paper cover before posting it.',
          answer: 'an envelope',
          explanationVi: 'Chiếc phong bì giấy để bỏ thư/thiệp vào trước khi gửi là "an envelope".',
        },
        {
          id: 'm2-rw1-3',
          definition: 'If you have a bad toothache, you go to see this person.',
          answer: 'a dentist',
          explanationVi: 'Người bạn đến gặp khi bị đau răng là nha sĩ (a dentist).',
        },
        {
          id: 'm2-rw1-4',
          definition: 'This is a huge hot place with lots of sand and very little rain.',
          answer: 'a desert',
          explanationVi: 'Nơi rất nóng, nhiều cát và cực ít mưa là sa mạc (a desert).',
        },
        {
          id: 'm2-rw1-5',
          definition: 'This brave person wears a helmet and stops fires in buildings.',
          answer: 'a firefighter',
          explanationVi: 'Người dũng cảm đội mũ bảo hộ và dập lửa là lính cứu hỏa (a firefighter).',
        },
      ],
    },
    rwCloze: {
      title: 'Busy Honeybees (10 câu)',
      segments: [
        'Honeybees are small striped insects that are very important ',
        ' our planet. Every spring and summer, bees fly from flower ',
        ' flower to collect sweet nectar. They carry this nectar back to their home, ',
        ' is called a hive. Inside the hive, thousands of bees work together ',
        ' make delicious golden honey. Did you know that bees can tell ',
        ' other where the best flowers are? They do a special little dance ',
        ' they return to the hive! A honeybee ',
        ' two pairs of wings and can fly quite fast. Without bees, many fruit trees ',
        ' not grow apples or strawberries. That is why we ',
        ' plant colourful flowers in our gardens ',
        ' help save the bees!',
      ],
      questions: [
        { id: 'm2-rw4-1', options: ['for', 'at', 'on'], correctIndex: 0, explanationVi: 'Cấu trúc "important for + sth" (quan trọng đối với hành tinh của chúng ta).' },
        { id: 'm2-rw4-2', options: ['in', 'to', 'by'], correctIndex: 1, explanationVi: 'Cụm từ cố định "from ... to ..." (từ bông hoa này sang bông hoa khác).' },
        { id: 'm2-rw4-3', options: ['who', 'where', 'which'], correctIndex: 2, explanationVi: 'Đại từ quan hệ thay cho danh từ "their home" làm chủ ngữ của "is called" dùng "which".' },
        { id: 'm2-rw4-4', options: ['to', 'for', 'of'], correctIndex: 0, explanationVi: 'Chỉ mục đích "to + V nguyên thể" (làm việc cùng nhau ĐỂ tạo ra mật ong).' },
        { id: 'm2-rw4-5', options: ['every', 'each', 'all'], correctIndex: 1, explanationVi: 'Cụm từ "each other" nghĩa là "lẫn nhau / nói cho nhau biết".' },
        { id: 'm2-rw4-6', options: ['when', 'until', 'during'], correctIndex: 0, explanationVi: 'Mệnh đề thời gian ("khi chúng quay về tổ") dùng "when".' },
        { id: 'm2-rw4-7', options: ['have', 'has', 'having'], correctIndex: 1, explanationVi: 'Chủ ngữ số ít "A honeybee" ở Hiện tại đơn dùng "has".' },
        { id: 'm2-rw4-8', options: ['could', 'are', 'were'], correctIndex: 0, explanationVi: 'Câu giả định kết quả ("nếu không có ong, nhiều cây ăn quả sẽ không thể ra quả") dùng "could not + V".' },
        { id: 'm2-rw4-9', options: ['should', 'have', 'mustn’t'], correctIndex: 0, explanationVi: 'Lời khuyên nên làm ("chúng ta nên trồng hoa") dùng "should + V nguyên thể".' },
        { id: 'm2-rw4-10', options: ['to', 'so', 'but'], correctIndex: 0, explanationVi: 'Chỉ mục đích "to + V nguyên thể" (để giúp bảo vệ loài ong).' },
      ],
    },
    speakingChecklist: [
      'Part 1: Chỉ ra và nói rõ ít nhất 4–6 điểm khác nhau giữa 2 tranh không ngập ngừng.',
      'Part 2: Trả lời đủ thông tin trên thẻ và tự đặt 5 câu hỏi đầy đủ cho giám khảo.',
      'Part 3: Kể trọn câu chuyện 5 tranh ở thì Quá khứ đơn / Tiếp diễn tự nhiên.',
      'Part 4: Trả lời câu hỏi cá nhân rõ ràng, có lý do ("because...") và tự tin giao tiếp.',
    ],
  },
  {
    id: 'mock-paper-3',
    code: 'Đề số 3',
    titleVi: 'Đề Thi Thử 3 — Bãi Biển & Đại Dương',
    subtitleVi: 'Bộ câu hỏi độc lập chuẩn A2 Flyers (chủ đề mùa hè, biển xanh & bảo vệ thiên nhiên)',
    listeningNote: {
      title: 'Phần A — School Beach Clean-up & Picnic (5 câu)',
      instructionVi: 'Nghe cô giáo phổ biến chuyến dọn rác bãi biển & dã ngoại của trường và điền 1 từ hoặc số vào chỗ trống.',
      exampleLabel: 'Place (Ví dụ mẫu)',
      exampleValue: 'Blue Bay',
      dialogue: [
        { speaker: 'A', speakerName: 'Teacher', text: 'Good morning, class! This weekend our Eco Club is going to Blue Bay for our Beach Clean-up and Picnic.' },
        { speaker: 'B', speakerName: 'Student', text: 'That sounds great, Miss Holly! Are we going on Sunday?' },
        { speaker: 'A', speakerName: 'Teacher', text: 'Not Sunday, because the weather might be rainy. We are going on Saturday instead.' },
        { speaker: 'B', speakerName: 'Student', text: 'Who is the team leader helping us at the beach?' },
        { speaker: 'A', speakerName: 'Teacher', text: 'A marine helper named Mister Wilson. Let me spell his surname: W - I - L - S - O - N.' },
        { speaker: 'B', speakerName: 'Student', text: 'W-I-L-S-O-N. What time should we meet at the school gate?' },
        { speaker: 'A', speakerName: 'Teacher', text: 'Our bus leaves at nine o’clock sharp, so please meet at the gate at eight forty-five.' },
        { speaker: 'B', speakerName: 'Student', text: 'Will there be drinks for lunch after we finish?' },
        { speaker: 'A', speakerName: 'Teacher', text: 'Yes! There won’t be any fizzy cola, but everyone will get a cold bottle of fresh lemonade.' },
        { speaker: 'B', speakerName: 'Student', text: 'Lovely! Is there anything special we must wear to stay safe?' },
        { speaker: 'A', speakerName: 'Teacher', text: 'Please remember to wear strong gloves on your hands when you pick up plastic bottles.' },
      ],
      items: [
        {
          id: 'm3-ln1',
          label: 'Day of the trip',
          acceptedAnswers: ['saturday'],
          hintVi: 'Chủ nhật có thể mưa nên cả lớp đi vào thứ Bảy (Saturday).',
        },
        {
          id: 'm3-ln2',
          label: 'Team leader’s surname',
          prefix: 'Mr.',
          acceptedAnswers: ['wilson'],
          hintVi: 'Cô giáo đánh vần từng chữ cái: W - I - L - S - O - N.',
        },
        {
          id: 'm3-ln3',
          label: 'Meet at school gate at',
          acceptedAnswers: ['8:45', '8.45', 'eight forty-five', 'eight forty five', 'quarter to nine', 'a quarter to nine'],
          hintVi: 'Xe rời bến lúc 9:00, nhưng cần tập trung ở cổng trường lúc 8:45 (eight forty-five).',
        },
        {
          id: 'm3-ln4',
          label: 'Free lunch drink',
          acceptedAnswers: ['lemonade', 'fresh lemonade'],
          hintVi: 'Không có nước ngọt có ga, thay vào đó là nước chanh tươi (lemonade).',
        },
        {
          id: 'm3-ln5',
          label: 'Must wear on hands',
          acceptedAnswers: ['gloves', 'strong gloves'],
          hintVi: 'Cần đeo găng tay chắc chắn (gloves) để bảo vệ tay khi nhặt chai nhựa.',
        },
      ],
    },
    listeningMcq: [
      {
        id: 'm3-lm1',
        question: '1. Which sea animal did Harry photograph from the boat?',
        dialogue: [
          { speaker: 'A', speakerName: 'Katy', text: 'Did you see any huge whales or scary sharks on your boat trip, Harry?' },
          { speaker: 'B', speakerName: 'Harry', text: 'We hoped to see a whale, and luckily there were no sharks, but two playful dolphins jumped right next to our boat so I took a great photo!' },
        ],
        options: [
          { letter: 'A', label: 'A dolphin', emoji: '🐬' },
          { letter: 'B', label: 'A whale', emoji: '🐋' },
          { letter: 'C', label: 'A shark', emoji: '🦈' },
        ],
        correctLetter: 'A',
        explanationVi: 'Harry mong gặp cá voi nhưng cuối cùng chụp được ảnh hai chú cá heo (dolphins) nhảy cạnh thuyền.',
      },
      {
        id: 'm3-lm2',
        question: '2. Where did Emma find her sunglasses?',
        dialogue: [
          { speaker: 'A', speakerName: 'Mum', text: 'Did you leave your sunglasses on the beach towel or on the plastic chair, Emma?' },
          { speaker: 'B', speakerName: 'Emma', text: 'I looked on the towel and under the chair, Mum, and then I felt them safely inside my sun hat!' },
        ],
        options: [
          { letter: 'A', label: 'On the towel', emoji: '🏖️' },
          { letter: 'B', label: 'Inside her hat', emoji: '👒' },
          { letter: 'C', label: 'Under the chair', emoji: '🪑' },
        ],
        correctLetter: 'B',
        explanationVi: 'Emma tìm trên khăn tắm và dưới ghế đều không thấy, hóa ra kính râm nằm trong chiếc mũ nắng (inside her sun hat).',
      },
      {
        id: 'm3-lm3',
        question: '3. What is David going to buy at the beach shop?',
        dialogue: [
          { speaker: 'A', speakerName: 'Dad', text: 'Would you like that striped towel or the wooden toy boat, David?' },
          { speaker: 'B', speakerName: 'David', text: 'I already have a towel and the boat is too expensive, so I’ll just buy a pretty postcard to send to Grandpa.' },
        ],
        options: [
          { letter: 'A', label: 'A postcard', emoji: '✉️' },
          { letter: 'B', label: 'A striped towel', emoji: '🧣' },
          { letter: 'C', label: 'A toy boat', emoji: '⛵' },
        ],
        correctLetter: 'A',
        explanationVi: 'David đã có khăn tắm và thuyền gỗ quá đắt, nên bạn ấy chọn mua bưu thiếp (a postcard) gửi ông nội.',
      },
      {
        id: 'm3-lm4',
        question: '4. How did Holly hurt her foot on the beach?',
        dialogue: [
          { speaker: 'A', speakerName: 'Nurse', text: 'Did you fall off your bicycle or kick a heavy rock, Holly?' },
          { speaker: 'B', speakerName: 'Holly', text: 'Neither! I was running barefoot near the water and I accidentally stepped on a sharp white shell.' },
        ],
        options: [
          { letter: 'A', label: 'Stepped on a shell', emoji: '🐚' },
          { letter: 'B', label: 'Fell off a bike', emoji: '🚲' },
          { letter: 'C', label: 'Kicked a rock', emoji: '🪨' },
        ],
        correctLetter: 'A',
        explanationVi: 'Holly chạy chân trần gần mép nước và vô tình giẫm phải một mảnh vỏ sò sắc (a sharp white shell).',
      },
      {
        id: 'm3-lm5',
        question: '5. What time will the family have dinner at the harbour café?',
        dialogue: [
          { speaker: 'A', speakerName: 'George', text: 'Are we eating dinner at six thirty like we usually do at home?' },
          { speaker: 'B', speakerName: 'Mum', text: 'Dad finishes his walk at six forty-five, so we booked a table at seven o’clock. Half past seven would be too late.' },
        ],
        options: [
          { letter: 'A', label: '6:30 p.m.', emoji: '🕡' },
          { letter: 'B', label: '7:00 p.m.', emoji: '🕖' },
          { letter: 'C', label: '7:30 p.m.', emoji: '🕢' },
        ],
        correctLetter: 'B',
        explanationVi: 'Thường ăn lúc 6:30 nhưng bố xong việc lúc 6:45, nên mẹ đặt bàn đúng 7:00 (seven o’clock).',
      },
    ],
    rwDefinitions: {
      wordBank: [
        'a pilot',
        'a camel',
        'a waiter',
        'a pyramid',
        'a rucksack',
        'a bridge',
        'sugar',
        'a magazine',
      ],
      questions: [
        {
          id: 'm3-rw1-1',
          definition: 'This person flies aeroplanes and takes passengers to different countries.',
          answer: 'a pilot',
          explanationVi: 'Người lái máy bay chở hành khách đi các nước là phi công (a pilot).',
        },
        {
          id: 'm3-rw1-2',
          definition: 'This large desert animal can walk for days without drinking much water.',
          answer: 'a camel',
          explanationVi: 'Loài động vật lớn sống ở sa mạc có thể đi nhiều ngày không cần uống nhiều nước là lạc đà (a camel).',
        },
        {
          id: 'm3-rw1-3',
          definition: 'This person works in a café or restaurant and brings food to your table.',
          answer: 'a waiter',
          explanationVi: 'Người làm việc tại nhà hàng/quán ăn và mang đồ ăn ra bàn là người phục vụ (a waiter).',
        },
        {
          id: 'm3-rw1-4',
          definition: 'This huge ancient stone building in Egypt has four triangular sides.',
          answer: 'a pyramid',
          explanationVi: 'Công trình đá cổ khổng lồ hình tam giác ở Ai Cập là kim tự tháp (a pyramid).',
        },
        {
          id: 'm3-rw1-5',
          definition: 'You carry this strong bag on your back when you go hiking or camping.',
          answer: 'a rucksack',
          explanationVi: 'Chiếc túi đeo trên lưng khi đi bộ đường dài hoặc cắm trại là ba lô (a rucksack).',
        },
      ],
    },
    rwCloze: {
      title: 'Clever Dolphins (10 câu)',
      segments: [
        'Dolphins are among the ',
        ' intelligent animals in the ocean. Although they live ',
        ' the sea like fish, dolphins are actually mammals ',
        ' must swim to the surface to breathe air. Dolphins usually travel ',
        ' friendly groups called pods, and they love playing ',
        ' jumping out of the waves! They talk to each other using special clicks and whistles ',
        ' travel a long way underwater. Mother dolphins look ',
        ' their babies very carefully for several years. Many people enjoy watching dolphins ',
        ' boats during summer holidays. Because plastic rubbish ',
        ' hurt sea animals, we ',
        ' always keep our beaches clean.',
      ],
      questions: [
        { id: 'm3-rw4-1', options: ['more', 'most', 'much'], correctIndex: 1, explanationVi: 'So sánh nhất với tính từ dài "intelligent" đứng sau "the" dùng "most".' },
        { id: 'm3-rw4-2', options: ['in', 'on', 'at'], correctIndex: 0, explanationVi: 'Sống ở dưới biển dùng cụm cố định "live in the sea".' },
        { id: 'm3-rw4-3', options: ['who', 'where', 'which'], correctIndex: 2, explanationVi: 'Đại từ quan hệ thay cho động vật "mammals" làm chủ ngữ dùng "which".' },
        { id: 'm3-rw4-4', options: ['in', 'of', 'by'], correctIndex: 0, explanationVi: 'Cụm từ tự nhiên "travel in groups" (di chuyển theo đàn/nhóm).' },
        { id: 'm3-rw4-5', options: ['but', 'and', 'or'], correctIndex: 1, explanationVi: 'Nối hai hành động song song "playing and jumping" dùng "and".' },
        { id: 'm3-rw4-6', options: ['which', 'who', 'where'], correctIndex: 0, explanationVi: 'Thay cho sự vật "clicks and whistles" làm chủ ngữ của "travel" dùng "which".' },
        { id: 'm3-rw4-7', options: ['at', 'after', 'for'], correctIndex: 1, explanationVi: 'Cụm động từ chuẩn Flyers "look after" nghĩa là "chăm sóc".' },
        { id: 'm3-rw4-8', options: ['from', 'into', 'until'], correctIndex: 0, explanationVi: 'Ngắm cá heo TỪ trên thuyền dùng giới từ "from boats".' },
        { id: 'm3-rw4-9', options: ['can', 'is', 'has'], correctIndex: 0, explanationVi: 'Động từ khuyết thiếu chỉ khả năng + V nguyên mẫu "hurt" → "can hurt".' },
        { id: 'm3-rw4-10', options: ['must', 'mustn’t', 'might not'], correctIndex: 0, explanationVi: 'Nghĩa vụ cần làm ("chúng ta phải luôn giữ bãi biển sạch sẽ") dùng "must".' },
      ],
    },
    speakingChecklist: [
      'Part 1: So sánh ít nhất 5–6 điểm khác nhau rõ ràng giữa Tranh A và Tranh B.',
      'Part 2: Trả lời đủ 5 thông tin và đặt lại 5 câu hỏi đầy đủ trợ động từ (What/Which/Where/Is...).',
      'Part 3: Kể trọn mạch câu chuyện 5 tranh có từ nối (First, Then, Suddenly, Finally).',
      'Part 4: Mở rộng câu trả lời cá nhân thành 2–3 câu hoàn chỉnh kèm lý do ("because...").',
    ],
  },
];
