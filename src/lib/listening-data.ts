export interface ListeningSection {
  id: string
  title: string
  context: string
  script: string
  questions: {
    id: number
    type: 'mcq' | 'form'
    question: string
    options?: string[]
    answer: string
  }[]
}

export const listeningSections: ListeningSection[] = [
  {
    id: 'sec1',
    title: 'Section 1 — Booking a Hotel Room',
    context: 'You will hear a conversation between a customer and a hotel receptionist.',
    script: 'Good morning, Seaside Hotel. How can I help you? Hello, I\'d like to book a room for next weekend. Certainly, sir. For which dates? Friday the 14th to Sunday the 16th of March. Let me check our availability. Yes, we have a standard room available. How much is that per night? The standard room is 95 dollars per night, including breakfast. Does that room have a sea view? The standard rooms face the garden, I\'m afraid. The sea view rooms are 130 dollars per night. I see. I\'ll take the standard room then. For three nights? Actually, just two nights — Friday and Saturday. Of course. Could I have your name, please? It\'s John Anderson.',
    questions: [
      { id: 1, type: 'mcq', question: 'What type of room does the customer book?', options: ['Standard room', 'Sea view room', 'Deluxe room', 'Suite'], answer: 'Standard room' },
      { id: 2, type: 'mcq', question: 'How much is the standard room per night?', options: ['$85', '$95', '$105', '$130'], answer: '$95' },
      { id: 3, type: 'mcq', question: 'How many nights will the customer stay?', options: ['One night', 'Two nights', 'Three nights', 'Four nights'], answer: 'Two nights' },
      { id: 4, type: 'form', question: 'What is the customer\'s name?', answer: 'John Anderson' },
    ],
  },
  {
    id: 'sec2',
    title: 'Section 2 — Museum Tour Information',
    context: 'You will hear a guide giving information to visitors at a museum.',
    script: 'Welcome to the City History Museum. Before we begin our tour, let me give you some important information. The museum is divided into four main galleries. The first gallery covers the ancient period, the second focuses on the medieval era, the third shows industrial development, and the fourth features modern history. Photography is allowed in all areas except the medieval gallery. Please refrain from using flash. The tour will last approximately one and a half hours. There will be a ten-minute break halfway through. The museum cafe is located on the ground floor and offers sandwiches, cakes, and hot drinks. If you have any questions, please feel free to ask.',
    questions: [
      { id: 1, type: 'mcq', question: 'How many main galleries does the museum have?', options: ['Two', 'Three', 'Four', 'Five'], answer: 'Four' },
      { id: 2, type: 'mcq', question: 'Where is photography not allowed?', options: ['Ancient gallery', 'Medieval gallery', 'Industrial gallery', 'Modern gallery'], answer: 'Medieval gallery' },
      { id: 3, type: 'mcq', question: 'How long is the tour?', options: ['One hour', 'One and a half hours', 'Two hours', 'Two and a half hours'], answer: 'One and a half hours' },
      { id: 4, type: 'form', question: 'Where is the museum cafe located?', answer: 'Ground floor' },
    ],
  },
  {
    id: 'sec3',
    title: 'Section 3 — Academic Discussion',
    context: 'You will hear two students discussing their group project about climate change.',
    script: 'Hi Sarah, have you finished your part of the project? Almost, Tom. I\'ve completed the research on rising sea levels. I found some interesting data. Great. I\'ve been looking at the impact on agriculture. The statistics are quite worrying. What did you find? Well, crop yields could decrease by up to 25 percent in some regions by 2050. That\'s significant. Yes, and my research shows that coastal cities could experience flooding more frequently. Places like Shanghai and Mumbai are particularly at risk. So what should we focus on for our presentation? I think we should present the problems first, then discuss solutions. Agreed. We can talk about renewable energy and sustainable farming. And we should include some specific case studies to make it more concrete. Good idea. Let\'s meet again on Thursday to put the slides together.',
    questions: [
      { id: 1, type: 'mcq', question: 'What is Sarah\'s research about?', options: ['Agriculture', 'Rising sea levels', 'Renewable energy', 'Crop yields'], answer: 'Rising sea levels' },
      { id: 2, type: 'mcq', question: 'By how much could crop yields decrease by 2050?', options: ['15 percent', '20 percent', '25 percent', '30 percent'], answer: '25 percent' },
      { id: 3, type: 'mcq', question: 'What order does Tom suggest for the presentation?', options: ['Solutions then problems', 'Problems then solutions', 'Case studies first', 'History of climate change'], answer: 'Problems then solutions' },
      { id: 4, type: 'form', question: 'What day will they meet next?', answer: 'Thursday' },
    ],
  },
  {
    id: 'sec4',
    title: 'Section 4 — Lecture on Urban Development',
    context: 'You will hear a lecture about sustainable urban development.',
    script: 'Good afternoon. Today we will examine sustainable urban development, which has become a critical issue as more than sixty percent of the world\'s population is expected to live in cities by 2030. There are three key principles of sustainable urban planning. First, compact development, which means building upwards rather than outwards to preserve green spaces. Second, mixed-use neighborhoods that combine residential, commercial, and recreational spaces within walking distance. Third, green infrastructure, including parks, green roofs, and urban forests that help manage rainwater and reduce temperatures. Many cities are already implementing these principles. Copenhagen, for example, aims to become carbon neutral by 2025. Singapore has integrated greenery throughout the city. The main challenge remains cost and political will, but the long-term benefits far outweigh the initial investment.',
    questions: [
      { id: 1, type: 'mcq', question: 'What percentage of the world population will live in cities by 2030?', options: ['50 percent', '55 percent', '60 percent', '65 percent'], answer: '60 percent' },
      { id: 2, type: 'mcq', question: 'What does compact development mean?', options: ['Building outwards', 'Building upwards', 'Building underground', 'Building on water'], answer: 'Building upwards' },
      { id: 3, type: 'mcq', question: 'Which city aims to be carbon neutral by 2025?', options: ['Singapore', 'Tokyo', 'Copenhagen', 'Amsterdam'], answer: 'Copenhagen' },
      { id: 4, type: 'form', question: 'What is the main challenge mentioned for sustainable urban development?', answer: 'Cost and political will' },
    ],
  },
]
